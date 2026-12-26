/*
 * Авто-сборка сцены из слоёв (MVP-2).
 *
 * База берётся из обычного deriveAtmosphere (пресет/место/время),
 * а поверх неё добавляются тематические оверлеи, эффекты и звуки,
 * если в полях Scene Panel встретились их ключевые слова.
 * Результат — эфемерная сцена (не сохраняется в customScenes).
 */
import { SCENE_BY_ID, normText, keywordHit } from './scenes.js';
import { makeLayer } from './maker.js';
import { sanitizeSounds, MAX_SOUNDS } from './sound.js';
import { effectLabel } from './catalog.js';

const MAX_COMPOSE_LAYERS = 12;

function anyHit(text, words) {
    return (words || []).some((w) => keywordHit(text, w));
}

function stateText(state) {
    if (!state) return '';
    const custom = state.custom && typeof state.custom === 'object' ? Object.values(state.custom) : [];
    return [state.place, state.timeOfDay, state.mood, state.weather, ...custom]
        .filter((v) => typeof v === 'string' && v.trim())
        .join(' ');
}

/* Отдельные эффекты-слои: добавляются к любой базе, если такого эффекта в ней ещё нет. */
const EFFECT_INTENTS = [
    { key: 'fireworks', label: 'Салют', words: ['фейерверк', 'салют', 'залп', 'firework', 'fireworks'], effects: [{ id: 'fireworks', intensity: 0.8 }] },
    { key: 'confetti', label: 'Конфетти', words: ['конфетти', 'серпантин', 'confetti'], effects: [{ id: 'confetti', intensity: 0.75 }] },
    { key: 'hearts', label: 'Сердечки', words: ['сердечк', 'валентин', 'hearts'], effects: [{ id: 'hearts', intensity: 0.8 }] },
    { key: 'lanterns', label: 'Фонарики', words: ['фонарик', 'фонарики', 'фонарей', 'фонарь', 'lantern'], effects: [{ id: 'lanterns', intensity: 0.8 }] },
    { key: 'fireflies', label: 'Светлячки', words: ['светляч', 'firefl'], effects: [{ id: 'fireflies', intensity: 0.8 }] },
    { key: 'butterflies', label: 'Бабочки', words: ['бабочк', 'butterfl'], effects: [{ id: 'butterflies', intensity: 0.75 }] },
    { key: 'crows', label: 'Вороны', words: ['вороны', 'воронье', 'вороний', 'воронья', 'crows'], effects: [{ id: 'crows', intensity: 0.7 }] },
    { key: 'aurora', label: 'Сияние', words: ['сияние', 'сияния', 'аврора', 'полярн', 'aurora', 'northern lights'], effects: [{ id: 'aurora', intensity: 0.85 }] },
    { key: 'rain', label: 'Дождь', words: ['дождь', 'дождя', 'дожди', 'дожд', 'ливень', 'rain', 'drizzle'], effects: [{ id: 'rain', intensity: 0.85 }] },
    { key: 'storm', label: 'Гроза', words: ['гроза', 'грозы', 'гром', 'молния', 'молнии', 'lightning', 'thunder', 'storm'], effects: [{ id: 'rain', intensity: 0.9 }, { id: 'lightning', intensity: 1 }] },
    { key: 'snow', label: 'Снег', words: ['снег', 'снега', 'снегопад', 'снежн', 'snow'], effects: [{ id: 'snow', intensity: 0.9 }] },
    { key: 'blizzard', label: 'Метель', words: ['метель', 'вьюга', 'пурга', 'blizzard', 'snowstorm'], effects: [{ id: 'snow', intensity: 1.1 }] },
    { key: 'fog', label: 'Туман', words: ['туман', 'дымка', 'fog', 'mist'], effects: [{ id: 'mist', intensity: 0.8 }] },
    { key: 'smoke', label: 'Дым', words: ['дым', 'дымок', 'smoke'], effects: [{ id: 'smoke', intensity: 0.6 }] },
    { key: 'bokeh', label: 'Боке', words: ['боке', 'bokeh'], effects: [{ id: 'bokeh', intensity: 0.75 }] },
    { key: 'meteors', label: 'Метеоры', words: ['звездопад', 'метеор', 'комета', 'meteor', 'comet'], effects: [{ id: 'meteors', intensity: 0.85 }] },
    { key: 'embers', label: 'Искры', words: ['искры', 'угольки', 'embers'], effects: [{ id: 'embers', intensity: 0.7 }] },
    { key: 'petals', label: 'Лепестки', words: ['лепестки', 'лепестков', 'petals'], effects: [{ id: 'leaves', intensity: 0.8, params: { shape: 'petal' } }] },
];

