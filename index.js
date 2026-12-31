/*
 * Atmosphere для SillyTavern.
 *
 * Идея: сцена = небо (CSS) + частицы (canvas) + грейд (заливка/виньетка/зерно).
 * Ничего не переписывает сообщения, не лезет в промпт и не требует API.
 */
import { Engine, clamp } from './src/engine.js';
import { SCENES, SCENE_BY_ID, findScene, matchScene, OFF_RE } from './src/scenes.js';
import { createUI } from './src/ui.js';
import { createMaker, sanitizeCustomScene } from './src/maker.js';
import { readPanelState, deriveAtmosphere, panelKey, auraHint, moodShade } from './src/scenepanel.js';
import { createSoundEngine, sanitizeSounds, SOUND_BY_ID } from './src/sound.js';
import {
    DAY_PHASES,
    DAY_PHASE_BY_ID,
    phaseForHour,
    phaseFromText,
    hourForPhase,
    formatHour,
} from './src/daylight.js';
import { describeScene as describeSceneById, getCatalog as buildCatalog } from './src/catalog.js';
import { composeAtmosphere } from './src/compose.js';

const STORE = 'atmos';

const DEFAULTS = {
    enabled: true,
    scene: 'night',
    lite: false,
    autoMood: false,
    perChat: true,
    showFab: true,
    fabPos: 'right',
    lang: 'ru',
    layer: 'behind',
    overlayLayer: 'above',
    /* Линия раздела для overlayLayer: 'split' — сколько процентов высоты
       оверлея остаётся над интерфейсом (ниже линии он уходит под UI). */
    overlaySplit: 86,
    debug: false,
    syncPanel: true,
    /* Отдельные выключатели для публичного расширения: слабый телефон не должен
       платить за параллакс и интерактив, которые никто не просил. */
    parallax: true,
    interactive: true,
    dayCycle: true,
    /* Время суток: auto — по Scene Panel; иначе ручная фаза
       (dawn/day/sunset/dusk/night) и своя плашка на экране. */
    dayPhase: 'auto',
    showDayBadge: true,
    /* Звук: общий выключатель, мастер-громкость и персональные громкости
       звуков по сценам: { [sceneId]: { rain: 0.4, ... } }. */
    soundOn: true,
    soundVolume: 0.7,
    soundMix: {},
    uiSounds: true,
    /* auto — движок сам подбирает профиль по стоимости кадра */
    quality: 'auto',
    /* свои сцены, собранные в мейкере: [{ id, name, icon, sky, grade, layers, keywords }] */
    customScenes: [],
    /* авто-сборка слоёв по Scene Panel: тема/эффекты добавляются поверх базовой сцены */
    autoCompose: true,
    look: { density: 1, opacity: 0.9, speed: 1, size: 1, shade: 0.28, sky: 0.45, overlay: 1 },
};

const clone = (v) => JSON.parse(JSON.stringify(v));

function merge(base, patch) {
    const out = clone(base);
    if (!patch || typeof patch !== 'object') return out;
    for (const [k, v] of Object.entries(patch)) {
        if (k === 'look' && v && typeof v === 'object') out.look = { ...out.look, ...v };
        else if (v !== undefined) out[k] = v;
    }
    return out;
}

/* Контекст ST: в новых версиях есть window.SillyTavern, в 1.12.x — только модуль.
   Поэтому пробуем по очереди несколько путей, а не гадаем. */
async function loadContext() {
    try {
        if (window.SillyTavern?.getContext) return window.SillyTavern.getContext();
    } catch {
        /* пусто */
    }

    const here = import.meta.url;
    const candidates = [
        '../../../extensions.js', // public/scripts/extensions/third-party/<name>/
        '../../extensions.js', // data/<user>/extensions/<name>/
        '../../../../script.js', // <root>/script.js из third-party
        '/script.js',
    ];

    for (const rel of candidates) {
        try {
            const mod = await import(new URL(rel, here).href);
            const fn = mod.getContext || mod.default;
            if (typeof fn !== 'function') continue;
            const c = fn();
            if (c?.eventSource) {
                rememberHostModule(mod);
                return c;
            }
        } catch {
            /* следующий кандидат */
        }
    }
    return null;
}

/*
 * `chat_metadata` в script.js — это `export let`, который ST пересоздаёт
 * (chat_metadata = {}) при каждой смене чата. Значение, снятое через
 * getContext(), после этого мёртвое. Живой биндинг модуля всегда указывает
 * на актуальный объект, поэтому для чтения/записи держим ссылку на модуль.
 */
let hostModule = null;

const META_CANDIDATES = [
    '../../../../script.js', // <root>/script.js из third-party
    '/script.js', // на случай нестандартного монтирования
];

async function loadHostModule() {
    const here = import.meta.url;
    for (const rel of META_CANDIDATES) {
        try {
            const mod = await import(new URL(rel, here).href);
            if ('chat_metadata' in mod) return mod;
        } catch {
            /* следующий кандидат */
        }
    }
    return null;
}

/* Модуль ST, откуда берём живой chat_metadata (script.js) и сохранение. */
function rememberHostModule(mod) {
    if (mod && 'chat_metadata' in mod) hostModule = mod;
}

