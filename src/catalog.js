/*
 * Публичный каталог и описание слоёв Magic Aura.
 *
 * Соседние расширения (Scene Panel) не должны импортировать внутренности
 * движка — они читают то, что отдаёт window.MagicAura.getCatalog() /
 * describeScene(id) / getState().composition.
 */
import { SCENES, SCENE_BY_ID } from './scenes.js';
import { EFFECT_META } from './maker.js';
import { SOUNDS, SOUND_BY_ID } from './sound.js';
import { DAY_PHASES } from './daylight.js';

export const GROUP_LABELS = {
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

const SKY_LABELS = {
    night: 'Ночное небо',
    moon: 'Луна',
    storm: 'Грозовое небо',
    abyss: 'Морская бездна',
    'abyss-glow': 'Свечение бездны',
    snow: 'Снежное небо',
    dawn: 'Рассветное небо',
    warm: 'Тёплое небо',
    candle: 'Свечной свет',
    deep: 'Подводная глубина',
    neon: 'Неоновое небо',
    forest: 'Лесное небо',
    overcast: 'Пасмурное небо',
    desert: 'Дневная пустыня',
    'desert-night': 'Ночная пустыня',
    autumn: 'Осеннее небо',
    garden: 'Зелёный сад',
    sakura: 'Сакура',
    arcane: 'Магическое небо',
    sunny: 'Солнечное небо',
    birthday: 'Праздничный свет',
    aurora: 'Северное сияние',
    fireplace: 'Камин',
    romance: 'Романтика',
    passion: 'Интим',
    memory: 'Воспоминания',
    horror: 'Хоррор',
    candlelight: 'Свечи',
    china: 'Красные фонарики',
    space: 'Космос',
    cyber: 'Киберпанк',
    gothic: 'Готика',
    alice: 'Алиса',
    kuro: 'Тёмный дворецкий',
    antiq: 'Античность',
    bloodmoon: 'Кровавая луна',
    boloto: 'Ведьмино болото',
    death: 'Смерть',
    psycho: 'Безумие',
    ruine: 'Руины',
    postapocalipse: 'Постапокалипсис',
    rococo: 'Рококо',
    youkai: 'Адская девочка',
    teatr: 'Театр',
    lunapark: 'Луна-парк',
    maskarad: 'Маскарад',
    circus: 'Цирк',
    'frost-frame': 'Морозная рамка',
};

const OVERLAY_LABELS = {
    'overlay-memory': 'Воспоминания',
    'overlay-deep': 'Глубина',
    'overlay-rain': 'Дождь',
    'overlay-storm': 'Гроза',
    'overlay-autumn': 'Осень',
    'overlay-desert-day': 'Пустыня днём',
    'overlay-desert-night': 'Пустыня ночью',
    'overlay-romance': 'Романтика',
    'overlay-sakura': 'Сакура',
    'overlay-horror': 'Хоррор',
    'overlay-portal': 'Портал',
    'overlay-china': 'Красные фонарики',
    'overlay-space': 'Космос',
    'overlay-cyber': 'Киберпанк',
    'overlay-gothic': 'Готика',
    'overlay-alice': 'Алиса',
    'overlay-kuro': 'Тёмный дворецкий',
    'overlay-antiq': 'Античность',
    'overlay-fog': 'Туман',
    'overlay-intim': 'Интим',
    'overlay-bloodmoon': 'Кровавая луна',
    'overlay-boloto': 'Ведьмино болото',
    'overlay-death': 'Смерть',
    'overlay-psycho': 'Безумие',
    'overlay-ruine': 'Руины',
    'overlay-postapocalipse': 'Постапокалипсис',
    'overlay-rococo': 'Рококо',
    'overlay-lyckoris': 'Ликорис',
    'overlay-teatr': 'Театр',
    'overlay-lunapark': 'Луна-парк',
    'overlay-maskarad': 'Маскарад',
    'overlay-circus': 'Цирк',
    'overlay-magnolia': 'Магнолия',
    'overlay-forest': 'Лесная романтика',
    'overlay-draw': 'Искусство',
    'overlay-music': 'Музыка',
    'overlay-up': 'Воздушная гимнастика',
    'overlay-ice': 'Фигурное катание',
    'overlay-taverna': 'Таверна',
    'overlay-bdsm': 'БДСМ',
    'overlay-seastorm': 'Падший прилив',
};

const layerId = (l) => (typeof l === 'string' ? l : l?.id || '');
const isOverlay = (l) => !!(l && typeof l === 'object' && l.overlay);

export function effectLabel(id) {
    const meta = EFFECT_META[id];
    let icon = meta?.icon || '✨';
    if (id === 'eyes' || icon === '·') icon = '👀';
    return { id, label: meta?.label || id, icon, group: meta?.group || 'particles' };
}

export function overlayLabel(id) {
    return OVERLAY_LABELS[id] || String(id || '').replace(/^overlay-/, '');
}

export function skyLabel(id) {
    if (SKY_LABELS[id]) return SKY_LABELS[id];
    if (id && id.startsWith('overlay-')) return overlayLabel(id);
    return id || '';
}

/**
 * Описание сцены по слоям: небо, оверлеи, эффекты, грейд, звук.
 * Принимает id сцены или объект сцены (черновик/эффективную сцену).
 */
export function describeScene(input) {
    const scene = typeof input === 'string' ? SCENE_BY_ID.get(input) : input;
    if (!scene || typeof scene !== 'object') return null;

    const rawSky = Array.isArray(scene.sky) ? scene.sky : scene.sky ? [scene.sky] : [];
    const nonOverlay = rawSky.filter((l) => !isOverlay(l));
    const overlayLayers = rawSky.filter(isOverlay);
    const baseLayer = nonOverlay[0];
    const baseId = layerId(baseLayer);
    const extras = nonOverlay.slice(1).map((l) => ({
        id: layerId(l),
        label: skyLabel(layerId(l)),
        opacity: l && typeof l === 'object' && l.opacity != null ? Number(l.opacity) : 1,
    }));
    const overlays = overlayLayers.map((l) => ({
        id: l.id,
        label: overlayLabel(l.id),
        opacity: l.opacity != null ? Number(l.opacity) : 1,
        blend: l.blend || 'screen',
    }));
    const effects = (Array.isArray(scene.layers) ? scene.layers : [])
        .filter((l) => l && typeof l.effect === 'string')
        .map((l) => {
            const meta = effectLabel(l.effect);
            const intensity = l.intensity != null ? Number(l.intensity) : 1;
            return { ...meta, intensity: Number.isFinite(intensity) ? intensity : 1 };
        });
    const sounds = (Array.isArray(scene.sounds) ? scene.sounds : [])
        .map((s) => {
            const id = typeof s === 'string' ? s : s?.id;
            if (!id) return null;
            const meta = SOUND_BY_ID.get(id);
            const volume = typeof s === 'object' && s.volume != null ? Number(s.volume) : Number(meta?.volume ?? 0.5);
            return {
                id,
                name: meta?.name || id,
                icon: meta?.icon || '♪',
                group: meta?.group || 'atmosphere',
                volume: Number.isFinite(volume) ? volume : 0.5,
            };
        })
        .filter(Boolean);

    return {
        id: scene.id || '',
        name: scene.name || scene.id || 'Сцена',
        icon: scene.icon || '✨',
        custom: !!scene.custom,
        keywords: Array.isArray(scene.keywords) ? scene.keywords.slice() : [],
        base: baseId ? { id: baseId, label: skyLabel(baseId) } : null,
        skyExtras: extras,
        overlays,
        effects,
        grade: {
            shade: Number(scene.grade?.shade ?? 1),
            tint: scene.grade?.tint || 'transparent',
        },
        sounds,
        sources: Array.isArray(scene.sources) ? scene.sources.slice() : [],
        composed: !!scene.composed,
    };
}

/** Каталог для соседних расширений: сцены, эффекты, группы, звуки. */
export function getCatalog() {
    const overlayMap = new Map();
    for (const scene of SCENES) {
        const d = describeScene(scene);
        if (!d) continue;
        for (const ov of d.overlays) {
            if (!overlayMap.has(ov.id)) overlayMap.set(ov.id, { id: ov.id, label: ov.label });
        }
    }
    return {
        groups: { ...GROUP_LABELS },
        effects: Object.entries(EFFECT_META).map(([id, meta]) => ({
            id,
            label: meta.label || id,
            icon: meta.icon || '✨',
            group: meta.group || 'particles',
            keywords: Array.isArray(meta.keywords) ? meta.keywords.slice() : [],
        })),
        overlays: [...overlayMap.values()],
        sounds: SOUNDS.map((s) => ({ id: s.id, name: s.name, icon: s.icon, group: s.group, volume: s.volume })),
        daylight: DAY_PHASES.map((p) => ({
            id: p.id,
            label: p.label,
            icon: p.icon,
            accent: p.accent,
            from: p.from,
            to: p.to,
            hint: p.hint,
        })),
        scenes: SCENES.map((scene) => {
            const d = describeScene(scene);
            return {
                id: d.id,
                name: d.name,
                icon: d.icon,
                custom: d.custom,
                base: d.base,
                overlays: d.overlays,
                effects: d.effects,
                sounds: d.sounds,
                keywords: d.keywords,
                composed: d.composed,
            };
        }),
    };
}
