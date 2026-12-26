/*
 * Мейкер сцены: пользователь собирает свою атмосферу по слоям
 * (небо + грейд + эффекты) и сохраняет как пресет.
 *
 * Здесь живут:
 *   - описания эффектов для редактора (EFFECT_META: параметры, подписи, диапазоны);
 *   - превращение сцены в черновик и обратно (sceneToDraft / draftToScene);
 *   - проверка сохранённых и импортированных сцен (sanitizeCustomScene);
 *   - само окно редактора (createMaker).
 *
 * Сохранение/применение сцены — забота index.js: редактор только зовёт api.
 */
import { SCENE_BY_ID } from './scenes.js';
import { skyCss, getEffect, clamp } from './engine.js';
import { SOUNDS, SOUND_BY_ID, SOUND_GROUPS, MAX_SOUNDS, sanitizeSounds } from './sound.js';

/* ---------- описания эффектов для редактора ---------- */

const GROUP_LABEL = {
    precip: 'Погода',
    sky: 'Небо',
    light: 'Свет',
    particles: 'Частицы',
    magic: 'Магия',
    air: 'Воздух',
    water: 'Вода',
    ground: 'Земля',
    ambient: 'Атмосфера',
};
const GROUP_ORDER = ['precip', 'sky', 'light', 'particles', 'magic', 'air', 'water', 'ground', 'ambient'];
const GROUP_ICON = { precip: '🌧', sky: '🌌', light: '💡', particles: '✨', magic: '🪄', air: '🌫', water: '🌊', ground: '🏔', ambient: '🎭' };
const OVERLAY_BLENDS = [
    ['normal', 'обычный (normal)'],
    ['multiply', 'умножение (multiply)'],
    ['screen', 'экран / свечение (screen)'],
    ['overlay', 'перекрытие (overlay)'],
    ['soft-light', 'мягкий свет (soft-light)'],
    ['hard-light', 'жёсткий свет (hard-light)'],
    ['lighten', 'осветление (lighten)'],
    ['darken', 'затемнение (darken)'],
    ['color-dodge', 'высветление (color-dodge)'],
    ['color-burn', 'выжигание (color-burn)'],
    ['difference', 'разница (difference)'],
    ['exclusion', 'исключение (exclusion)'],
    ['hue', 'цветовой тон (hue)'],
    ['saturation', 'насыщенность (saturation)'],
    ['color', 'цвет (color)'],
    ['luminosity', 'яркость (luminosity)'],
];
const OVERLAY_BLEND_IDS = new Set(OVERLAY_BLENDS.map(([id]) => id));
const safeOverlayBlend = (v) => (OVERLAY_BLEND_IDS.has(v) ? v : 'screen');

const color = (key, label, def, extra = {}) => ({ key, label, type: 'color', def, ...extra });
const range = (key, label, min, max, step, def) => ({ key, label, type: 'range', min, max, step, def });
const select = (key, label, options, def) => ({ key, label, type: 'select', options, def });
const bool = (key, label, def) => ({ key, label, type: 'bool', def });