/** Актуальные метаданные чата: живой биндинг, иначе снимок из контекста. */
function chatMeta() {
    const live = hostModule?.chat_metadata;
    return live && typeof live === 'object' ? live : ctx?.chatMetadata || null;
}

function saveMetadata() {
    try {
        const save = hostModule?.saveMetadataDebounced || ctx?.saveMetadataDebounced;
        if (typeof save === 'function') save();
    } catch {
        /* метаданные сохранит ST при следующем действии */
    }
}

function toast(message) {
    try {
        window.toastr?.info(message);
    } catch {
        /* пусто */
    }
}

/* ---------- состояние ---------- */

let ctx = null;
let settings = merge(DEFAULTS, {});
/* Эфемерная авто-композиция из Scene Panel (не сохраняется в customScenes). */
let activeSceneOverride = null;
/* Сцена, которая была до того, как Scene Panel начала управлять фоном:
   при сбросе/очистке панели возвращаемся к ней (или мягко гасим фон). */
let prePanelScene = null;
let panelControlled = false;

function activeSceneObject() {
    if (activeSceneOverride) return activeSceneOverride;
    const id = settings.scene;
    return id && SCENE_BY_ID.has(id) ? SCENE_BY_ID.get(id) : null;
}

function persist() {
    if (!ctx) return;
    ctx.extensionSettings[STORE] = settings;
    ctx.saveSettingsDebounced?.();
}

function rememberChat() {
    if (!ctx || !settings.perChat) return;
    const meta = chatMeta();
    if (!meta) return;
    meta[STORE] = { scene: settings.scene };
    saveMetadata();
}

/* ---------- движок и интерфейс ---------- */

const engine = new Engine();
const sound = createSoundEngine();

const VERSION = '0.24.3';

/* ---------- свои сцены (мейкер) ---------- */

/** Добавить/заменить свою сцену в общем списке — Scene Panel, /aura и поиск по словам
    работают с ней так же, как с готовыми. */
function registerCustom(scene) {
    const i = SCENES.findIndex((s) => s.id === scene.id);
    if (i >= 0) SCENES[i] = scene;
    else SCENES.push(scene);
    SCENE_BY_ID.set(scene.id, scene);
}

function unregisterCustom(id) {
    const i = SCENES.findIndex((s) => s.id === id);
    if (i >= 0) SCENES.splice(i, 1);
    SCENE_BY_ID.delete(id);
}

function newCustomId() {
    let id;
    do {
        id = 'custom_' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    } while (SCENE_BY_ID.has(id));
    return id;
}

function loadCustomScenes() {
    const raw = Array.isArray(settings.customScenes) ? settings.customScenes : [];
    const clean = [];
    for (const item of raw) {
        const sc = sanitizeCustomScene(item);
        if (!sc) continue;
        if (SCENE_BY_ID.has(sc.id) || clean.some((c) => c.id === sc.id)) sc.id = newCustomId();
        clean.push(sc);
        registerCustom(sc);
    }
    settings.customScenes = clean;
}

/** Живой предпросмотр черновика из мейкера: сцена рисуется под отдельным id,
    настройки и сохранённый выбор при этом не меняются. */
function previewScene(scene) {
    if (!scene) return;
    engine.mount();
    engine.setLayer(settings.layer);
    engine.setOverlayLayer(settings.overlayLayer);
    engine.setOverlaySplit(settings.overlaySplit);
    engine.setOff(false);
    engine.setLook(settings.look);
    engine.setScene({ ...scene, id: 'custom_preview' });
    /* звук черновика слушаем сразу, но в сохранённые громкости микшера не пишем */
    applySounds(scene, true);
}

/* ---------- звук ---------- */

/** Звуки сцены с учётом громкостей, выставленных в микшере. */
function soundLayersFor(scene) {
    if (!scene) return [];
    const base = sanitizeSounds(scene.sounds);
    const mix = settings.soundMix && typeof settings.soundMix === 'object' ? settings.soundMix[scene.id] : null;
    if (!mix || typeof mix !== 'object') return base;
    return base.map((s) => {
        const ov = Number(mix[s.id]);
        return Number.isFinite(ov) ? { ...s, volume: clamp(ov, 0, 1) } : s;
    });
}

/** Применить звук сцены к движку. preview=true — временный черновик мейкера. */
function applySounds(scene, preview = false) {
    sound.setEnabled(settings.soundOn !== false);
    sound.setMasterVolume(Number(settings.soundVolume ?? 0.7));
    sound.setScene(scene ? (preview ? sanitizeSounds(scene.sounds) : soundLayersFor(scene)) : []);
}

/** Состояние для микшера в UI: активные звуки текущей сцены и их громкость. */
function soundUiState() {
    const scene = settings.enabled ? activeSceneObject() : null;
    const layers = scene ? soundLayersFor(scene) : [];
    return {
        on: settings.soundOn !== false,
        volume: Number(settings.soundVolume ?? 0.7),
        sceneName: scene?.name || '',
        layers: layers.map((s) => {
            const meta = SOUND_BY_ID.get(s.id);
            return { id: s.id, name: meta?.name || s.id, icon: meta?.icon || '♪', volume: s.volume };
        }),
    };
}

function setSoundOn(on) {
    settings.soundOn = !!on;
    persist();
    sound.setEnabled(settings.soundOn);
    if (settings.soundOn) sound.unlock();
    ui.refresh();
}