/* Тематические пакеты: оверлей + подпись + звуки (+ минимум характерных эффектов). */
const THEMES = [
    {
        key: 'carnival', label: 'Карнавал', sceneId: 'circus',
        words: ['карнавал', 'карнавальн', 'carnival'],
        effects: [{ id: 'confetti', intensity: 0.8 }, { id: 'bokeh', intensity: 0.65 }],
        sounds: true,
    },
    {
        key: 'circus', label: 'Цирк', sceneId: 'circus',
        words: ['цирк', 'шатёр', 'шатер', 'арена', 'клоун', 'акробат', 'манеж', 'дрессировщик', 'circus', 'clown', 'acrobat', 'big top', 'ringmaster'],
        effects: [{ id: 'confetti', intensity: 0.75 }],
        sounds: true,
    },
    {
        key: 'lunapark', label: 'Луна-парк', sceneId: 'lunapark',
        words: ['луна-парк', 'лунапарк', 'аттракцион', 'карусел', 'колесо обозрен', 'ярмарк', 'amusement park', 'lunapark', 'fairground', 'carousel', 'ferris wheel', 'roller coaster'],
        effects: [{ id: 'fireworks', intensity: 0.55 }],
        sounds: true,
    },
    {
        key: 'teatr', label: 'Театр', sceneId: 'teatr',
        words: ['театр', 'спектакл', 'пьес', 'занавес', 'подмостк', 'премьер', 'актёр', 'актер', 'theatre', 'theater', 'premiere', 'stage play'],
        effects: [],
        sounds: true,
    },
    {
        key: 'maskarad', label: 'Маскарад', sceneId: 'maskarad',
        words: ['маскарад', 'венеци', 'бал-маскарад', 'masquerade', 'venetian', 'peacock', 'baroque'],
        effects: [],
        sounds: true,
    },
    {
        key: 'youkai', label: 'Адская девочка', sceneId: 'youkai',
        words: ['адская девочка', 'ёкай', 'екай', 'ликорис', 'хиганбана', 'youkai', 'yokai'],
        effects: [{ id: 'onibi', intensity: 0.7 }],
        sounds: false,
    },
];

const LAYER_ID = (l) => (typeof l === 'string' ? l : l?.id || '');
const isOverlay = (l) => !!(l && typeof l === 'object' && l.overlay);

function firstOverlay(scene) {
    const sky = Array.isArray(scene?.sky) ? scene.sky : scene?.sky ? [scene.sky] : [];
    const ov = sky.find(isOverlay);
    return ov ? JSON.parse(JSON.stringify(ov)) : null;
}

function addEffect(layers, have, spec) {
    if (!spec || !spec.id || have.has(spec.id)) return null;
    if (layers.length >= MAX_COMPOSE_LAYERS) return null;
    const layer = makeLayer(spec.id);
    layer.effect = spec.id;
    if (spec.params && typeof spec.params === 'object') {
        layer.params = { ...(layer.params || {}), ...spec.params };
    }
    layer.intensity = Number.isFinite(Number(spec.intensity)) ? Number(spec.intensity) : 1;
    layers.push(layer);
    have.add(spec.id);
    const meta = effectLabel(spec.id);
    return { id: spec.id, label: meta.label, icon: meta.icon, kind: 'effect' };
}