/** Русские подписи, иконки, группы и редактируемые параметры каждого эффекта. */
export const EFFECT_META = {
    rain: {
        label: 'Дождь', icon: '🌧', group: 'precip',
        keywords: ['дождь', 'дождя', 'дожди', 'дожд', 'ливень', 'rain', 'drizzle'],
        params: [
            color('color', 'Цвет', '186,214,255'),
            range('wind', 'Косой ветер', 0, 1, 0.02, 0.22),
            range('len', 'Длина капель', 0.4, 2.5, 0.05, 1),
        ],
    },
    snow: {
        label: 'Снег', icon: '❄️', group: 'precip',
        keywords: ['снег', 'снега', 'снегопад', 'снежн', 'snow'],
        params: [
            color('color', 'Цвет', '236,240,255'),
            range('wind', 'Ветер', 0, 1, 0.02, 0.06),
            range('size', 'Размер', 0.4, 2.5, 0.05, 1),
        ],
    },
    hail: {
        label: 'Град', icon: '🧊', group: 'precip',
        params: [color('color', 'Цвет', '238,242,255'), range('wind', 'Косой ветер', 0, 1, 0.02, 0.18)],
    },
    lightning: {
        label: 'Молнии', icon: '⚡', group: 'precip',
        keywords: ['молния', 'молнии', 'гроза', 'гром', 'lightning', 'thunder', 'storm'],
        params: [color('color', 'Цвет вспышки', '238,242,255')],
    },
    mist: {
        label: 'Туман', icon: '🌫', group: 'air',
        keywords: ['туман', 'дымка', 'fog', 'mist'],
        params: [color('color', 'Цвет', '200,205,235')],
    },
    leaves: {
        label: 'Листья / лепестки', icon: '🍃', group: 'air',
        keywords: ['лепестки', 'лепестков', 'petals', 'листья', 'листопад'],
        params: [
            select('shape', 'Форма', [
                { value: 'leaf', label: 'листья' },
                { value: 'petal', label: 'лепестки' },
            ], 'leaf'),
            color('colors', 'Цвет', '226,128,44', { array: true }),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
            range('count', 'Количество', 6, 80, 1, 26),
            range('wind', 'Ветер', 0, 2, 0.05, 1),
        ],
    },
    stars: {
        label: 'Звёзды', icon: '✦', group: 'sky',
        params: [color('color', 'Цвет', '232,232,255'), range('count', 'Количество', 40, 500, 10, 200)],
    },
    meteors: {
        label: 'Метеоры', icon: '☄️', group: 'sky',
        keywords: ['звездопад', 'метеор', 'комета', 'meteor', 'comet'],
        params: [color('color', 'Цвет', '255,240,210')],
    },
    aurora: {
        label: 'Сияние', icon: '🌌', group: 'sky',
        keywords: ['сияние', 'сияния', 'аврора', 'полярн', 'aurora', 'northern lights'],
        params: [color('green', 'Зелёный', '110,255,190'), color('violet', 'Фиолетовый', '186,150,255')],
    },
    celestial: {
        label: 'Светило', icon: '🌙', group: 'sky',
        params: [
            select('body', 'Что светит', [
                { value: 'moon', label: 'луна' },
                { value: 'sun', label: 'солнце' },
            ], 'moon'),
            range('size', 'Размер', 0.3, 2, 0.05, 1),
            range('alpha', 'Яркость', 0, 1, 0.05, 1),
            bool('soft', 'Мягкое свечение', false),
        ],
    },
    rays: {
        label: 'Лучи света', icon: '☀️', group: 'sky',
        params: [
            color('color', 'Цвет', '255,214,150'),
            range('count', 'Количество', 1, 14, 1, 6),
            range('strength', 'Сила', 0, 2, 0.05, 1),
        ],
    },
    pointlight: {
        label: 'Источник света', icon: '🔆', group: 'light',
        params: [
            color('color', 'Цвет', '255,190,120'),
            range('x', 'По горизонтали', 0, 1, 0.01, 0.5),
            range('y', 'По вертикали', 0, 1, 0.01, 0.78),
            range('size', 'Размер', 0.1, 2.5, 0.05, 0.8),
            range('alpha', 'Яркость', 0, 1, 0.02, 0.45),
            range('flicker', 'Мерцание', 0, 1, 0.02, 0.25),
        ],
    },
    pulse: {
        label: 'Пульс света', icon: '◉', group: 'light',
        params: [
            color('color', 'Цвет', '255,120,130'),
            range('alpha', 'Яркость', 0, 0.4, 0.01, 0.12),
            range('rate', 'Частота', 0.03, 0.4, 0.01, 0.16),
            range('y', 'По вертикали', 0, 1, 0.01, 0.72),
            range('size', 'Размер', 0.5, 3, 0.05, 1.5),
        ],
    },
    leak: {
        label: 'Засветка', icon: '◠', group: 'light',
        params: [color('color', 'Цвет', '255,206,150'), range('alpha', 'Яркость', 0.02, 0.4, 0.01, 0.12)],
    },
    motes: {
        label: 'Пылинки', icon: '✧', group: 'particles',
        params: [color('color', 'Цвет', '230,214,170'), range('size', 'Размер', 0.3, 2, 0.05, 1)],
    },
    embers: {
        label: 'Искры', icon: '🔥', group: 'particles',
        keywords: ['искры', 'угольки', 'embers'],
        params: [color('color', 'Цвет', '255,186,120'), range('size', 'Размер', 0.3, 2, 0.05, 1)],
    },
    ash: {
        label: 'Пепел', icon: '🌫', group: 'particles',
        params: [color('color', 'Цвет', '188,184,192'), range('size', 'Размер', 0.3, 2, 0.05, 1)],
    },
    bokeh: {
        label: 'Боке', icon: '◍', group: 'particles',
        keywords: ['боке', 'bokeh'],
        params: [
            color('colors', 'Цвет', '255,196,206', { array: true }),
            range('count', 'Количество', 4, 40, 1, 18),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
        ],
    },
    dustlight: {
        label: 'Пыль в свете', icon: '✦', group: 'particles',
        params: [
            color('color', 'Цвет', '255,214,160'),
            range('size', 'Размер', 0.3, 2, 0.05, 1),
            range('reach', 'Высота луча', 80, 400, 5, 190),
        ],
    },
    hearts: {
        label: 'Сердечки', icon: '♥', group: 'particles',
        keywords: ['сердечк', 'валентин', 'hearts'],
        params: [color('color', 'Цвет', '255,168,190'), range('count', 'Количество', 4, 60, 1, 20)],
    },
    trails: {
        label: 'Магические трассы', icon: '✨', group: 'magic',
        params: [
            color('colors', 'Цвет', '184,184,255', { array: true }),
            range('count', 'Количество', 4, 60, 1, 20),
            range('tail', 'Длина хвоста', 8, 60, 1, 26),
        ],
    },
    spirits: {
        label: 'Искры-вихрь', icon: '🌀', group: 'magic',
        params: [range('count', 'Количество', 10, 100, 1, 40)],
    },
    fireflies: {
        label: 'Светлячки', icon: '🪰', group: 'magic',
        keywords: ['светляч', 'firefl'],
        params: [color('color', 'Цвет', '198,255,170'), range('count', 'Количество', 5, 80, 1, 26)],
    },
    confetti: {
        label: 'Конфетти', icon: '🎊', group: 'magic',
        keywords: ['конфетти', 'серпантин', 'confetti'],
        params: [
            range('count', 'Количество', 10, 120, 1, 32),
            range('gravity', 'Гравитация', 0, 100, 1, 26),
            range('drift', 'Снос', 0, 60, 1, 14),
            range('spin', 'Вращение', 0, 2, 0.05, 0.8),
        ],
    },
    fireworks: {
        label: 'Салют', icon: '🎆', group: 'magic',
        keywords: ['фейерверк', 'салют', 'залп', 'firework', 'fireworks'],
        params: [
            color('colors', 'Цвет', '255,120,140', { array: true }),
            range('rate', 'Частота', 0.2, 3, 0.05, 1),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
            range('burst', 'Искр в залпе', 8, 80, 1, 34),
        ],
    },
    rune: {
        label: 'Магический круг', icon: '💠', group: 'magic',
        params: [
            color('color', 'Цвет', '172,150,255'),
            range('size', 'Размер', 0.15, 0.95, 0.01, 0.46),
            range('x', 'По горизонтали', 0, 1, 0.01, 0.5),
            range('y', 'По вертикали', 0, 1, 0.01, 0.78),
            range('speed', 'Скорость', 0, 2, 0.05, 0.55),
            range('alpha', 'Яркость', 0.05, 1, 0.02, 0.6),
            range('glyphs', 'Число знаков', 0, 48, 1, 24),
        ],
    },
    butterflies: {
        label: 'Бабочки', icon: '🦋', group: 'air',
        keywords: ['бабочк', 'butterfl'],
        params: [
            range('count', 'Количество', 2, 40, 1, 8),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
            range('speed', 'Скорость', 0.4, 2, 0.05, 1),
        ],
    },
    smoke: {
        label: 'Дым', icon: '💨', group: 'air',
        keywords: ['дым', 'дымок', 'smoke'],
        params: [
            color('color', 'Цвет', '150,150,172'),
            range('count', 'Количество', 4, 40, 1, 16),
            range('rise', 'Скорость подъёма', 0.3, 2, 0.05, 1),
            range('wind', 'Снос', 0, 1, 0.02, 0.15),
            range('alpha', 'Непрозрачность', 0.04, 0.6, 0.01, 0.32),
            range('x', 'Источник: по горизонтали', 0, 1, 0.01, 0.5),
            range('spread', 'Источник: ширина', 0.02, 0.6, 0.01, 0.16),
        ],
    },
    sparks: {
        label: 'Электроискры', icon: '🌩', group: 'precip',
        params: [
            color('color', 'Цвет', '190,220,255'),
            range('rate', 'Частота', 0.2, 3, 0.05, 1),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
        ],
    },
    duststorm: {
        label: 'Песчаная буря', icon: '🌪', group: 'ground',
        params: [
            color('color', 'Цвет пыли', '214,176,120'),
            range('wind', 'Ветер', 0.3, 2.5, 0.05, 1.2),
            range('density', 'Плотность', 0.3, 1.8, 0.05, 1),
            range('alpha', 'Непрозрачность', 0.05, 0.8, 0.01, 0.35),
        ],
    },
    lanterns: {
        label: 'Фонарики', icon: '🏮', group: 'magic',
        keywords: ['фонарик', 'фонарики', 'фонарей', 'фонарь', 'lantern'],
        params: [
            color('color', 'Цвет фонарика', '220,58,48'),
            color('glow', 'Цвет свечения', '255,146,96'),
            range('count', 'Количество', 1, 24, 1, 9),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
            range('sway', 'Качание', 0, 2.5, 0.05, 1),
        ],
    },
    roses: {
        label: 'Розы', icon: '🌹', group: 'air',
        params: [
            color('colors', 'Цвет', '196,26,48', { array: true }),
            range('count', 'Количество', 4, 50, 1, 20),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
            range('wind', 'Снос', 0, 1.5, 0.05, 0.25),
            range('blooms', 'Доля целых роз', 0, 1, 0.02, 0.18),
        ],
    },
    cards: {
        label: 'Карты', icon: '🃏', group: 'air',
        params: [
            range('count', 'Количество', 2, 40, 1, 12),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
            range('wind', 'Снос', 0, 1.5, 0.05, 0.22),
        ],
    },
    nebula: {
        label: 'Туманность', icon: '🌠', group: 'sky',
        params: [
            color('colors', 'Цвет', '92,74,190', { array: true }),
            range('count', 'Количество', 2, 16, 1, 7),
            range('size', 'Размер', 0.3, 2.5, 0.05, 1),
            range('alpha', 'Яркость', 0.03, 0.7, 0.01, 0.22),
        ],
    },
    scanlines: {
        label: 'Развёртка', icon: '📺', group: 'ambient',
        params: [
            color('color', 'Цвет', '120,236,255'),
            range('gap', 'Шаг строк', 2, 8, 1, 3),
            range('alpha', 'Плотность строк', 0.02, 0.5, 0.01, 0.16),
            range('band', 'Полоса', 0, 2, 0.05, 1),
        ],
    },
    bloodrain: {
        label: 'Кровавый дождь', icon: '🩸', group: 'precip',
        params: [
            color('color', 'Цвет', '204,34,46'),
            range('wind', 'Косой ветер', 0, 1, 0.02, 0.2),
            range('len', 'Длина капель', 0.4, 2.5, 0.05, 1.3),
        ],
    },
    ascend: {
        label: 'Восходящие искры', icon: '✨', group: 'light',
        params: [
            color('color', 'Цвет', '214,226,255'),
            range('count', 'Количество пыльцы', 8, 80, 1, 30),
            range('rate', 'Частота искр', 0.2, 3, 0.05, 1),
            range('size', 'Размер', 0.4, 2, 0.05, 1),
        ],
    },
    scrawl: {
        label: 'Каракули', icon: '✏️', group: 'ambient',
        params: [
            color('color', 'Цвет', '205,220,255'),
            range('every', 'Как часто (сек)', 0.8, 12, 0.1, 2.4),
            range('size', 'Размер', 0.4, 2.5, 0.05, 1),
        ],
    },
    cracks: {
        label: 'Трещинки', icon: '🪟', group: 'ambient',
        params: [
            color('color', 'Цвет', '208,222,246'),
            range('count', 'Количество', 2, 20, 1, 7),
            range('alpha', 'Яркость', 0.2, 2, 0.05, 1),
            range('size', 'Размер', 0.4, 2.5, 0.05, 1),
        ],
    },
    coldgrade: {
        label: 'Холодный монохром', icon: '🥶', group: 'ambient',
        params: [
            range('strength', 'Сила', 0.15, 1, 0.01, 1),
            range('cool', 'Холодный подтон', 0, 1, 0.01, 1),
        ],
    },
    tunnel: {
        label: 'Туннельное зрение', icon: '👁', group: 'ambient',
        params: [
            color('color', 'Цвет тьмы', '10,5,20'),
            range('bpm', 'Пульс, уд/мин', 30, 140, 1, 56),
            range('depth', 'Глубина', 0.2, 2.2, 0.05, 1),
        ],
    },
    onibi: {
        label: 'Огоньки ёкаев', icon: '💠', group: 'magic',
        keywords: ['огоньки ёкаев', 'огоньки екаев', 'onibi'],
        params: [
            range('size', 'Размер', 0.4, 2.2, 0.05, 1),
            range('count', 'Одновременно огоньков', 1, 8, 1, 3),
            range('speed', 'Скорость анимации, ×', 0.4, 3, 0.05, 1.35),
            range('every', 'Пауза между появлениями, сек', 0.4, 8, 0.1, 1.2),
            range('life', 'Длительность огонька, сек', 1.5, 12, 0.1, 4.6),
            range('opacity', 'Непрозрачность', 0.1, 1, 0.01, 0.8),
        ],
    },
    bubbles: {
        label: 'Пузыри', icon: '🫧', group: 'water',
        params: [color('color', 'Цвет', '176,226,255')],
    },
    plankton: {
        label: 'Планктон', icon: '🦠', group: 'water',
        params: [color('color', 'Цвет', '120,235,210')],
    },
    branches: {
        label: 'Ветви', icon: '🌿', group: 'ground',
        params: [
            color('color', 'Цвет', '16,11,14'),
            range('alpha', 'Плотность', 0.05, 1, 0.02, 0.55),
            range('scale', 'Размер', 0.3, 1.5, 0.05, 1),
            range('depth', 'Ветвление', 3, 8, 1, 6),
        ],
    },
    groundm: {
        label: 'Туман у земли', icon: '🌁', group: 'ground',
        params: [color('color', 'Цвет', '180,190,214'), range('level', 'Высота', 0.05, 0.6, 0.01, 0.32)],
    },
    dunes: {
        label: 'Дюны', icon: '🏜️', group: 'ground',
        params: [
            color('far', 'Дальние', '86,58,34'),
            color('near', 'Ближние', '32,22,18'),
            range('horizon', 'Линия горизонта', 0.5, 0.95, 0.01, 0.72),
        ],
    },
    sand: {
        label: 'Песок', icon: '🌪️', group: 'ground',
        params: [color('color', 'Цвет', '232,200,150'), range('wind', 'Ветер', 0, 2, 0.05, 1)],
    },
    shimmer: {
        label: 'Марево', icon: '〰️', group: 'ground',
        params: [color('color', 'Цвет', '255,206,150')],
    },
    sea: {
        label: 'Волны', icon: '🌊', group: 'ground',
        params: [
            color('color', 'Цвет воды', '4,14,14'),
            color('crest', 'Гребень', '128,228,208'),
            range('level', 'Уровень воды', 0.4, 0.94, 0.01, 0.74),
            range('bands', 'Число валов', 1, 4, 1, 3),
            bool('foam', 'Пена', true),
            range('frontAlpha', 'Ближний вал', 0.1, 1, 0.02, 0.42),
        ],
    },
    crows: {
        label: 'Вороны', icon: '🦅', group: 'ambient',
        keywords: ['вороны', 'воронье', 'вороний', 'воронья', 'crows'],
        params: [
            color('color', 'Цвет', '10,8,12'),
            range('alpha', 'Плотность', 0.05, 0.95, 0.02, 0.55),
            range('y', 'Высота', 0, 0.6, 0.01, 0.26),
        ],
    },
    eyes: {
        label: 'Точки в темноте', icon: '·', group: 'ambient',
        params: [color('color', 'Цвет', '156,24,28'), range('alpha', 'Яркость', 0, 1, 0.02, 0.75)],
    },
    glassdrops: {
        label: 'Капли на стекле', icon: '💧', group: 'ambient',
        params: [
            color('color', 'Цвет', '226,214,228'),
            range('alpha', 'Яркость', 0.1, 1, 0.02, 0.5),
            range('count', 'Количество', 5, 80, 1, 34),
        ],
    },
    tentacles: {
        label: 'Щупальца', icon: '🐙', group: 'ambient',
        params: [
            color('color', 'Цвет', '16,58,52'),
            color('rim', 'Кромка', '110,226,206'),
            range('alpha', 'Плотность', 0.1, 1, 0.02, 0.95),
            range('scale', 'Размер', 0.5, 1.5, 0.05, 1),
            range('count', 'Количество', 1, 4, 1, 3),
        ],
    },
};