function setSoundMaster(v) {
    const val = Number(clamp(Number(v) || 0, 0, 1).toFixed(3));
    settings.soundVolume = val;
    persist();
    sound.setMasterVolume(val);
}

function playUiSound(name) {
    if (settings.uiSounds === false || settings.soundOn === false) return false;
    return sound.playUi(name);
}

function setSoundLayerVolume(id, v) {
    const scene = settings.scene ? SCENE_BY_ID.get(settings.scene) : null;
    if (!scene) return;
    const base = sanitizeSounds(scene.sounds);
    if (!base.some((s) => s.id === id)) return;
    const val = Number(clamp(Number(v) || 0, 0, 1).toFixed(3));
    if (!settings.soundMix || typeof settings.soundMix !== 'object') settings.soundMix = {};
    const cur = settings.soundMix[scene.id] && typeof settings.soundMix[scene.id] === 'object' ? { ...settings.soundMix[scene.id] } : {};
    cur[id] = val;
    settings.soundMix[scene.id] = cur;
    sound.setLayerVolume(id, val);
    persist();
}

function saveCustomScene(scene, opts = {}) {
    const editing = !!opts.editing && scene?.id && SCENE_BY_ID.get(scene.id)?.custom;
    const id = editing ? scene.id : newCustomId();
    const clean = sanitizeCustomScene({ ...scene, id });
    if (!clean) {
        toast('Не получилось сохранить сцену');
        return false;
    }
    clean.id = id;
    registerCustom(clean);
    const list = Array.isArray(settings.customScenes) ? settings.customScenes.filter((s) => s.id !== id) : [];
    list.push(clean);
    settings.customScenes = list;
    persist();
    settings.enabled = true;
    applyScene(id, { user: true });
    ui.refreshScenes();
    toast(`Сцена сохранена: ${clean.name}`);
    return true;
}

function deleteCustomScene(id) {
    const sc = SCENE_BY_ID.get(id);
    if (!sc?.custom) return false;
    unregisterCustom(id);
    settings.customScenes = (settings.customScenes || []).filter((s) => s.id !== id);
    persist();
    if (settings.scene === id) applyScene(null);
    else announceState();
    ui.refreshScenes();
    toast(`Сцена удалена: ${sc.name}`);
    return true;
}

async function exportCustomScene(id) {
    const sc = SCENE_BY_ID.get(id);
    if (!sc) return '';
    const json = JSON.stringify(sc, null, 2);
    try {
        await navigator.clipboard.writeText(json);
        toast(`JSON сцены «${sc.name}» скопирован`);
    } catch {
        toast('Не удалось скопировать — буфер обмена недоступен');
    }
    return json;
}

function importCustomScenes(data) {
    const items = Array.isArray(data) ? data : [data];
    let n = 0;
    for (const raw of items) {
        const sc = sanitizeCustomScene(raw);
        if (!sc) continue;
        sc.id = newCustomId();
        registerCustom(sc);
        settings.customScenes = [...(settings.customScenes || []), sc];
        n++;
    }
    if (n) {
        persist();
        ui.refreshScenes();
        announceState();
        toast(`Импортировано сцен: ${n}`);
    } else {
        toast('Это не JSON сцены Magic Aura');
    }
    return n;
}

const maker = createMaker({
    version: VERSION,
    customScenes: () => (settings.customScenes || []).map((s) => ({ id: s.id, name: s.name, icon: s.icon || '✨' })),
    preview: (scene) => previewScene(scene),
    save: (scene, opts) => saveCustomScene(scene, opts),
    cancel: () => {
        if (activeSceneOverride) {
            const sc = activeSceneOverride;
            activeSceneOverride = null;
            applyComposedScene(sc, { save: false });
        } else {
            applyScene(settings.scene, { save: false });
        }
    },
});

const ui = createUI({
    version: VERSION,
    scenes: SCENES,
    getSettings: () => settings,
    setScene: (id) => applyScene(id, { user: true }),
    openMaker: (opts) => maker.open(opts || {}),
    deleteScene: (id) => deleteCustomScene(id),
    exportScene: (id) => exportCustomScene(id),
    importScenes: (data) => importCustomScenes(data),
    panelNote: () => panelNoteText(),
    getSoundMix: () => soundUiState(),
    setSoundOn: (on) => setSoundOn(on),
    setSoundMaster: (v) => setSoundMaster(v),
    setSoundLayerVolume: (id, v) => setSoundLayerVolume(id, v),
    playUiSound: (name) => playUiSound(name),
    getTimeState: () => timeUiState(),
    setDayPhase: (id) => setDayPhase(id),
    patch: (key, value) => {
        settings[key] = value;
        persist();
        afterChange(key);
    },
    patchLook: (key, value) => {
        settings.look[key] = value;
        engine.setLook(settings.look);
        if (key === 'density') engine.rebuild();
        persist();
        ui.refresh();
    },
    repair: () => {
        engine.refreshLayout();
        ui.refresh();
        toast('Слой перерисован');
    },
    reset: () => {
        const scene = settings.scene;
        const customScenes = settings.customScenes;
        settings = merge(DEFAULTS, { scene, customScenes });
        persist();
        engine.setLite(settings.lite);
        engine.setLook(settings.look);
        afterChange('enabled');
    },
});

