/*
 * Связь со Scene Panel.
 *
 * Scene Panel держит состояние сцены в chat_metadata.scene_panel:
 *   { weather, place, timeOfDay, mood, custom{}, present[], open[] }
 * Мы его только читаем — никаких правок в чужом расширении.
 *
 * Детект (MVP-3):
 *   1) явное аура=… (fresh/force/смена значения);
 *   2) сильная погода (гроза/шторм/дождь/снег/град/метель);
 *   3) скоринг всех сцен по keywords (единый источник — scenes.js)
 *      с весами полей: место 1.25, тон 1.0, доп. поля 0.9, время 0.55;
 *      нейтральная погода (облачно/ясно) в скоринге не участвует;
 *   4) fallback по времени суток, затем нейтральная погода;
 *   5) ничего не распознали — null (текущую сцену не трогаем).
 */
import { findScene, keywordHit, scoreScenesText } from './scenes.js';

const STATE_KEY = 'scene_panel';

/**
 * Состояние сцены из метаданных чата.
 *
 * ST пересоздаёт `chat_metadata` при каждой смене чата, поэтому сюда нужно
 * передавать СВЕЖИЙ объект (живой биндинг модуля), а не ctx.chatMetadata,
 * снятый один раз при загрузке страницы — иначе читаем метаданные старого
 * чата и видим пустое состояние.
 *
 * @param {object|null} metadata объект chat_metadata
 */
export function readPanelState(metadata) {
    try {
        const s = metadata?.[STATE_KEY];
        return s && typeof s === 'object' ? s : null;
    } catch {
        return null;
    }
}