/* ---------- небо, оверлеи ---------- */

const SKY_BASES = [
    ['night', 'Ночная тишина'],
    ['storm', 'Гроза'],
    ['abyss', 'Морская бездна'],
    ['snow', 'Снегопад'],
    ['dawn', 'Рассвет'],
    ['warm', 'Тёплый костёр'],
    ['fireplace', 'Камин'],
    ['candle', 'Свечи'],
    ['deep', 'Глубина'],
    ['neon', 'Неон'],
    ['forest', 'Лес'],
    ['overcast', 'Облачно'],
    ['desert', 'Пустыня'],
    ['desert-night', 'Пустыня ночью'],
    ['autumn', 'Осень'],
    ['garden', 'Сад'],
    ['sakura', 'Сакура'],
    ['arcane', 'Магия'],
    ['sunny', 'Солнечный день'],
    ['birthday', 'Праздник'],
    ['aurora', 'Северное сияние'],
    ['romance', 'Романтика'],
    ['passion', 'Страсть'],
    ['memory', 'Воспоминания'],
    ['horror', 'Хоррор'],
    ['china', 'Красные фонарики'],
    ['space', 'Космос'],
    ['cyber', 'Киберпанк'],
    ['gothic', 'Готика'],
    ['alice', 'Алиса'],
    ['kuro', 'Ночной особняк'],
    ['antiq', 'Мрамор и золото'],
    ['bloodmoon', 'Кровавая луна'],
    ['boloto', 'Ведьмино болото'],
    ['death', 'Смерть'],
    ['psycho', 'Безумие'],
    ['ruine', 'Руины'],
    ['postapocalipse', 'Постапокалипсис'],
    ['rococo', 'Рококо'],
    ['youkai', 'Адская девочка'],
    ['teatr', 'Театр'],
    ['lunapark', 'Луна-парк'],
    ['maskarad', 'Венецианский маскарад'],
    ['circus', 'Цирк'],
];
const SKY_EXTRAS = [
    ['', 'нет'],
    ['moon', 'Луна'],
    ['abyss-glow', 'Свечение горизонта'],
    ['candlelight', 'Тёплый ореол'],
];
const SKY_OVERLAYS = [
    ['', 'нет'],
    ['overlay-storm', 'Молния (гроза)'],
    ['overlay-rain', 'Дождь на стекле'],
    ['overlay-seastorm', 'Щупальца (прилив)'],
    ['overlay-deep', 'Подводный мир'],
    ['overlay-desert-day', 'Дюны (день)'],
    ['overlay-desert-night', 'Дюны (ночь)'],
    ['overlay-autumn', 'Осенние листья'],
    ['overlay-sakura', 'Лепестки сакуры'],
    ['overlay-portal', 'Вихрь (магия)'],
    ['overlay-romance', 'Пузырьки (романтика)'],
    ['overlay-memory', 'Сепия (воспоминания)'],
    ['overlay-horror', 'Тёмная виньетка'],
    ['overlay-china', 'Китайские фонарики'],
    ['overlay-space', 'Космос (кольцо)'],
    ['overlay-cyber', 'Киберпанк-панели'],
    ['overlay-gothic', 'Готика (розы)'],
    ['overlay-alice', 'Алиса (часы и карты)'],
    ['overlay-kuro', 'Тёмный дворецкий'],
    ['overlay-antiq', 'Античность (колонны)'],
    ['overlay-fog', 'Туман'],
    ['overlay-intim', 'Интим (отпечаток руки)'],
    ['overlay-bloodmoon', 'Кровавая луна'],
    ['overlay-boloto', 'Ведьмино болото'],
    ['overlay-death', 'Смерть (белая дымка)'],
    ['overlay-psycho', 'Безумие (тёмная виньетка)'],
    ['overlay-ruine', 'Руины (паутина)'],
    ['overlay-postapocalipse', 'Постапокалипсис'],
    ['overlay-rococo', 'Рококо (бал)'],
    ['overlay-lyckoris', 'Ликорис (адская девочка)'],
    ['overlay-teatr', 'Театр (бархатный занавес)'],
    ['overlay-lunapark', 'Луна-парк (гирлянды и флажки)'],
    ['overlay-maskarad', 'Маскарад (павлин и барокко)'],
    ['overlay-circus', 'Цирк (полосатый шатёр)'],
    ['frost-frame', 'Морозная рамка'],
];

/* ---------- иконки для сцены (выбор из списка или свой символ) ---------- */

const ICON_GROUPS = [
    {
        label: 'Погода и небо',
        icons: ['🌙', '🌚', '🌕', '🌘', '☀️', '🌤', '⛅', '🌧', '⛈', '🌩', '❄️', '🌨', '🌪', '🌫', '🌈', '⚡', '🔥', '💧', '🌊', '⭐', '🌟', '✨', '💫', '☄️', '🌌', '🪐', '🌠'],
    },
    {
        label: 'Природа',
        icons: ['🍃', '🍂', '🍁', '🌿', '🌸', '🌺', '🌻', '🌹', '🍄', '🏔', '🌋', '🌵', '🌴', '🪵', '🌾', '🍇', '🪷'],
    },
    {
        label: 'Уют и места',
        icons: ['🏕', '🏠', '🏰', '🕯', '🪔', '📚', '☕', '🍷', '🛏', '🚪', '🗝', '🎭', '🎪', '⛲', '🌉', '🎠', '🚢', '🪞'],
    },
    {
        label: 'Магия и тайна',
        icons: ['🔮', '🪄', '🧿', '👁', '🌀', '💠', '♾', '🕸', '🦇', '🐈', '🧙', '🪬', '🗿', '⚰️', '🌑', '☠️'],
    },
    {
        label: 'Настроение',
        icons: ['😊', '🥰', '😌', '😴', '🥺', '😢', '😭', '😡', '😨', '😱', '😍', '🤍', '💜', '💙', '❤️', '🩷', '🖤', '💔', '🥀'],
    },
    {
        label: 'Праздник',
        icons: ['🎉', '🎊', '🎂', '🎈', '🎁', '🥂', '🎆', '🎇', '🍾', '🎄', '🎃'],
    },
    {
        label: 'Знаки и звери',
        icons: ['✦', '✧', '★', '☆', '♪', '☾', '☽', '⚜', '🪶', '🦋', '🐺', '🦅', '🕊', '🐍', '🐙', '🦌', '🐉'],
    },
];

const SKY_BASE_IDS = new Set(SKY_BASES.map(([id]) => id));
const SKY_EXTRA_IDS = new Set(SKY_EXTRAS.map(([id]) => id));
const OVERLAY_IDS = new Set(SKY_OVERLAYS.map(([id]) => id));
const MAX_LAYERS = 14;

/* ---------- утилиты ---------- */

const esc = (v) =>
    String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** '255,170,96' или '#ffaa60' -> '#ffaa60'. */
export function rgbToHex(value) {
    const s = String(value ?? '').trim();
    if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
    if (/^#[0-9a-f]{3}$/i.test(s)) {
        return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toLowerCase();
    }
    const m = /^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})$/.exec(s);
    if (!m) return '#ffffff';
    return (
        '#' +
        [m[1], m[2], m[3]]
            .map((n) => clamp(Math.round(Number(n)), 0, 255).toString(16).padStart(2, '0'))
            .join('')
    );
}

/** '#ffaa60' -> '255,170,96' (так цвета хранят сами эффекты). */
export function hexToRgb(hex) {
    const s = rgbToHex(hex);
    return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)).join(',');
}

function cleanRgb(value) {
    if (typeof value !== 'string') return null;
    const m = /^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})$/.exec(value.trim());
    if (!m) return null;
    return [m[1], m[2], m[3]].map((n) => clamp(Math.round(Number(n)), 0, 255)).join(',');
}

function parseKeywords(value) {
    const parts = Array.isArray(value) ? value : String(value ?? '').split(',');
    const out = [];
    for (const p of parts) {
        const s = String(p ?? '').trim().toLowerCase();
        if (!s) continue;
        if (s.length > 40) continue;
        if (!out.includes(s)) out.push(s);
        if (out.length >= 16) break;
    }
    return out;
}

function parseTint(tint) {
    if (!tint || tint === 'transparent') return { hex: '#2c2256', op: 0 };
    const m = /^rgba?\(([^)]+)\)$/i.exec(String(tint).trim());
    if (!m) return { hex: '#2c2256', op: 0.16 };
    const parts = m[1].split(',').map((s) => s.trim());
    const r = clamp(Math.round(Number(parts[0]) || 0), 0, 255);
    const g = clamp(Math.round(Number(parts[1]) || 0), 0, 255);
    const b = clamp(Math.round(Number(parts[2]) || 0), 0, 255);
    const a = parts.length > 3 ? clamp(Number(parts[3]) || 0, 0, 1) : 1;
    return { hex: '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join(''), op: a };
}

/* ---------- параметры слоёв ---------- */

export function defaultParams(effectId) {
    const meta = EFFECT_META[effectId];
    const out = {};
    if (!meta) return out;
    for (const p of meta.params || []) {
        /* палитры (colors) не фиксируем: пусть эффект берёт свой набор цветов */
        if (p.type === 'color' && p.array) continue;
        out[p.key] = p.def;
    }
    return out;
}

export function makeLayer(effectId) {
    const meta = EFFECT_META[effectId];
    return {
        effect: effectId,
        params: defaultParams(effectId),
        intensity: 1,
        ...(meta ? {} : {}),
    };
}

/**
 * Чистит параметры слоя: известные редактору — приводит к типу и диапазону,
 * незнакомые (sides, hour, every у готовых сцен) — сохраняет как есть.
 */