function afterChange(key) {
    if (key === 'enabled' || key === 'scene') {
        applyScene(settings.scene, { save: false });
        return;
    }
    if (key === 'lite') {
        engine.setLite(settings.lite);
        engine.setLook(settings.look);
    }
    if (key === 'layer') {
        engine.setLayer(settings.layer);
    }
    if (key === 'overlayLayer') {
        engine.setOverlayLayer(settings.overlayLayer);
    }
    if (key === 'overlaySplit') {
        engine.setOverlaySplit(settings.overlaySplit);
    }
    if (key === 'debug') {
        engine.setDebug(settings.debug);
    }
    if (key === 'parallax') {
        engine.setParallax(settings.parallax);
    }
    if (key === 'dayCycle') {
        engine.setDayCycle(settings.dayCycle);
        syncHour();
    }
    if (key === 'quality') {
        engine.setQuality(settings.quality);
    }
    if (key === 'perChat' && !settings.perChat) {
        const meta = chatMeta();
        if (meta) {
            delete meta[STORE];
            saveMetadata();
        }
    }
    if (key === 'syncPanel' && !settings.syncPanel) {
        panelControlled = false;
        prePanelScene = null;
    }
    if ((key === 'syncPanel' && settings.syncPanel) || key === 'autoCompose') {
        if (settings.syncPanel && settings.enabled) syncFromPanel(true);
    }
    ui.refresh();
    announceState();
}

/**
 * @param {string|null} id
 * @param {{save?: boolean, user?: boolean}} [opts]
 */
function applyScene(id, opts = {}) {
    activeSceneOverride = null;
    if (!opts.fromPanel) {
        panelControlled = false;
        prePanelScene = null;
    }
    const scene = id && SCENE_BY_ID.has(id) ? SCENE_BY_ID.get(id) : null;
    settings.scene = scene ? scene.id : null;

    /* ручной выбор сцены главнее всего: и Scene Panel, и реакции на текст.
       Иначе выбранная картинка живёт до следующего сообщения — а потом
       таверна снова перекрашивается «сама по себе». */
    if (opts.user) {
        const wasSync = settings.syncPanel;
        const wasAuto = settings.autoMood;
        settings.syncPanel = false;
        settings.autoMood = false;
        if (wasSync || wasAuto) {
            persist();
            toast('Сцена закреплена: синхронизация и реакция на текст выключены');
        }
    }

    engine.mount();
    engine.setLayer(settings.layer);
    engine.setOverlayLayer(settings.overlayLayer);
    engine.setOverlaySplit(settings.overlaySplit);
    if (settings.enabled && scene) {
        engine.setLook(settings.look);
        engine.setScene(scene);
    } else {
        engine.stop();
        engine.setOff(true);
        engine.scene = null;
    }

    applySounds(settings.enabled && scene ? scene : null);
    syncHour();

    if (opts.save !== false) {
        rememberChat();
        persist();
    }
    ui.refresh();
    announceState();
}

/**
 * Применить эфемерную авто-композицию (база + оверлеи/эффекты/звуки).
 * В настройках сцены сохраняется только базовая id — композиция не пишется в customScenes.
 */
function beginPanelControl() {
    if (panelControlled) return;
    prePanelScene = settings.scene || activeSceneOverride?.baseId || null;
    panelControlled = true;
}

function releasePanelControl() {
    if (!panelControlled) return false;
    const back = prePanelScene && SCENE_BY_ID.has(prePanelScene) ? prePanelScene : null;
    panelControlled = false;
    prePanelScene = null;
    if (back) applyScene(back, { save: false });
    else applyScene(null, { save: false });
    return true;
}

function applyComposedScene(scene, opts = {}) {
    if (!scene || typeof scene !== 'object') return;
    activeSceneOverride = scene;
    if (scene.baseId && SCENE_BY_ID.has(scene.baseId)) settings.scene = scene.baseId;
    engine.mount();
    engine.setLayer(settings.layer);
    engine.setOverlayLayer(settings.overlayLayer);
    engine.setOverlaySplit(settings.overlaySplit);
    if (settings.enabled) {
        engine.setLook(settings.look);
        engine.setScene(scene);
    } else {
        engine.stop();
        engine.setOff(true);
        engine.scene = null;
    }
    applySounds(settings.enabled ? scene : null);
    if (opts.save !== false) {
        rememberChat();
        persist();
    }
    ui.refresh();
    announceState();
}

/* ---------- Scene Panel ---------- */

let panelKeyCache = '';
let lastAuraHint = null;

/**
 * Авто-время из Scene Panel: точные часы сессии (если их задали, clockSet),
 * иначе — текст времени суток («утро», «вечер», «сумерки», «ночь»…).
 */
function autoTimeInfo(state) {
    if (!state) return null;
    if (state.clockSet === true) {
        const h = Number(state.sessionHour);
        if (Number.isFinite(h) && state.sessionHour !== '' && state.sessionHour != null) {
            const hour = (((h + (Number(state.sessionMinute) || 0) / 60) % 24) + 24) % 24;
            return { phaseId: phaseForHour(hour), hour, source: 'clock', timeText: formatHour(hour) };
        }
    }
    const raw = String(state.timeOfDay || '').trim();
    if (!raw) return null;
    const phaseId = phaseFromText(raw);
    if (!phaseId) return null;
    return { phaseId, hour: hourForPhase(phaseId), source: 'text', timeText: raw };
}