function mergeSounds(...lists) {
    const out = [];
    const seen = new Set();
    for (const list of lists) {
        for (const s of Array.isArray(list) ? list : []) {
            const id = typeof s === 'string' ? s : s?.id;
            if (!id || seen.has(id)) continue;
            seen.add(id);
            out.push(typeof s === 'string' ? { id } : { ...s });
            if (out.length >= MAX_SOUNDS) break;
        }
        if (out.length >= MAX_SOUNDS) break;
    }
    return sanitizeSounds(out, MAX_SOUNDS);
}

/**
 * Собрать композицию поверх базовой сцены.
 * @returns {object|null} эфемерная сцена или null, если добавлять нечего.
 */
export function composeAtmosphere(state, baseSceneOrId) {
    const base =
        (typeof baseSceneOrId === 'string' ? SCENE_BY_ID.get(baseSceneOrId) : baseSceneOrId) ||
        SCENE_BY_ID.get('night');
    if (!base || typeof base !== 'object') return null;

    const text = stateText(state);
    if (!text) return null;

    const baseLayers = Array.isArray(base.layers) ? base.layers.map((l) => JSON.parse(JSON.stringify(l))) : [];
    const layers = baseLayers.slice();
    const haveEffects = new Set(layers.map((l) => l.effect));
    const baseSky = (Array.isArray(base.sky) ? base.sky : base.sky ? [base.sky] : []).map((l) =>
        typeof l === 'string' ? l : JSON.parse(JSON.stringify(l)),
    );
    const sky = baseSky.slice();
    const haveOverlays = new Set(sky.map(LAYER_ID));
    const labels = [];
    const sources = [];
    const extraSounds = [];

    // 1. Темы: оверлей + звуки + характерные эффекты
    for (const theme of THEMES) {
        if (!anyHit(text, theme.words)) continue;
        const src = SCENE_BY_ID.get(theme.sceneId);
        if (!src || src.id === base.id) continue;
        let added = false;
        const ov = firstOverlay(src);
        if (ov && !haveOverlays.has(ov.id)) {
            sky.push(ov);
            haveOverlays.add(ov.id);
            labels.push(theme.label);
            sources.push('тема: ' + theme.label);
            added = true;
        }
        for (const fx of theme.effects || []) {
            const meta = addEffect(layers, haveEffects, fx);
            if (meta) {
                if (!labels.includes(meta.label)) labels.push(meta.label);
                sources.push('эффект: ' + meta.label);
                added = true;
            }
        }
        if (theme.sounds && Array.isArray(src.sounds)) {
            extraSounds.push(...src.sounds);
            if (added) sources.push('звук: ' + src.name);
        }
    }

    // 2. Отдельные эффекты по ключевым словам
    for (const intent of EFFECT_INTENTS) {
        if (!anyHit(text, intent.words)) continue;
        let addedAny = false;
        for (const fx of intent.effects || []) {
            // storm/rain: если дождь уже есть в базе — молнию всё равно можем добавить
            const meta = addEffect(layers, haveEffects, fx);
            if (meta) {
                if (!labels.includes(meta.label)) labels.push(meta.label);
                sources.push('эффект: ' + meta.label);
                addedAny = true;
            }
        }
        if (addedAny && intent.label && !labels.includes(intent.label)) labels.push(intent.label);
    }

    const sounds = mergeSounds(base.sounds, extraSounds);
    const addedOverlay = sky.length > baseSky.length;
    const addedEffects = layers.length > baseLayers.length;
    const addedSounds = sounds.length > sanitizeSounds(base.sounds).length;
    if (!addedOverlay && !addedEffects && !addedSounds) return null;

    const baseName = base.name || base.id;
    const name = labels.length > 0 ? `${baseName} + ${labels.join(' + ')}` : baseName;
    const idParts = [base.id, ...labels.map((x) => normText(x)), ...layers.map((l) => l.effect)].join('|');
    const id = 'auto:' + idParts;

    return {
        id,
        baseId: base.id,
        name,
        icon: base.icon || '✨',
        custom: true,
        composed: true,
        keywords: [],
        sky,
        grade: base.grade ? JSON.parse(JSON.stringify(base.grade)) : { shade: 1, tint: 'transparent' },
        layers,
        sounds,
        sources,
    };
}