function cleanParams(effectId, params) {
    const src = isObj(params) ? params : {};
    const out = JSON.parse(JSON.stringify(src));
    const meta = EFFECT_META[effectId];
    if (!meta) return out;
    for (const p of meta.params || []) {
        const has = Object.prototype.hasOwnProperty.call(out, p.key);
        if (!has) continue;
        const v = out[p.key];
        if (p.type === 'color') {
            if (p.array) {
                const list = (Array.isArray(v) ? v : [v]).map(cleanRgb).filter(Boolean).slice(0, 6);
                if (list.length) out[p.key] = list;
                else delete out[p.key];
            } else {
                const rgb = cleanRgb(v);
                if (rgb) out[p.key] = rgb;
                else delete out[p.key];
            }
        } else if (p.type === 'range') {
            const n = Number(v);
            if (!Number.isFinite(n)) delete out[p.key];
            else out[p.key] = p.step >= 1 ? Math.round(clamp(n, p.min, p.max)) : clamp(n, p.min, p.max);
        } else if (p.type === 'bool') {
            out[p.key] = !!v;
        } else if (p.type === 'select') {
            const ok = (p.options || []).some((o) => o.value === v);
            if (ok) out[p.key] = v;
            else delete out[p.key];
        }
    }
    return out;
}

/* ---------- сцена <-> черновик ---------- */

function blankDraft() {
    return {
        id: null,
        name: '',
        icon: '✨',
        keywords: '',
        sky: 'night',
        skyExtra: { id: '', opacity: 0.5 },
        overlay: { id: '', opacity: 0.6, blend: 'screen' },
        grade: { shade: 1, tint: '#2c2256', tintOp: 0.16 },
        layers: [],
        sounds: [],
    };
}

const layerId = (l) => (typeof l === 'string' ? l : l?.id || '');

export function sceneToDraft(scene) {
    const skyArr = Array.isArray(scene?.sky) ? scene.sky : scene?.sky ? [scene.sky] : [];
    const nonOverlay = skyArr.filter((l) => !(l && typeof l === 'object' && l.overlay));
    const overlays = skyArr.filter((l) => l && typeof l === 'object' && l.overlay);
    const base = layerId(nonOverlay[0]) || 'night';
    const extra = nonOverlay[1];
    const extraId = extra ? layerId(extra) : '';
    const ov = overlays[0];
    const tint = parseTint(scene?.grade?.tint);

    return {
        id: scene?.custom ? scene.id : null,
        name: scene?.name || '',
        icon: scene?.icon || '✨',
        keywords: Array.isArray(scene?.keywords) ? scene.keywords.join(', ') : '',
        sky: SKY_BASE_IDS.has(base) ? base : skyCss(base) ? base : 'night',
        skyExtra: {
            id: SKY_EXTRA_IDS.has(extraId) ? extraId : '',
            opacity: extra && extra.opacity != null ? clamp(Number(extra.opacity), 0, 1) : 0.5,
        },
        overlay: {
            id: ov && OVERLAY_IDS.has(ov.id) ? ov.id : '',
            opacity: ov && ov.opacity != null ? clamp(Number(ov.opacity), 0, 1) : 0.6,
            blend: safeOverlayBlend(ov?.blend),
        },
        grade: {
            shade: clamp(Number(scene?.grade?.shade ?? 1), 0, 2),
            tint: tint.hex,
            tintOp: tint.op,
        },
        layers: (Array.isArray(scene?.layers) ? scene.layers : [])
            .filter((l) => l && typeof l.effect === 'string' && (getEffect(l.effect) || EFFECT_META[l.effect]))
            .map((l) => ({
                effect: l.effect,
                params: JSON.parse(JSON.stringify(isObj(l.params) ? l.params : {})),
                intensity: clamp(Number(l.intensity ?? 1), 0, 2),
            })),
        sounds: sanitizeSounds(scene?.sounds),
    };
}

export function draftToScene(draft, idOverride) {
    const sky = [draft.sky || 'night'];
    if (draft.skyExtra?.id && SKY_EXTRA_IDS.has(draft.skyExtra.id)) {
        sky.push({ id: draft.skyExtra.id, opacity: Number(clamp(Number(draft.skyExtra.opacity ?? 0.5), 0, 1).toFixed(3)) });
    }
    if (draft.overlay?.id && OVERLAY_IDS.has(draft.overlay.id)) {
        sky.push({
            id: draft.overlay.id,
            opacity: Number(clamp(Number(draft.overlay.opacity ?? 0.6), 0, 1).toFixed(3)),
            overlay: true,
            blend: safeOverlayBlend(draft.overlay.blend),
        });
    }

    const rgb = hexToRgb(draft.grade?.tint || '#2c2256');
    const tintOp = clamp(Number(draft.grade?.tintOp ?? 0), 0, 1);
    const tint = tintOp > 0 ? `rgba(${rgb},${Number(tintOp.toFixed(3))})` : 'transparent';

    const layers = (Array.isArray(draft.layers) ? draft.layers : []).slice(0, MAX_LAYERS).map((l) => {
        const out = { effect: l.effect, params: cleanParams(l.effect, l.params) };
        const k = clamp(Number(l.intensity ?? 1), 0, 2);
        if (Math.abs(k - 1) > 1e-9) out.intensity = Number(k.toFixed(3));
        return out;
    });
    const sounds = sanitizeSounds(draft.sounds);

    return {
        id: idOverride || draft.id || 'custom_draft',
        name: String(draft.name ?? '').trim().slice(0, 60) || 'Моя сцена',
        icon: String(draft.icon ?? '').trim().slice(0, 8) || '✨',
        custom: true,
        keywords: parseKeywords(draft.keywords),
        sky,
        grade: { shade: Number(clamp(Number(draft.grade?.shade ?? 1), 0, 2).toFixed(3)), tint },
        layers,
        sounds,
    };
}

/**
 * Проверка сцены из хранилища или импорта. Возвращает нормализованную
 * сцену (custom: true) либо null, если это не сцена вовсе.
 */
export function sanitizeCustomScene(input) {
    if (!isObj(input)) return null;
    if (!Array.isArray(input.layers) && !input.sky) return null;

    const rawSky = Array.isArray(input.sky) ? input.sky : input.sky ? [input.sky] : [];
    const sky = [];
    for (const l of rawSky.slice(0, 4)) {
        const id = layerId(l);
        if (!id || !skyCss(id)) continue;
        if (l && typeof l === 'object' && l.overlay) {
            sky.push({
                id,
                opacity: Number(clamp(Number(l.opacity ?? 1), 0, 1).toFixed(3)),
                overlay: true,
                blend: safeOverlayBlend(l.blend),
            });
        } else if (l && typeof l === 'object' && l.opacity != null) {
            sky.push({ id, opacity: Number(clamp(Number(l.opacity), 0, 1).toFixed(3)) });
        } else {
            sky.push(id);
        }
    }
    if (!sky.some((l) => !(l && typeof l === 'object' && l.overlay))) sky.unshift('night');

    const layers = [];
    for (const l of (Array.isArray(input.layers) ? input.layers : []).slice(0, MAX_LAYERS)) {
        if (!isObj(l) || typeof l.effect !== 'string' || !getEffect(l.effect)) continue;
        const out = { effect: l.effect, params: cleanParams(l.effect, l.params) };
        const k = clamp(Number(l.intensity ?? 1), 0, 2);
        if (Number.isFinite(k) && Math.abs(k - 1) > 1e-9) out.intensity = Number(k.toFixed(3));
        layers.push(out);
    }
    const tintInfo = parseTint(input.grade?.tint);
    const tint = tintInfo.op > 0 ? `rgba(${hexToRgb(tintInfo.hex)},${Number(tintInfo.op.toFixed(3))})` : 'transparent';

    const rawId = typeof input.id === 'string' ? input.id.trim().toLowerCase() : '';
    const id = /^custom_[a-z0-9_]{1,40}$/.test(rawId) ? rawId : 'custom_' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);

    return {
        id,
        name: String(input.name ?? '').trim().slice(0, 60) || 'Моя сцена',
        icon: String(input.icon ?? '').trim().slice(0, 8) || '✨',
        custom: true,
        keywords: parseKeywords(input.keywords),
        sky,
        grade: { shade: clamp(Number(input.grade?.shade ?? 1), 0, 2), tint },
        layers,
        sounds: sanitizeSounds(input.sounds),
    };
}

/* ---------- окно редактора ---------- */

function fmtNum(v, step) {
    return step >= 1 ? String(Math.round(Number(v) || 0)) : Number(v).toFixed(2);
}

function selectHtml(attr, entries, value) {
    return (
        `<select ${attr}>` +
        entries
            .map(([id, label]) => `<option value="${esc(id)}"${id === value ? ' selected' : ''}>${esc(label)}</option>`)
            .join('') +
        `</select>`
    );
}

function effectOptionsHtml(selected) {
    const byGroup = new Map(GROUP_ORDER.map((g) => [g, []]));
    for (const [id, meta] of Object.entries(EFFECT_META)) {
        const g = byGroup.has(meta.group) ? meta.group : 'particles';
        byGroup.get(g).push([id, meta]);
    }
    let html = '';
    for (const g of GROUP_ORDER) {
        const list = byGroup.get(g);
        if (!list.length) continue;
        html += `<optgroup label="${esc(GROUP_LABEL[g])}">`;
        for (const [id, meta] of list) {
            html += `<option value="${esc(id)}"${id === selected ? ' selected' : ''}>${esc(meta.icon)} ${esc(meta.label)}</option>`;
        }
        html += `</optgroup>`;
    }
    return html;
}

/**
 * @param {{
 *   preview: (scene: object) => void,
 *   save: (scene: object, opts: {editing: boolean}) => boolean,
 *   cancel: () => void,
 * }} api
 */