/** Итог времени суток: ручная фаза (если выбрана) или авто из Scene Panel. */
function resolveTimeInfo(state) {
    const manualId =
        settings.dayPhase && settings.dayPhase !== 'auto' && DAY_PHASE_BY_ID.has(settings.dayPhase)
            ? settings.dayPhase
            : null;
    const auto = autoTimeInfo(state || readPanelState(chatMeta()));
    if (manualId) {
        const p = DAY_PHASE_BY_ID.get(manualId);
        return {
            phaseId: manualId,
            label: p.label,
            icon: p.icon,
            accent: p.accent,
            hour: hourForPhase(manualId),
            source: 'manual',
            manual: true,
            timeText: 'вручную',
            autoPhaseId: auto?.phaseId || null,
            autoHour: auto?.hour ?? null,
            autoSource: auto?.source || null,
            autoText: auto?.timeText || '',
        };
    }
    if (auto) {
        const p = DAY_PHASE_BY_ID.get(auto.phaseId) || {};
        return {
            phaseId: auto.phaseId,
            label: p.label || '',
            icon: p.icon || '🌗',
            accent: p.accent || '',
            hour: auto.hour,
            source: auto.source,
            manual: false,
            timeText: auto.source === 'clock' ? auto.timeText : auto.timeText || '',
            autoPhaseId: auto.phaseId,
            autoHour: auto.hour,
            autoSource: auto.source,
            autoText: auto.timeText || '',
        };
    }
    return {
        phaseId: null,
        label: 'Время не задано',
        icon: '🌗',
        accent: '',
        hour: null,
        source: 'none',
        manual: false,
        timeText: '',
        autoPhaseId: null,
        autoHour: null,
        autoSource: null,
        autoText: '',
    };
}

let currentTime = null;

function syncHour(state) {
    const ts = resolveTimeInfo(state);
    const on = settings.dayCycle !== false;
    const lit = !!settings.enabled && ts.hour != null && (on || ts.manual);
    currentTime = { ...ts, lighting: lit, dayCycle: on };
    engine.setHour(lit ? ts.hour : null, !!ts.manual);
    try {
        ui?.refreshDaylight?.();
    } catch {
        /* UI ещё не готов */
    }
}

/** Состояние времени суток для плашки, панели и публичного API. */
function timeUiState() {
    const ts = currentTime || resolveTimeInfo();
    const autoP = ts.autoPhaseId ? DAY_PHASE_BY_ID.get(ts.autoPhaseId) : null;
    return {
        phaseId: ts.phaseId,
        label: ts.label,
        icon: ts.icon,
        accent: ts.accent,
        hour: ts.hour,
        timeText: ts.timeText,
        source: ts.source,
        manual: !!ts.manual,
        lighting: !!ts.lighting,
        dayCycle: settings.dayCycle !== false,
        override: settings.dayPhase || 'auto',
        showBadge: settings.showDayBadge !== false,
        auto: autoP
            ? {
                  phaseId: ts.autoPhaseId,
                  label: autoP.label,
                  icon: autoP.icon,
                  timeText: ts.autoSource === 'clock' ? formatHour(ts.autoHour) : ts.autoText,
              }
            : null,
        phases: DAY_PHASES.map((p) => ({
            id: p.id,
            label: p.label,
            icon: p.icon,
            accent: p.accent,
            from: p.from,
            to: p.to,
            hint: p.hint,
        })),
    };
}

function setDayPhase(id) {
    const next = id && DAY_PHASE_BY_ID.has(id) ? id : 'auto';
    settings.dayPhase = next;
    persist();
    syncHour();
    ui.refresh();
    if (next === 'auto') toast('Время суток: авто по Scene Panel');
    else toast(`Время суток: ${DAY_PHASE_BY_ID.get(next).label} (вручную)`);
}

function syncFromPanel(force = false, fresh = false) {
    if (!ctx) return;
    const state = readPanelState(chatMeta());

    /* Время суток обновляем всегда: фаза может смениться без смены погоды и места. */
    syncHour(state);
    if (!settings.enabled || !settings.syncPanel) return;
    if (!state) return;

    const key = panelKey(state);
    if (!force && !fresh && key === panelKeyCache) return;
    panelKeyCache = key;

    /* аура=… в доп. полях — указание конкретной сцены. Применяется, когда
       его назвали заново (fresh), при принудительном чтении или при смене
       значения; в остальное время снова решают погода и место. */
    const hint = auraHint(state);
    const useExplicit = force || fresh || hint !== lastAuraHint;
    lastAuraHint = hint;

    const derived = deriveAtmosphere(state, { useExplicit });

    /* Авто-сборка слоёв: явное аура=… всегда остаётся ручным пресетом.
       Если базовый пресет не распознан, но есть тема/эффект — собираем от ночного неба. */
    let composed = null;
    let shadeK = 1;
    if (derived) {
        shadeK = derived.shadeK;
        if (derived.sceneId && !derived.explicit && settings.autoCompose) {
            composed = composeAtmosphere(state, derived.sceneId);
        }
    } else {
        if (settings.autoCompose) composed = composeAtmosphere(state, null);
        if (!composed) {
            if (settings.debug) {
                console.debug('[Magic Aura] панель: ничего не распознано', {
                    weather: state.weather,
                    place: state.place,
                    time: state.timeOfDay,
                    restore: panelControlled ? prePanelScene : null,
                });
            }
            // Сброс/очистка панели: возвращаем фон, который был до управления панелью,
            // либо мягко гасим (applyScene(null) — CSS-плавность уже в движке).
            releasePanelControl();
            return;
        }
        shadeK = moodShade(state.mood);
    }

    if (settings.debug) {
        console.debug('[Magic Aura] панель →', composed ? composed.id : derived?.sceneId, {
            weather: state.weather,
            place: state.place,
            time: state.timeOfDay,
            mood: state.mood,
            composed: composed ? composed.sources : null,
        });
    }

    engine.setMood({ shadeK });
    if (composed) {
        if (!activeSceneOverride || activeSceneOverride.id !== composed.id) {
            beginPanelControl();
            applyComposedScene(composed, { save: false });
        }
    } else if (derived?.sceneId && (activeSceneOverride || derived.sceneId !== settings.scene)) {
        beginPanelControl();
        applyScene(derived.sceneId, { save: false, fromPanel: true });
    }
}