const norm = (v) => String(v ?? '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

/* Сильная погода задаёт базу целиком; mild (облачно/ясно) — только fallback. */
const STRONG_WEATHER = [
    ['storm', ['гроз', 'шторм', 'молни', 'гром', 'thunder', 'lightning', 'storm']],
    ['hail', ['град', 'hail']],
    ['blizzard', ['метел', 'метёл', 'вьюг', 'пург', 'blizzard', 'snowstorm']],
    ['snow', ['снег', 'снегопад', 'снежн', 'snow', 'snö']],
    ['rainy', ['дожд', 'ливень', 'ливн', 'rain', 'shower', 'drizzle', 'regn']],
];

const MILD_WEATHER = [
    ['cloudy', ['облачн', 'пасмурн', 'хмур', 'cloudy', 'overcast', 'mulen', 'moln']],
    ['sunny', ['солнечн', 'солнц', 'ясн', 'sunny', 'clear', 'solig']],
];

const SEA_WORDS = ['море', 'моря', 'морю', 'морем', 'морях', 'морск', 'океан', 'прилив', 'корабл', 'парус', 'бездн', 'пучин', 'кракен', 'sea', 'ocean', 'tide', 'ship', 'sail', 'abyss', 'kraken'];

const NIGHT = ['ночь', 'ночн', 'полночь', 'night', 'natt', 'ніч'];
const DAWN = ['рассвет', 'рассветн', 'утро', 'утр', 'dawn', 'morning', 'morgon', 'ранок'];
const SUNSET = ['закат', 'вечер', 'сумерк', 'sunset', 'evening', 'dusk', 'kväll', 'вечір'];

/* При равенстве баллов чуть выше приоритет у более специфичных сцен. */
const PRIORITY = {
    maskarad: 1.2,
    lunapark: 1.2,
    teatr: 1.2,
    circus: 1.2,
    youkai: 1.2,
    deep: 1.15,
    magnolia: 1.15,
    draw: 1.15,
    music: 1.15,
    up: 1.2,
    ice: 1.2,
    taverna: 1.2,
    bdsm: 1.2,
};

/* Поле-подсказка в доп. полях Scene Panel: аура=сакура. */
const AURA_KEYS = ['аура', 'aura', 'аура сцены', 'aura scene', 'сцена ауры'];

function explicitScene(state) {
    const bag = Object.assign({}, state.custom || {});
    if (state.aura) bag.aura = state.aura;
    for (const [key, value] of Object.entries(bag)) {
        if (!AURA_KEYS.includes(norm(key))) continue;
        const scene = findScene(value);
        if (scene) return scene.id;
    }
    return null;
}

/** Подсказка аура=… как есть: по её изменению видно, что сцену назвали заново. */
export function auraHint(state) {
    if (!state) return '';
    const bag = Object.assign({}, state.custom || {});
    if (state.aura) bag.aura = state.aura;
    for (const [key, value] of Object.entries(bag)) {
        if (AURA_KEYS.includes(norm(key))) return norm(value);
    }
    return '';
}

function customText(state) {
    const out = [];
    if (state.aura) out.push(state.aura);
    for (const [key, value] of Object.entries(state.custom || {})) {
        if (AURA_KEYS.includes(norm(key))) continue;
        if (typeof value === 'string' && value.trim()) out.push(value);
    }
    return out.join(' ');
}

function matchWeather(rows, weather) {
    if (!weather) return null;
    for (const [id, words] of rows) {
        if (words.some((w) => keywordHit(weather, w))) return id;
    }
    return null;
}

function timeScene(t) {
    if (!t) return null;
    if (NIGHT.some((w) => t.includes(w))) return 'night';
    if (DAWN.some((w) => t.includes(w))) return 'fog';
    if (SUNSET.some((w) => t.includes(w))) return 'sunny';
    return null;
}

function isNight(t) {
    return NIGHT.some((w) => t.includes(w));
}

/** Тон сцены правит затемнением. */
export function moodShade(mood) {
    const m = norm(mood);
    if (!m) return 1;
    if (['тревог', 'напряж', 'страх', 'злост', 'тревож', 'anxious', 'tense', 'fear', 'anger'].some((w) => m.includes(w))) return 1.25;
    if (['мрачн', 'тьма', 'темн', 'gloom', 'dark', 'dyster'].some((w) => m.includes(w))) return 1.3;
    if (['нежн', 'романт', 'любов', 'тепл', 'tender', 'roman', 'love', 'warm', 'kärlek'].some((w) => m.includes(w))) return 0.85;
    if (['спокой', 'уютн', 'тихо', 'calm', 'cozy', 'peace', 'lugn'].some((w) => m.includes(w))) return 0.95;
    return 1;
}

function addScores(total, text, weight) {
    if (!text) return;
    for (const [id, score] of scoreScenesText(text)) {
        total.set(id, (total.get(id) || 0) + score * weight);
    }
}

function pickBest(total) {
    let bestId = null;
    let bestScore = 0;
    let bestPri = 0;
    for (const [id, score] of total) {
        if (!(score > 0)) continue;
        const pri = PRIORITY[id] || 1;
        if (score > bestScore + 1e-9 || (Math.abs(score - bestScore) <= 1e-9 && pri > bestPri)) {
            bestId = id;
            bestScore = score;
            bestPri = pri;
        }
    }
    return bestId;
}

/**
 * Что показать по состоянию сцены.
 * @param {object} state
 * @param {{useExplicit?: boolean}} [opts] useExplicit=false — не брать аура=…,
 *   когда это же значение уже применялось (погода и место снова главные).
 * @returns {{sceneId: string, shadeK: number, explicit: boolean}|null}
 */
export function deriveAtmosphere(state, opts = {}) {
    if (!state) return null;
    const weather = norm(state.weather);
    const place = norm(state.place);
    const time = norm(state.timeOfDay);
    const mood = norm(state.mood);
    const shadeK = moodShade(state.mood);

    /* Явная просьба главнее догадок: аура=акейн, аура=сакура, аура=торт. */
    if (opts.useExplicit !== false) {
        const explicit = explicitScene(state);
        if (explicit) return { sceneId: explicit, shadeK, explicit: true };
    }

    /* 1. Сильная погода: гроза/шторм, град, метель, снег, дождь. */
    const strong = matchWeather(STRONG_WEATHER, weather);
    if (strong) {
        let sceneId = strong;
        if (sceneId === 'storm' && SEA_WORDS.some((w) => keywordHit(place, w))) sceneId = 'seastorm';
        return { sceneId, shadeK, explicit: false };
    }

    /* 2. Скоринг всех сцен по keywords с весами полей. */
    const mild = matchWeather(MILD_WEATHER, weather);
    const total = new Map();
    addScores(total, place, 1.25);
    addScores(total, mood, 1.0);
    addScores(total, customText(state), 0.9);
    addScores(total, time, 0.55);
    if (weather && !mild) addScores(total, weather, 1.0);

    let sceneId = pickBest(total);
    if (sceneId) {
        if (sceneId === 'desert' && isNight(time)) sceneId = 'desert_night';
        return { sceneId, shadeK, explicit: false };
    }

    /* 3. Fallback: время суток, затем нейтральная погода. */
    const byTime = timeScene(time);
    if (byTime) return { sceneId: byTime, shadeK, explicit: false };
    if (mild) return { sceneId: mild, shadeK, explicit: false };

    /* 4. Ничего не поняли — не трогаем сцену, которую выбрали руками. */
    return null;
}

/** Ключ состояния: по нему видно, изменилась ли сцена. */
export function panelKey(state) {
    if (!state) return '';
    const custom = state.custom && typeof state.custom === 'object'
        ? Object.keys(state.custom)
              .sort()
              .map((k) => k + '=' + state.custom[k])
              .join(',')
        : '';
    return [state.weather, state.place, state.timeOfDay, state.mood, state.aura || '', custom].map(norm).join('|');
}