export function createMaker(api) {
    let wrap = null;
    let card = null;
    let draft = null;
    let opened = false;
    let previewTimer = 0;
    let activeTab = 'scene';
    const openGroups = new Set(['precip']);
    const openSoundGroups = new Set(SOUND_GROUPS.map(([g]) => g));
    let makerPos = null;

    function ensure() {
        if (wrap) return;
        wrap = document.createElement('div');
        wrap.id = 'atmos-maker';
        wrap.className = 'atmos-maker';
        wrap.hidden = true;
        wrap.innerHTML = `
            <div class="atm-card" role="dialog" aria-label="Мейкер сцены">
                <div class="atm-head">
                    <div class="atm-title">✦ Мейкер сцены <span class="atm-subtitle" data-atm-subtitle></span></div>
                    <div class="atm-head-tools">
                        <button type="button" class="atm-x atm-collapse" data-m-act="collapse" title="Свернуть, чтобы посмотреть сцену">👁 Свернуть</button>
                        <button type="button" class="atm-x" data-m-act="cancel" title="Закрыть">✕</button>
                    </div>
                </div>
                <div class="atm-tabs" role="tablist" aria-label="Разделы мейкера">
                    <button type="button" class="atm-tab on" role="tab" aria-selected="true" data-atm-tab="scene">Сцена</button>
                    <button type="button" class="atm-tab" role="tab" aria-selected="false" data-atm-tab="fx">Эффекты</button>
                    <button type="button" class="atm-tab" role="tab" aria-selected="false" data-atm-tab="sound">Звук</button>
                    <button type="button" class="atm-tab" role="tab" aria-selected="false" data-atm-tab="my">Свои</button>
                </div>
                <div class="atm-body">
                    <div class="atm-pane" data-atm-pane="scene">
                        <div class="atm-pane-bar">
                            <span class="atm-pane-note">Основа сцены: небо, свет, рамка и грейд</span>
                            <button type="button" class="atm-reset-btn" data-atm-reset="scene" title="Сбросить настройки вкладки «Сцена»; эффекты не тронутся">↺ Сбросить сцену</button>
                        </div>
                        <section class="atm-sec">
                            <div class="atm-sec-title">Название</div>
                            <div class="atm-row">
                                <div class="atm-field atm-ico">
                                    <span>Иконка</span>
                                    <button type="button" class="atm-ico-btn" data-atm-ico-toggle aria-haspopup="true" aria-expanded="false" title="Выбрать иконку из списка">
                                        <span class="atm-ico-view" data-atm-ico-view>✨</span><span class="atm-caret">▾</span>
                                    </button>
                                    <div class="atm-ico-pop" data-atm-ico-pop hidden>
                                        <div class="atm-ico-grid" data-atm-ico-grid></div>
                                        <label class="atm-ico-custom"><span>или свой символ</span>
                                            <input type="text" data-atm-ico-custom maxlength="8" autocomplete="off" placeholder="любой эмодзи">
                                        </label>
                                    </div>
                                </div>
                                <label class="atm-field atm-grow"><span>Название</span><input type="text" data-m="name" maxlength="60" placeholder="Моя сцена" autocomplete="off"></label>
                            </div>
                            <label class="atm-field"><span>Слова для Scene Panel и реакции на текст (через запятую)</span><input type="text" data-m="keywords" placeholder="таверна, камин, tavern" autocomplete="off"></label>
                        </section>

                        <section class="atm-sec">
                            <div class="atm-sec-title">Небо <span class="atm-hint">нажми на карточку — она станет фоном</span></div>
                            <div class="atm-tile-grid atm-sky-grid" data-atm-sky></div>
                        </section>

                        <div class="atm-cols">
                            <section class="atm-sec">
                                <div class="atm-sec-title">Доп. слой <span class="atm-hint">свет поверх неба</span></div>
                                <div class="atm-sec-note">Статичная подсветка неба: луна, свечение горизонта или тёплый ореол. Это не частицы — анимации и эффекты живут во вкладке «Эффекты».</div>
                                <div class="atm-tile-grid atm-extra-grid" data-atm-extra></div>
                                <label class="atm-field"><span>Сила доп. слоя</span><div class="atm-rng"><input type="range" data-m="skyExtra.opacity" min="0" max="1" step="0.01"><b data-out-for="skyExtra.opacity"></b></div></label>
                            </section>
                            <section class="atm-sec">
                                <div class="atm-sec-title">Грейд</div>
                                <label class="atm-field"><span>Затемнение (множитель)</span><div class="atm-rng"><input type="range" data-m="grade.shade" min="0" max="2" step="0.05"><b data-out-for="grade.shade"></b></div></label>
                                <label class="atm-field"><span>Цветовой налёт</span><div class="atm-rng atm-rng-color"><input type="color" data-m="grade.tint"><input type="range" data-m="grade.tintOp" min="0" max="1" step="0.01"><b data-out-for="grade.tintOp"></b></div></label>
                            </section>
                        </div>

                        <section class="atm-sec">
                            <div class="atm-sec-title">Оверлей-рамка <span class="atm-hint">вторая картинка подберётся под телефон сама</span></div>
                            <div class="atm-ov-grid" data-atm-overlays></div>
                            <div class="atm-grid2">
                                <label class="atm-field"><span>Сила оверлея</span><div class="atm-rng"><input type="range" data-m="overlay.opacity" min="0" max="1" step="0.01"><b data-out-for="overlay.opacity"></b></div></label>
                                <label class="atm-field"><span>Режим оверлея</span>
                                    <select data-m="overlay.blend">
                                        <option value="screen">свечение (screen)</option>
                                        <option value="normal">обычный (normal)</option>
                                    </select>
                                </label>
                            </div>
                        </section>
                    </div>

                    <div class="atm-pane" data-atm-pane="fx" hidden>
                        <div class="atm-pane-bar">
                            <span class="atm-pane-note">Эффекты: нажимай на плитки, счётчик − N + меняет количество</span>
                            <button type="button" class="atm-reset-btn" data-atm-reset="fx" title="Убрать все эффекты из сцены; настройки вкладки «Сцена» не изменятся">↺ Сбросить эффекты</button>
                        </div>
                        <div class="atm-fx-layout">
                            <aside class="atm-side">
                                <div class="atm-colhead">В сцене <span class="atm-count" data-atm-count></span></div>
                                <div class="atm-layers" data-atm-layers></div>
                            </aside>
                            <section class="atm-libwrap">
                                <div class="atm-colhead">Библиотека эффектов <span class="atm-hint">клик по плитке — добавить</span></div>
                                <div class="atm-lib" data-atm-lib></div>
                            </section>
                        </div>
                    </div>

                    <div class="atm-pane" data-atm-pane="sound" hidden>
                        <div class="atm-pane-bar">
                            <span class="atm-pane-note">Звук сцены: нажми на плитку — он зазвучит в предпросмотре</span>
                            <button type="button" class="atm-reset-btn" data-atm-reset="sound" title="Убрать все звуки из сцены; настройки сцены и эффекты не изменятся">↺ Сбросить звуки</button>
                        </div>
                        <div class="atm-fx-layout">
                            <aside class="atm-side">
                                <div class="atm-colhead">В сцене <span class="atm-count" data-atm-snd-count></span></div>
                                <div class="atm-snd-list" data-atm-snd-active></div>
                            </aside>
                            <section class="atm-libwrap">
                                <div class="atm-colhead">Библиотека звуков <span class="atm-hint">клик по плитке — включить или убрать</span></div>
                                <div class="atm-lib" data-atm-snd-lib></div>
                            </section>
                        </div>
                    </div>

                    <div class="atm-pane" data-atm-pane="my" hidden>
                        <section class="atm-sec">
                            <div class="atm-sec-title">Мои сцены</div>
                            <div class="atm-custom-list" data-atm-custom></div>
                        </section>
                    </div>
                </div>
                <div class="atm-foot">
                    <span class="atm-status" data-atm-status>Живой предпросмотр — сцена на фоне меняется сразу</span>
                    <div class="atm-foot-btns">
                        <button type="button" class="atm-btn" data-m-act="cancel">Отмена</button>
                        <button type="button" class="atm-btn atm-btn-gold" data-m-act="save">Сохранить</button>
                    </div>
                </div>
                <div class="atm-sign">
                    <div class="atm-credit">by ✦ Selena's Tavern ✦</div>
                    <div class="atm-version" data-atm-version></div>
                </div>
            </div>
        `;
        document.body.appendChild(wrap);
        card = wrap.querySelector('.atm-card');

        buildSceneTiles();
        const blendSel = card.querySelector('[data-m="overlay.blend"]');
        if (blendSel) blendSel.innerHTML = OVERLAY_BLENDS.map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join('');
        const verEl = card.querySelector('[data-atm-version]');
        if (verEl) verEl.textContent = 'v' + (api.version || '');
        card.querySelector('[data-atm-ico-grid]').innerHTML = ICON_GROUPS.map(
            (g) =>
                `<div class="atm-ico-cat">${esc(g.label)}</div><div class="atm-ico-row">` +
                g.icons.map((ic) => `<button type="button" class="atm-emoji" data-atm-emoji="${esc(ic)}" title="${esc(ic)}">${esc(ic)}</button>`).join('') +
                `</div>`,
        ).join('');

        card.addEventListener('input', onInput);
        card.addEventListener('change', onChange);
        card.addEventListener('click', onClick);
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onDocDown);
        card.querySelector('.atm-head')?.addEventListener('pointerdown', onHeadPointerDown);
        window.addEventListener('resize', onWinResize);
    }

    function styleEsc(css) {
        return String(css || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    }

    function buildSceneTiles() {
        const skyHost = card.querySelector('[data-atm-sky]');
        if (skyHost) {
            skyHost.innerHTML = SKY_BASES.map(([id, label]) =>
                `<button type="button" class="atm-tile atm-sky-tile" data-atm-sky="${esc(id)}" title="${esc(label)}">` +
                `<span class="atm-sky-swatch" style="background:${styleEsc(skyCss(id))}"></span>` +
                `<span class="atm-tile-label">${esc(label)}</span></button>`).join('');
        }
        const exHost = card.querySelector('[data-atm-extra]');
        if (exHost) {
            const extraIcons = { '': '∅', moon: '🌙', 'abyss-glow': '🌅', candlelight: '🕯' };
            exHost.innerHTML = SKY_EXTRAS.map(([id, label]) =>
                `<button type="button" class="atm-tile atm-extra-tile" data-atm-extra="${esc(id)}" title="${esc(label)}">` +
                `<span class="atm-tile-ico">${extraIcons[id] || '✦'}</span><span class="atm-tile-label">${esc(label)}</span></button>`).join('');
        }
        const ovHost = card.querySelector('[data-atm-overlays]');
        if (ovHost) {
            ovHost.innerHTML = SKY_OVERLAYS.map(([id, label]) => {
                if (!id) return `<button type="button" class="atm-ov-tile" data-atm-ov="" title="Без рамки"><span class="atm-ov-thumb atm-ov-none">∅</span><span class="atm-tile-label">нет</span></button>`;
                return `<button type="button" class="atm-ov-tile" data-atm-ov="${esc(id)}" title="${esc(label)}"><span class="atm-ov-thumb" style="background:${styleEsc(skyCss(id))}"></span><span class="atm-tile-label">${esc(label)}</span></button>`;
            }).join('');
        }
    }

    function refreshSceneTiles() {
        if (!draft || !card) return;
        const sky = draft.sky || '';
        card.querySelectorAll('[data-atm-sky]').forEach((b) => b.classList.toggle('on', b.dataset.atmSky === sky));
        const ex = draft.skyExtra?.id || '';
        card.querySelectorAll('[data-atm-extra]').forEach((b) => b.classList.toggle('on', (b.dataset.atmExtra || '') === ex));
        const ov = draft.overlay?.id || '';
        card.querySelectorAll('[data-atm-ov]').forEach((b) => b.classList.toggle('on', (b.dataset.atmOv || '') === ov));
    }

    function groupList() {
        const byGroup = new Map(GROUP_ORDER.map((g) => [g, []]));
        for (const [id, meta] of Object.entries(EFFECT_META)) {
            const g = byGroup.has(meta.group) ? meta.group : 'particles';
            byGroup.get(g).push([id, meta]);
        }
        return byGroup;
    }

    function renderLibrary() {
        const host = card?.querySelector('[data-atm-lib]');
        if (!host || !draft) return;
        const counts = new Map();
        for (const l of draft.layers) counts.set(l.effect, (counts.get(l.effect) || 0) + 1);
        const byGroup = groupList();
        const maxed = draft.layers.length >= MAX_LAYERS;
        host.innerHTML = GROUP_ORDER.map((g) => {
            const list = byGroup.get(g);
            if (!list.length) return '';
            const hasActive = list.some(([id]) => counts.has(id));
            const open = openGroups.has(g) || hasActive;
            const tiles = list.map(([id, meta]) => {
                const cnt = counts.get(id) || 0;
                const ctl = cnt
                    ? `<div class="atm-fx-count"><button type="button" class="atm-fx-step" data-atm-fx-minus="${esc(id)}" title="Убрать один" aria-label="Убрать один">−</button><span class="atm-fx-n">${cnt}</span><button type="button" class="atm-fx-step" data-atm-fx-plus="${esc(id)}" title="Добавить ещё один" aria-label="Добавить ещё один"${maxed ? ' disabled' : ''}>+</button></div>`
                    : '';
                return `<div class="atm-tile atm-fx-tile${cnt ? ' on has-count' : ''}" data-atm-fx-tile="${esc(id)}">` +
                    `<button type="button" class="atm-fx-hit" data-atm-fx="${esc(id)}" title="${esc(meta.label)}${cnt ? ` · в сцене: ${cnt}` : ''}"${maxed ? ' disabled' : ''}>` +
                    `<span class="atm-tile-ico">${esc(meta.icon || '✦')}</span>` +
                    `<span class="atm-tile-label">${esc(meta.label)}</span>` +
                    `</button>` +
                    ctl +
                    `</div>`;
            }).join('');
            return `<details class="atm-group" data-atm-group="${esc(g)}"${open ? ' open' : ''}>` +
                `<summary class="atm-group-head"><span class="atm-group-name"><span class="atm-group-ico">${GROUP_ICON[g] || '✦'}</span>${esc(GROUP_LABEL[g])}</span>` +
                `<span class="atm-group-count">${list.length}</span></summary>` +
                `<div class="atm-tile-grid atm-fx-grid">${tiles}</div></details>`;
        }).join('');
        host.querySelectorAll('details.atm-group').forEach((d) => {
            d.addEventListener('toggle', () => {
                const g = d.dataset.atmGroup;
                if (!g) return;
                if (d.open) openGroups.add(g);
                else openGroups.delete(g);
            });
        });
    }

    function renderCustom() {
        const host = card?.querySelector('[data-atm-custom]');
        if (!host) return;
        let list = [];
        try {
            list = typeof api.customScenes === 'function' ? api.customScenes() : [];
        } catch {
            list = [];
        }
        if (!Array.isArray(list) || !list.length) {
            host.innerHTML = `<div class="atm-empty">Своих сцен пока нет. Собери сцену и нажми «Сохранить» — она появится здесь.</div>`;
            return;
        }
        host.innerHTML = list.map((sc) => {
            const id = sc?.id || '';
            return `<div class="atm-custom-item" data-atm-custom-id="${esc(id)}">` +
                `<span class="atm-custom-ico">${esc(sc?.icon || '✨')}</span>` +
                `<span class="atm-custom-name">${esc(sc?.name || 'Без названия')}</span>` +
                `<span class="atm-custom-tools">` +
                `<button type="button" class="atm-mini" data-atm-custom-edit="${esc(id)}" title="Редактировать">✎</button>` +
                `<button type="button" class="atm-mini" data-atm-custom-from="${esc(id)}" title="Взять за основу">⧉</button>` +
                `</span></div>`;
        }).join('');
    }

    function renderSounds() {
        const activeHost = card?.querySelector('[data-atm-snd-active]');
        const libHost = card?.querySelector('[data-atm-snd-lib]');
        if (!activeHost || !libHost || !draft) return;
        draft.sounds = sanitizeSounds(draft.sounds);
        const list = draft.sounds;
        const cnt = card.querySelector('[data-atm-snd-count]');
        if (cnt) cnt.textContent = `${list.length} / ${MAX_SOUNDS}`;

        activeHost.innerHTML = list.length
            ? list.map((s) => {
                  const meta = SOUND_BY_ID.get(s.id) || { name: s.id, icon: '♪' };
                  const pct = Math.round(s.volume * 100);
                  return `<div class="atm-snd-row" data-atm-snd-row="${esc(s.id)}">` +
                      `<span class="atm-snd-ico">${esc(meta.icon)}</span>` +
                      `<div class="atm-snd-main">` +
                      `<div class="atm-snd-top"><span class="atm-snd-name">${esc(meta.name)}</span><b class="atm-snd-val" data-atm-snd-out="${esc(s.id)}">${pct}%</b></div>` +
                      `<input type="range" min="0" max="100" step="1" value="${pct}" data-atm-snd-vol="${esc(s.id)}" aria-label="Громкость: ${esc(meta.name)}">` +
                      `</div>` +
                      `<button type="button" class="atm-mini" data-atm-snd-del="${esc(s.id)}" title="Убрать звук">✕</button>` +
                      `</div>`;
              }).join('')
            : `<div class="atm-empty">Пока тихо. Добавь звук из библиотеки справа — он сразу зазвучит в предпросмотре, если звук не выключен в микшере.</div>`;

        const active = new Set(list.map((s) => s.id));
        const full = list.length >= MAX_SOUNDS;
        libHost.innerHTML = SOUND_GROUPS.map(([g, label]) => {
            const items = SOUNDS.filter((s) => s.group === g);
            if (!items.length) return '';
            const open = openSoundGroups.has(g) || items.some((s) => active.has(s.id));
            const tiles = items.map((s) => {
                const on = active.has(s.id);
                return `<button type="button" class="atm-tile atm-snd-tile${on ? ' on' : ''}" data-atm-snd="${esc(s.id)}" title="${esc(s.desc || s.name)}" aria-pressed="${on ? 'true' : 'false'}"${!on && full ? ' disabled' : ''}>` +
                    `<span class="atm-tile-ico">${esc(s.icon)}</span>` +
                    `<span class="atm-tile-label">${esc(s.name)}</span>` +
                    `</button>`;
            }).join('');
            return `<details class="atm-group" data-atm-snd-group="${esc(g)}"${open ? ' open' : ''}>` +
                `<summary class="atm-group-head"><span class="atm-group-name">${esc(label)}</span>` +
                `<span class="atm-group-count">${items.length}</span></summary>` +
                `<div class="atm-tile-grid atm-fx-grid atm-snd-grid">${tiles}</div></details>`;
        }).join('');
        libHost.querySelectorAll('details.atm-group').forEach((d) => {
            d.addEventListener('toggle', () => {
                const g = d.dataset.atmSndGroup;
                if (!g) return;
                if (d.open) openSoundGroups.add(g);
                else openSoundGroups.delete(g);
            });
        });
    }

    function setTab(tab) {
        activeTab = tab === 'fx' || tab === 'my' || tab === 'sound' ? tab : 'scene';
        if (!card) return;
        card.querySelectorAll('[data-atm-tab]').forEach((b) => {
            const on = b.dataset.atmTab === activeTab;
            b.classList.toggle('on', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        card.querySelectorAll('[data-atm-pane]').forEach((p) => {
            p.hidden = p.dataset.atmPane !== activeTab;
        });
        const body = card.querySelector('.atm-body');
        if (body) body.scrollTop = 0;
        if (activeTab === 'fx') renderLibrary();
        if (activeTab === 'sound') renderSounds();
        if (activeTab === 'my') renderCustom();
        requestAnimationFrame(() => { if (opened) applyMakerPos(); });
    }

    function onWinResize() {
        if (opened) applyMakerPos();
    }

    function applyMakerPos() {
        if (!card) return;
        if (window.innerWidth <= 760 || !makerPos) {
            if (card.style.position === 'fixed') {
                card.style.position = '';
                card.style.left = '';
                card.style.top = '';
                card.style.right = '';
                card.style.bottom = '';
                card.style.margin = '';
            }
            return;
        }
        const r = card.getBoundingClientRect();
        const w = r.width || 840;
        const h = r.height || 500;
        const maxX = Math.max(8, window.innerWidth - w - 8);
        const maxY = Math.max(8, window.innerHeight - h - 8);
        makerPos.x = Math.min(Math.max(8, makerPos.x), maxX);
        makerPos.y = Math.min(Math.max(8, makerPos.y), maxY);
        card.style.position = 'fixed';
        card.style.left = makerPos.x + 'px';
        card.style.top = makerPos.y + 'px';
        card.style.right = 'auto';
        card.style.bottom = 'auto';
        card.style.margin = '0';
    }

    function onHeadPointerDown(e) {
        if (!opened || !card) return;
        if (e.button !== undefined && e.button !== 0) return;
        if (window.innerWidth <= 760) return;
        if (!e.target.closest?.('.atm-head')) return;
        /* кнопки в шапке (свернуть/закрыть) не должны запускать перетаскивание */
        if (e.target.closest?.('button, input, select, textarea, a')) return;
        const r = card.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const startL = r.left;
        const startT = r.top;
        makerPos = { x: r.left, y: r.top };
        applyMakerPos();
        card.classList.add('dragging');
        const onMove = (ev) => {
            makerPos.x = startL + (ev.clientX - startX);
            makerPos.y = startT + (ev.clientY - startY);
            applyMakerPos();
        };
        const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            card.classList.remove('dragging');
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        e.preventDefault();
    }

    function setStatus(text) {
        const st = card?.querySelector('[data-atm-status]');
        if (st) st.textContent = text;
    }

    function resetSceneTab() {
        if (!draft) return;
        const id = draft.id;
        const layers = draft.layers;
        const sounds = draft.sounds;
        const fresh = blankDraft();
        delete fresh.layers;
        delete fresh.sounds;
        Object.assign(draft, fresh, { id, layers, sounds });
        refreshBackgroundFields();
        schedulePreview();
        setStatus('Настройки вкладки «Сцена» сброшены — эффекты и звук не тронуты');
    }

    function resetFxTab() {
        if (!draft) return;
        draft.layers = [];
        renderLayers();
        schedulePreview();
        setStatus('Все эффекты убраны — сцена и звук не тронуты');
    }

    function resetSoundsTab() {
        if (!draft) return;
        draft.sounds = [];
        renderSounds();
        schedulePreview();
        setStatus('Все звуки убраны — сцена и эффекты не тронуты');
    }

    function closeIconPop() {
        const pop = card?.querySelector('[data-atm-ico-pop]');
        if (!pop || pop.hidden) return;
        pop.hidden = true;
        card.querySelector('[data-atm-ico-toggle]')?.setAttribute('aria-expanded', 'false');
    }

    function onDocDown(e) {
        if (!opened) return;
        if (!e.target.closest?.('.atm-ico')) closeIconPop();
    }

    function setIconView(icon) {
        const view = card?.querySelector('[data-atm-ico-view]');
        if (view) view.textContent = icon || '✨';
    }

    function setCollapsed(collapsed) {
        if (!card) return;
        const on = !!collapsed;
        card.classList.toggle('collapsed', on);
        wrap?.classList.toggle('collapsed', on);
        if (on) closeIconPop();
        const btn = card.querySelector('[data-m-act="collapse"]');
        if (btn) {
            btn.textContent = collapsed ? '⤢ Развернуть' : '👁 Свернуть';
            btn.title = collapsed ? 'Развернуть окно мейкера' : 'Свернуть, чтобы посмотреть сцену';
        }
        requestAnimationFrame(() => { if (opened) applyMakerPos(); });
    }

    function onKey(e) {
        if (!opened) return;
        if (e.key === 'Escape') {
            const pop = card?.querySelector('[data-atm-ico-pop]');
            if (pop && !pop.hidden) {
                closeIconPop();
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            cancel();
        }
    }

    function setPath(obj, path, value) {
        const keys = path.split('.');
        let cur = obj;
        for (let i = 0; i < keys.length - 1; i++) {
            if (!isObj(cur[keys[i]])) cur[keys[i]] = {};
            cur = cur[keys[i]];
        }
        cur[keys[keys.length - 1]] = value;
    }

    function getPath(obj, path) {
        return path.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
    }

    function readField(el) {
        if (el.type === 'checkbox') return el.checked;
        if (el.type === 'range' || el.type === 'number') return Number(el.value);
        return el.value;
    }

    function refreshBackgroundFields() {
        if (!draft) return;
        card.querySelectorAll('[data-m]').forEach((el) => {
            const path = el.dataset.m;
            const v = getPath(draft, path);
            if (el.type === 'checkbox') el.checked = !!v;
            else el.value = v == null ? '' : String(v);
            const out = card.querySelector(`[data-out-for="${path}"]`);
            if (out) {
                const step = Number(el.step) || 0.01;
                out.textContent = el.type === 'range' ? (path.endsWith('shade') || path.endsWith('opacity') || path.endsWith('tintOp') ? Math.round(Number(v) * 100) + '%' : fmtNum(v, step)) : '';
                if (path.endsWith('shade')) out.textContent = '×' + Number(v).toFixed(2);
            }
        });
        setIconView(draft.icon);
        const custom = card.querySelector('[data-atm-ico-custom]');
        if (custom) custom.value = draft.icon || '';
        const sub = card.querySelector('[data-atm-subtitle]');
        if (sub) sub.textContent = draft.name ? '· ' + draft.name : '';
        refreshSceneTiles();
    }

    function colorHexFor(layer, p) {
        const raw = layer.params?.[p.key];
        let first = Array.isArray(raw) ? raw[0] : raw;
        if (!first && layer.effect === 'leaves' && p.key === 'colors') {
            first = layer.params?.shape === 'petal' ? '255,196,216' : '226,128,44';
        }
        if (!first) first = Array.isArray(p.def) ? p.def[0] : p.def;
        return rgbToHex(first);
    }

    function paramControl(idx, layer, p) {
        const id = `l${idx}-${p.key}`;
        if (p.type === 'color') {
            return (
                `<label class="atm-p atm-p-color" for="${id}"><span>${esc(p.label)}</span>` +
                `<input type="color" id="${id}" data-layer="${idx}" data-param="${esc(p.key)}" data-kind="color"${p.array ? ' data-arr="1"' : ''} value="${colorHexFor(layer, p)}"></label>`
            );
        }
        if (p.type === 'range') {
            const raw = layer.params?.[p.key];
            const v = raw != null && Number.isFinite(Number(raw)) ? Number(raw) : Number(p.def);
            return (
                `<label class="atm-p atm-p-range" for="${id}"><span>${esc(p.label)}</span><b data-out>${fmtNum(v, p.step)}</b>` +
                `<input type="range" id="${id}" data-layer="${idx}" data-param="${esc(p.key)}" data-kind="range" data-step="${p.step}" min="${p.min}" max="${p.max}" step="${p.step}" value="${v}"></label>`
            );
        }
        if (p.type === 'select') {
            const v = layer.params?.[p.key] ?? p.def;
            return (
                `<label class="atm-p atm-p-select" for="${id}"><span>${esc(p.label)}</span>` +
                `<select id="${id}" data-layer="${idx}" data-param="${esc(p.key)}" data-kind="select">` +
                (p.options || [])
                    .map((o) => `<option value="${esc(o.value)}"${o.value === v ? ' selected' : ''}>${esc(o.label)}</option>`)
                    .join('') +
                `</select></label>`
            );
        }
        if (p.type === 'bool') {
            const v = layer.params?.[p.key] ?? p.def;
            return (
                `<label class="atm-p atm-p-bool" for="${id}"><input type="checkbox" id="${id}" data-layer="${idx}" data-param="${esc(p.key)}" data-kind="bool"${v ? ' checked' : ''}>` +
                `<span>${esc(p.label)}</span></label>`
            );
        }
        return '';
    }

    function renderLayers() {
        const host = card.querySelector('[data-atm-layers]');
        const count = card.querySelector('[data-atm-count]');
        if (count) count.textContent = `${draft.layers.length} / ${MAX_LAYERS}`;
        if (!host) return;
        if (!draft.layers.length) {
            host.innerHTML = `<div class="atm-empty">Пока пусто. Открой вкладку <b>«Эффекты»</b> и выбери плитки справа — они появятся здесь.</div>`;
        } else {
            host.innerHTML = draft.layers
                .map((layer, i) => {
                    const meta = EFFECT_META[layer.effect] || { label: layer.effect, icon: '✦', params: [] };
                    const params = (meta.params || []).map((p) => paramControl(i, layer, p)).join('');
                    return `
                    <div class="atm-layer" data-idx="${i}">
                        <div class="atm-layer-head">
                            <span class="atm-layer-ico">${esc(meta.icon || '✦')}</span>
                            <span class="atm-layer-name">${esc(meta.label || layer.effect)}</span>
                            <span class="atm-layer-tools">
                                <button type="button" class="atm-mini" data-m-act="up" title="Выше">↑</button>
                                <button type="button" class="atm-mini" data-m-act="down" title="Ниже">↓</button>
                                <button type="button" class="atm-mini atm-mini-del" data-m-act="del" title="Убрать слой">✕</button>
                            </span>
                        </div>
                        <div class="atm-layer-body">
                            <label class="atm-p atm-p-range atm-p-int"><span>Интенсивность</span><b data-out>${Number(layer.intensity).toFixed(2)}</b>
                                <input type="range" data-layer="${i}" data-param="__intensity" min="0" max="2" step="0.05" value="${Number(layer.intensity)}">
                            </label>
                            ${params}
                        </div>
                    </div>`;
                })
                .join('');
        }
        renderLibrary();
    }

    function onInput(e) {
        if (!opened || !draft) return;
        const tel = e.target;

        /* свой символ иконки */
        if (tel.matches?.('[data-atm-ico-custom]')) {
            const v = String(tel.value || '').trim().slice(0, 8);
            draft.icon = v || '✨';
            setIconView(draft.icon);
            return;
        }

        /* громкость звука в списке «В сцене» */
        const sndVol = tel.closest?.('[data-atm-snd-vol]');
        if (sndVol) {
            const id = sndVol.dataset.atmSndVol;
            const s = (draft.sounds || []).find((x) => x.id === id);
            if (!s) return;
            s.volume = clamp(Number(sndVol.value) / 100, 0, 1);
            const out = card.querySelector(`[data-atm-snd-out="${id}"]`);
            if (out) out.textContent = Math.round(s.volume * 100) + '%';
            schedulePreview();
            return;
        }

        /* поля фона и названия */
        const m = tel.closest?.('[data-m]');
        if (m && card.contains(m)) {
            const path = m.dataset.m;
            setPath(draft, path, readField(m));
            if (path === 'name') {
                const sub = card.querySelector('[data-atm-subtitle]');
                if (sub) sub.textContent = String(draft.name || '').trim() ? '· ' + String(draft.name).trim() : '';
            }
            const out = card.querySelector(`[data-out-for="${path}"]`);
            if (out) {
                const v = Number(draft.grade?.shade);
                if (path === 'grade.shade') out.textContent = '×' + v.toFixed(2);
                else if (path === 'grade.tintOp' || path === 'overlay.opacity' || path === 'skyExtra.opacity') {
                    const n = path === 'grade.tintOp' ? draft.grade.tintOp : path === 'overlay.opacity' ? draft.overlay.opacity : draft.skyExtra.opacity;
                    out.textContent = Math.round(Number(n) * 100) + '%';
                }
            }
            if (path.startsWith('sky') || path.startsWith('overlay') || path.startsWith('grade')) schedulePreview();
            return;
        }

        /* поля слоя */
        const l = tel.closest?.('[data-layer]');
        if (!l || !card.contains(l)) return;
        const idx = Number(l.dataset.layer);
        const layer = draft.layers[idx];
        if (!layer) return;
        const param = l.dataset.param;
        if (param === '__intensity') {
            layer.intensity = Number(l.value);
            const out = l.closest('.atm-p')?.querySelector('[data-out]');
            if (out) out.textContent = layer.intensity.toFixed(2);
            schedulePreview();
            return;
        }
        if (param === '__effect') return;
        if (l.dataset.kind === 'range') {
            const step = Number(l.dataset.step) || 0.01;
            layer.params[param] = step >= 1 ? Math.round(Number(l.value)) : Number(l.value);
            const out = l.closest('.atm-p')?.querySelector('[data-out]');
            if (out) out.textContent = fmtNum(Number(l.value), step);
        } else if (l.dataset.kind === 'color') {
            const rgb = hexToRgb(l.value);
            if (l.dataset.arr) layer.params[param] = [rgb];
            else layer.params[param] = rgb;
        } else if (l.dataset.kind === 'bool') {
            layer.params[param] = l.checked;
        } else if (l.dataset.kind === 'select') {
            layer.params[param] = l.value;
        }
        schedulePreview();
    }

    function onChange(e) {
        if (!opened || !draft) return;
        const tel = e.target;

        const add = tel.closest?.('[data-atm-add]');
        if (add) {
            const id = add.value;
            if (id && EFFECT_META[id] && draft.layers.length < MAX_LAYERS) {
                draft.layers.push(makeLayer(id));
                renderLayers();
                schedulePreview();
            }
            add.value = '';
            return;
        }

        const l = tel.closest?.('[data-layer]');
        if (!l || !card.contains(l)) {
            /* select'ы фона обрабатываются в input, но на всякий случай */
            const m = tel.closest?.('[data-m]');
            if (m && tel.tagName === 'SELECT') onInput({ target: m });
            return;
        }
        const idx = Number(l.dataset.layer);
        const layer = draft.layers[idx];
        if (!layer) return;
        const param = l.dataset.param;
        if (param === '__effect') {
            const next = l.value;
            if (EFFECT_META[next]) {
                draft.layers[idx] = { effect: next, params: defaultParams(next), intensity: layer.intensity };
                renderLayers();
                schedulePreview();
            }
            return;
        }
        if (param === '__intensity') return;
        if (l.dataset.kind === 'select' || l.dataset.kind === 'bool' || l.dataset.kind === 'color') {
            onInput({ target: l });
            /* у листьев цвет по умолчанию зависит от формы — обновим карточку */
            if (layer.effect === 'leaves' && param === 'shape') renderLayers();
        }
    }

    function onClick(e) {
        if (!opened || !draft) return;

        const resetBtn = e.target.closest?.('[data-atm-reset]');
        if (resetBtn) {
            if (resetBtn.dataset.atmReset === 'sound') resetSoundsTab();
            else if (resetBtn.dataset.atmReset === 'fx') resetFxTab();
            else resetSceneTab();
            return;
        }

        const tabBtn = e.target.closest?.('[data-atm-tab]');
        if (tabBtn) {
            setTab(tabBtn.dataset.atmTab);
            return;
        }
        const skyBtn = e.target.closest?.('[data-atm-sky]');
        if (skyBtn) {
            draft.sky = skyBtn.dataset.atmSky;
            refreshSceneTiles();
            schedulePreview();
            return;
        }
        const exBtn = e.target.closest?.('[data-atm-extra]');
        if (exBtn) {
            draft.skyExtra.id = exBtn.dataset.atmExtra || '';
            refreshSceneTiles();
            schedulePreview();
            return;
        }
        const ovBtn = e.target.closest?.('[data-atm-ov]');
        if (ovBtn) {
            draft.overlay.id = ovBtn.dataset.atmOv || '';
            refreshSceneTiles();
            schedulePreview();
            return;
        }
        const sndDel = e.target.closest?.('[data-atm-snd-del]');
        if (sndDel) {
            const id = sndDel.dataset.atmSndDel;
            draft.sounds = (draft.sounds || []).filter((s) => s.id !== id);
            renderSounds();
            schedulePreview();
            setStatus('Звук убран из сцены');
            return;
        }
        const sndBtn = e.target.closest?.('[data-atm-snd]');
        if (sndBtn) {
            const id = sndBtn.dataset.atmSnd;
            const meta = SOUND_BY_ID.get(id);
            if (!meta) return;
            draft.sounds = sanitizeSounds(draft.sounds);
            const has = draft.sounds.some((s) => s.id === id);
            if (has) {
                draft.sounds = draft.sounds.filter((s) => s.id !== id);
                setStatus(`Звук «${meta.name}» убран`);
            } else if (draft.sounds.length >= MAX_SOUNDS) {
                setStatus(`Не больше ${MAX_SOUNDS} звуков в одной сцене`);
                return;
            } else {
                draft.sounds.push({ id, volume: meta.volume ?? 0.5 });
                setStatus(`Звук «${meta.name}» добавлен — слышно в предпросмотре`);
            }
            renderSounds();
            schedulePreview();
            return;
        }
        const minusBtn = e.target.closest?.('[data-atm-fx-minus]');
        if (minusBtn) {
            const id = minusBtn.dataset.atmFxMinus;
            for (let i = draft.layers.length - 1; i >= 0; i--) {
                if (draft.layers[i].effect === id) {
                    draft.layers.splice(i, 1);
                    break;
                }
            }
            renderLayers();
            schedulePreview();
            return;
        }
        const plusBtn = e.target.closest?.('[data-atm-fx-plus]');
        if (plusBtn) {
            const id = plusBtn.dataset.atmFxPlus;
            if (id && EFFECT_META[id] && draft.layers.length < MAX_LAYERS) {
                draft.layers.push(makeLayer(id));
                renderLayers();
                schedulePreview();
            }
            return;
        }
        const fxBtn = e.target.closest?.('[data-atm-fx]');
        if (fxBtn) {
            const id = fxBtn.dataset.atmFx;
            if (id && EFFECT_META[id] && draft.layers.length < MAX_LAYERS) {
                draft.layers.push(makeLayer(id));
                renderLayers();
                schedulePreview();
            }
            return;
        }
        const cEdit = e.target.closest?.('[data-atm-custom-edit]');
        if (cEdit) {
            open({ edit: cEdit.dataset.atmCustomEdit });
            return;
        }
        const cFrom = e.target.closest?.('[data-atm-custom-from]');
        if (cFrom) {
            open({ from: cFrom.dataset.atmCustomFrom });
            return;
        }

        const ioToggle = e.target.closest?.('[data-atm-ico-toggle]');
        if (ioToggle) {
            const pop = card.querySelector('[data-atm-ico-pop]');
            const show = pop.hidden;
            pop.hidden = !show;
            ioToggle.setAttribute('aria-expanded', show ? 'true' : 'false');
            if (show) {
                const ci = card.querySelector('[data-atm-ico-custom]');
                if (ci) ci.value = draft.icon || '';
            }
            return;
        }
        const emoji = e.target.closest?.('[data-atm-emoji]');
        if (emoji) {
            draft.icon = emoji.dataset.atmEmoji || '✨';
            setIconView(draft.icon);
            const ci = card.querySelector('[data-atm-ico-custom]');
            if (ci) ci.value = draft.icon;
            closeIconPop();
            return;
        }
        if (!e.target.closest?.('.atm-ico')) closeIconPop();

        const btn = e.target.closest?.('[data-m-act]');
        if (!btn) return;
        const act = btn.dataset.mAct;
        if (act === 'cancel') return cancel();
        if (act === 'save') return save();
        if (act === 'collapse') return setCollapsed(!card.classList.contains('collapsed'));
        if (!['up', 'down', 'del'].includes(act)) return;

        const host = btn.closest('[data-idx]');
        if (!host) return;
        const idx = Number(host.dataset.idx);
        if (!Number.isFinite(idx) || !draft.layers[idx]) return;
        if (act === 'del') {
            draft.layers.splice(idx, 1);
        } else if (act === 'up' && idx > 0) {
            [draft.layers[idx - 1], draft.layers[idx]] = [draft.layers[idx], draft.layers[idx - 1]];
        } else if (act === 'down' && idx < draft.layers.length - 1) {
            [draft.layers[idx + 1], draft.layers[idx]] = [draft.layers[idx], draft.layers[idx + 1]];
        }
        renderLayers();
        schedulePreview();
    }

    /* ---------- предпросмотр ---------- */

    function schedulePreview() {
        if (previewTimer) return;
        previewTimer = setTimeout(() => {
            previewTimer = 0;
            if (!opened || !draft) return;
            try {
                api.preview(draftToScene(draft, draft.id || 'custom_preview'));
            } catch (err) {
                console.warn('[Magic Aura] предпросмотр сцены:', err);
            }
        }, 90);
    }

    function flushPreview() {
        if (!previewTimer) return;
        clearTimeout(previewTimer);
        previewTimer = 0;
        if (draft) {
            try {
                api.preview(draftToScene(draft, draft.id || 'custom_preview'));
            } catch {
                /* пусто */
            }
        }
    }

    /* ---------- открыть / закрыть ---------- */

    function open(opts = {}) {
        ensure();
        let d = null;
        let editing = false;

        const editScene = opts.edit ? SCENE_BY_ID.get(opts.edit) : null;
        if (editScene) {
            d = sceneToDraft(editScene);
            editing = !!editScene.custom;
            if (editing) d.id = editScene.id;
            else d.id = null;
        } else if (opts.from) {
            const base = SCENE_BY_ID.get(opts.from);
            if (base) {
                d = sceneToDraft(base);
                d.id = null;
                d.name = base.name + ' (копия)';
            }
        }
        draft = d || blankDraft();

        opened = true;
        wrap.hidden = false;
        closeIconPop();
        setCollapsed(false);
        refreshBackgroundFields();
        renderLayers();
        setTab(opts.tab === 'sound' ? 'sound' : 'scene');
        renderCustom();
        const status = card.querySelector('[data-atm-status]');
        if (status) status.textContent = 'Живой предпросмотр — сцена на фоне меняется сразу';
        const body = card.querySelector('.atm-body');
        if (body) body.scrollTop = 0;
        const nameInput = card.querySelector('[data-m="name"]');
        if (!draft.name) nameInput.focus();
        schedulePreview();
        card.dataset.editing = editing ? '1' : '0';
        requestAnimationFrame(() => { if (opened) applyMakerPos(); });
    }

    function hide() {
        opened = false;
        if (previewTimer) clearTimeout(previewTimer);
        previewTimer = 0;
        closeIconPop();
        if (wrap) wrap.hidden = true;
    }

    function cancel() {
        if (!opened) return;
        hide();
        try {
            api.cancel();
        } catch {
            /* пусто */
        }
    }

    function save() {
        if (!opened || !draft) return;
        flushPreview();
        const scene = draftToScene(draft, draft.id || undefined);
        let ok = false;
        try {
            ok = api.save(scene, { editing: !!draft.id });
        } catch (err) {
            console.warn('[Magic Aura] сохранение сцены:', err);
            ok = false;
        }
        if (ok) {
            const status = card.querySelector('[data-atm-status]');
            if (status) status.textContent = 'Сохранено';
            hide();
        } else {
            const status = card.querySelector('[data-atm-status]');
            if (status) status.textContent = 'Не получилось сохранить — попробуй ещё раз';
        }
    }

    function isOpen() {
        return opened;
    }

    return { open, cancel, hide, isOpen };
}