/* ---------- публичное API ---------- */

/* Соседние расширения (Scene Panel) могут спросить состояние и попросить
   перечитать сцену. Это единственная точка входа: window.MagicAura. */

function apiState() {
    const active = settings.enabled ? activeSceneObject() : null;
    const scene = active ? describeSceneById(active) : null;
    return {
        version: VERSION,
        ready: true,
        enabled: !!settings.enabled,
        scene: settings.scene || null,
        sceneName: active?.name || null,
        composed: !!activeSceneOverride,
        baseScene: activeSceneOverride?.baseId || settings.scene || null,
        layer: settings.layer,
        syncPanel: !!settings.syncPanel,
        parallax: !!settings.parallax,
        interactive: !!settings.interactive,
        dayCycle: !!settings.dayCycle,
        dayPhase: settings.dayPhase || 'auto',
        showDayBadge: settings.showDayBadge !== false,
        time: (() => {
            const t = timeUiState();
            return {
                phaseId: t.phaseId,
                label: t.label,
                icon: t.icon,
                timeText: t.timeText,
                source: t.source,
                manual: t.manual,
                lighting: t.lighting,
                auto: t.auto,
            };
        })(),
        quality: settings.quality || 'auto',
        qualityLevel: engine.profileName(),
        panel: Boolean(readPanelState(chatMeta())),
        customScenes: (settings.customScenes || []).map((s) => ({ id: s.id, name: s.name })),
        composition: scene,
        autoCompose: settings.autoCompose !== false,
        soundOn: settings.soundOn !== false,
        soundVolume: Number(settings.soundVolume ?? 0.7),
        uiSounds: settings.uiSounds !== false,
    };
}

let stateQueued = false;

/* Сообщаем о смене состояния один раз за тик — без шторма событий на ползунках. */
function announceState() {
    if (stateQueued) return;
    stateQueued = true;
    queueMicrotask(() => {
        stateQueued = false;
        try {
            window.dispatchEvent(new CustomEvent('magic-aura:state', { detail: apiState() }));
        } catch {
            /* пусто */
        }
    });
}

const api = {
    version: VERSION,
    getState: apiState,
    /* Ручной выбор сцены: синхронизация со Scene Panel выключается — как и в UI. */
    setScene(id) {
        settings.enabled = true;
        applyScene(id, { user: true });
        return settings.scene;
    },
    /* Перечитать состояние Scene Panel сейчас, не дожидаясь опроса.
       fresh=true — сцену назвали только что, применить её даже без изменений. */
    sync(force = false, fresh = false) {
        syncFromPanel(force === true, fresh === true);
        return apiState();
    },
    /* Включить или выключить чтение Scene Panel. */
    setSyncPanel(on) {
        settings.syncPanel = !!on;
        if (!settings.syncPanel) {
            panelControlled = false;
            prePanelScene = null;
        }
        persist();
        if (settings.syncPanel) syncFromPanel(true);
        ui.refresh();
        announceState();
        return settings.syncPanel;
    },
    /* Что именно Aura прочитала из панели и во что это превратилось. */
    panelNote: panelNoteText,
    /* Каталог слоёв и описание сцены по частям (небо, оверлеи, эффекты, звук). */
    getCatalog() {
        return buildCatalog();
    },
    describeScene(id) {
        const target = id || (settings.enabled ? settings.scene : null);
        return target ? describeSceneById(target) : null;
    },
    /* Ручной порыв: 'send' или 'receive'. Уважает выключатель «Реакция на сообщения». */
    burst(kind = 'send') {
        if (!settings.enabled || !settings.interactive) return false;
        engine.burst(kind === 'receive' ? 'receive' : 'send');
        return true;
    },
    /* Открыть быстрый выбор сцены у кнопки в углу. */
    open() {
        ui.togglePop(true);
    },
    /* Звук: пригодится для отладки, автоматизации и соседних расширений. */
    getSoundState() {
        return { ...sound.getState(), on: settings.soundOn !== false, uiSounds: settings.uiSounds !== false };
    },
    setSoundOn(on) {
        setSoundOn(on);
        return settings.soundOn;
    },
    setSoundVolume(v) {
        setSoundMaster(v);
        return settings.soundVolume;
    },
    playUiSound(name) {
        return playUiSound(name);
    },
    /* Время суток: авто из Scene Panel или ручная фаза для плашки и освещения. */
    getTimeState() {
        return timeUiState();
    },
    setDayPhase(id) {
        setDayPhase(id);
        return settings.dayPhase;
    },
};

/* Строка-подсказка в настройках: что прочитано из Scene Panel и что из этого вышло. */
function panelNoteText() {
    const state = readPanelState(chatMeta());
    if (!state) return 'Scene Panel: нет данных';
    if (!settings.syncPanel) return 'Scene Panel: синхронизация выключена';
    const bits = [state.weather, state.place, state.timeOfDay, state.mood].map((v) => String(v ?? '').trim()).filter(Boolean);
    if (!bits.length) return 'Scene Panel: пусто — заполни погоду, место, время или тон';
    const derived = deriveAtmosphere(state);
    let name = derived ? SCENE_BY_ID.get(derived.sceneId)?.name || derived.sceneId : '';
    if (settings.autoCompose && !derived?.explicit) {
        try {
            const comp = composeAtmosphere(state, derived?.sceneId || null);
            if (comp?.name) name = comp.name;
        } catch {
            /* остаётся имя базовой сцены */
        }
    }
    return 'Scene Panel: ' + bits.join(' · ') + (name ? ' → ' + name : ' → не распознано');
}

/* Scene Panel шлёт это событие после каждого изменения сцены.
   detail.fresh — сцену аура=… назвали именно сейчас. */
function onPanelUpdate(e) {
    syncFromPanel(false, Boolean(e?.detail?.fresh));
}

/* ---------- события ST ---------- */

/* Смена чата: ST заменяет и chat_metadata, и массив chat — перечитываем контекст,
   иначе реакции на текст смотрят в старый чат. */
async function refreshContext() {
    try {
        const c = await loadContext();
        if (c) ctx = c;
    } catch {
        /* остаёмся на старом контексте — метаданные всё равно живые */
    }
}

function chatLines() {
    const live = hostModule?.chat;
    if (Array.isArray(live)) return live;
    return ctx?.chat || [];
}

function onChatChanged() {
    panelControlled = false;
    prePanelScene = null;
    refreshContext();
    /* Scene Panel пишет состояние уже после смены чата — даём ему дочитать */
    setTimeout(() => syncFromPanel(true), 400);
    if (!settings.perChat) return;
    const meta = chatMeta();
    const saved = meta?.[STORE]?.scene ?? settings.scene;
    if (saved !== settings.scene) applyScene(saved ?? null, { save: false });
    else if (meta && !meta[STORE]) rememberChat();
}

let lastMoodAt = 0;
const MOOD_COOLDOWN = 20000;

function onMessageReceived(messageId) {
    /* вспышка на входящее: тёплый ореол снизу, если интерактив включён */
    if (settings.enabled && settings.interactive) engine.burst('receive');

    /* Scene Panel разбирает тег [[scene: ...]] из этого же сообщения;
       ждём немного, чтобы прочитать уже обновлённое состояние */
    setTimeout(() => syncFromPanel(), 600);

    if (!settings.enabled || !settings.autoMood || settings.syncPanel) return;
    /* антидребезг: сцена не переключается чаще, чем раз в 20 с.
       Иначе окрашивание «гуляет» на каждом сообщении и читается как глюк. */
    const now = Date.now();
    if (now - lastMoodAt < MOOD_COOLDOWN) return;

    const chat = chatLines();
    const mes = chat?.[messageId]?.mes || chat?.[chat.length - 1]?.mes || '';
    if (!mes) return;

    const scene = matchScene(mes);
    if (!scene || scene.id === settings.scene) return;
    lastMoodAt = now;
    applyScene(scene.id);
}

function bindEvents() {
    window.addEventListener('scene-panel:update', onPanelUpdate);
    if (!ctx?.eventSource) return;
    const types = ctx.eventTypes || {};
    if (types.CHAT_CHANGED) ctx.eventSource.on(types.CHAT_CHANGED, onChatChanged);
    if (types.MESSAGE_RECEIVED) ctx.eventSource.on(types.MESSAGE_RECEIVED, onMessageReceived);
    /* Порыв ветра на отправку: листва летит, снег и дождь забирают вбок. */
    if (types.MESSAGE_SENT) {
        ctx.eventSource.on(types.MESSAGE_SENT, () => {
            if (settings.enabled && settings.interactive) engine.burst('send');
        });
    }
}

/* Scene Panel умеет менять состояние и без события (ползунки, день, погода),
   поэтому раз в две секунды сверяем короткий ключ — это дешевле обработчиков. */
let panelTimer = 0;

function startPanelWatch() {
    stopPanelWatch();
    panelTimer = setInterval(() => {
        if (document.hidden) return;
        syncFromPanel();
    }, 2000);
}

function stopPanelWatch() {
    if (panelTimer) clearInterval(panelTimer);
    panelTimer = 0;
}

/* ---------- слэш-команды ---------- */

function bindCommands() {
    const parser = ctx?.SlashCommandParser;
    const Cmd = ctx?.SlashCommand;
    const Arg = ctx?.SlashCommandArgument;
    const TYPES = ctx?.ARGUMENT_TYPE;
    if (!parser || !Cmd) return;

    const argument = Arg?.fromProps
        ? [
              Arg.fromProps({
                  description: 'id сцены или off',
                  typeList: [TYPES?.STRING || 'string'],
              }),
          ]
        : [];

    try {
        parser.addCommandObject(
            Cmd.fromProps({
                name: 'aura',
                aliases: ['atmos', 'аура', 'атмос'],
                helpString:
                    'Magic Aura: /aura storm — сцена, /aura off — выключить, /aura — что сейчас и список сцен.',
                returns: 'название сцены',
                unnamedArgumentList: argument,
                callback: async (_named, value) => {
                    const text = String(value ?? '').trim();
                    const low = text.toLowerCase();

                    if (!text) {
                        const cur = settings.enabled && settings.scene ? SCENE_BY_ID.get(settings.scene)?.name : 'выключено';
                        toast(`Сейчас: ${cur}`);
                        return cur;
                    }
                    if (OFF_RE.test(low)) {
                        applyScene(null);
                        toast('Magic Aura выключена');
                        return 'off';
                    }
                    const scene = findScene(low);
                    if (!scene) {
                        toast(`Нет такой сцены: ${text}`);
                        return '';
                    }
                    settings.enabled = true;
                    applyScene(scene.id);
                    toast(scene.icon + ' ' + scene.name);
                    return scene.name;
                },
            }),
        );
    } catch (e) {
        console.warn('[Magic Aura] команда не зарегистрировалась:', e);
    }
}

/* ---------- запуск ---------- */

function waitForHost() {
    return new Promise((resolve) => {
        // В ST 1.20 у шторки фонов есть скрытая копия страницы со своим
        // #extensions_settings2 — берём настоящий блок расширений.
        const found = () => {
            const holder = Array.from(document.querySelectorAll('#top-settings-holder'))
                .find((h) => h.parentElement === document.body);
            const btn = holder && Array.from(holder.children).find((c) => c.id === 'extensions-settings-button');
            const real = btn && btn.querySelector('#extensions_settings2');
            return real || document.getElementById('extensions_settings2');
        };
        if (found()) return resolve(found());
        let tries = 0;
        const timer = setInterval(() => {
            const el = found();
            if (el || ++tries > 40) {
                clearInterval(timer);
                resolve(el);
            }
        }, 250);
    });
}

async function boot() {
    if (document.readyState === 'loading') {
        await new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true }));
    }

    /* контекст грузим уже после DOM: модули ST к этому моменту точно на месте */
    ctx = await loadContext();
    hostModule = (await loadHostModule()) || hostModule;
    if (!ctx) {
        console.warn('[Magic Aura] не удалось получить контекст SillyTavern — расширение не запустится.');
        return;
    }
    settings = merge(DEFAULTS, ctx.extensionSettings?.[STORE] || {});
    loadCustomScenes();
    /* Первый запуск на слабом устройстве: сразу Lite, чтобы не пугать лагами.
       Если человек уже сохранял настройки — не трогаем его выбор. */
    if (!ctx.extensionSettings?.[STORE]) {
        const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
        if (weak) settings.lite = true;
    }

    engine.mount();
    engine.setLite(settings.lite);
    engine.setLook(settings.look);
    engine.setDebug(settings.debug);
    engine.setParallax(settings.parallax);
    engine.setDayCycle(settings.dayCycle);
    engine.setQuality(settings.quality);
    sound.attachUnlock();
    sound.setEnabled(settings.soundOn !== false);
    sound.setMasterVolume(Number(settings.soundVolume ?? 0.7));

    const host = await waitForHost();
    ui.mountPanel(host);
    ui.mountFab();
    bindEvents();
    bindCommands();

    applyScene(settings.scene, { save: false });
    syncHour();
    syncFromPanel(true);
    startPanelWatch();
    ui.refresh();

    /* Публичное API и оповещение соседей — после загрузки настроек и чата. */
    window.MagicAura = api;
    try {
        window.dispatchEvent(new CustomEvent('magic-aura:ready', { detail: apiState() }));
    } catch {
        /* пусто */
    }
    announceState();

    console.log('[Magic Aura] готово. Сцен:', SCENES.length);
}

boot();

/* на случай, если ST захочет перезагрузить расширение без перезапуска страницы */
export function unload() {
    stopPanelWatch();
    window.removeEventListener('scene-panel:update', onPanelUpdate);
    if (window.MagicAura === api) delete window.MagicAura;
    engine.destroy();
    sound.destroy();
    maker.hide();
    document.getElementById('atmos-settings')?.remove();
    document.getElementById('atmos-settings-teaser')?.remove();
    document.getElementById('atmos-ui')?.remove();
    document.getElementById('atmos-maker')?.remove();
}

/* ✦ Selena's Hub — необязательная надстройка: без hub.js всё работает как обычно. */
(function () {
    const hook = () => import('./hub.js')
        .then(() => window.SelenaHub?.register({
            id: 'magic-aura',
            name: 'Magic Aura',
            icon: '✨',
            description: 'Сцены, небо и частицы вокруг ответа',
        }))
        .catch(() => { /* хаб недоступен */ });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook, { once: true });
    else hook();
})();
