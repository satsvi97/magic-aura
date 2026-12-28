/*
 * Сцены. Сцена — это не «включить эффект», а собранная картинка:
 * небо (CSS-градиенты) + частицы + грейд (затемнение и цветной налёт).
 */
import { registerSky } from './engine.js';
import './effects/weather.js';
import './effects/skyfx.js';
import './effects/fire.js';
import './effects/water.js';
import './effects/sand.js';
import './effects/leaves.js';
import './effects/magic.js';
import './effects/ash.js';
import './effects/rays.js';
import './effects/branches.js';
import './effects/aurora.js';
import './effects/celestial.js';
import './effects/crows.js';
import './effects/dustlight.js';
import './effects/bokeh.js';
import './effects/pulse.js';
import './effects/eyes.js';
import './effects/pointlight.js';
import './effects/hearts.js';
import './effects/glassdrops.js';
import './effects/leak.js';
import './effects/sea.js';
import './effects/tentacles.js';
import './effects/confetti.js';
import './effects/fireworks.js';
import './effects/butterflies.js';
import './effects/smoke.js';
import './effects/rune.js';
import './effects/sparks.js';
import './effects/duststorm.js';
import './effects/lanterns.js';
import './effects/roses.js';
import './effects/cards.js';
import './effects/nebula.js';
import './effects/scanlines.js';
import './effects/bloodrain.js';
import './effects/ascend.js';
import './effects/scrawl.js';
import './effects/cracks.js';
import './effects/coldgrade.js';
import './effects/tunnel.js';
import './effects/onibi.js';

/* ---------- небо ---------- */

registerSky('night', 'radial-gradient(125% 95% at 68% 6%, #2f2452 0%, #191231 40%, #0a0714 100%)');
registerSky('moon', 'radial-gradient(circle 118px at 68% 13%, rgba(255,253,244,.92) 0 20%, rgba(255,250,235,.42) 22%, rgba(230,230,250,.09) 58%, transparent 100%)');
registerSky('storm', 'linear-gradient(180deg, #2a2b40 0%, #171826 46%, #0a0a12 100%)');
registerSky('abyss', 'linear-gradient(180deg, #02090a 0%, #051618 28%, #08292a 58%, #0a3634 82%, #0b3d39 100%)');
registerSky('abyss-glow', 'radial-gradient(120% 62% at 50% 100%, rgba(46,168,146,.5) 0%, rgba(22,96,88,.22) 42%, transparent 72%)');
registerSky('snow', 'linear-gradient(180deg, #2c3552 0%, #1a2134 48%, #0b0e16 100%)');
registerSky('dawn', 'linear-gradient(180deg, #3b3049 0%, #221b30 42%, #0e0a14 100%)');
registerSky('warm', 'radial-gradient(88% 62% at 50% 88%, #43251a 0%, #20121a 46%, #0b0710 100%)');
registerSky('candle', 'radial-gradient(95% 70% at 50% 76%, #60381c 0%, #2e1720 44%, #0d0710 100%)');
registerSky('deep', 'radial-gradient(130% 100% at 50% 0%, #1b5e77 0%, #0d2f45 42%, #05121e 100%)');
registerSky('neon', 'radial-gradient(130% 95% at 30% 74%, #4f1d74 0%, #251143 44%, #0d0818 100%)');
registerSky('forest', 'radial-gradient(120% 95% at 50% 100%, #1a4a38 0%, #132a2e 45%, #080d14 100%)');
registerSky('overcast', 'linear-gradient(180deg, #2e3040 0%, #1b1c28 50%, #0c0c14 100%)');
registerSky('desert', 'radial-gradient(120% 92% at 50% 78%, #8a5a2c 0%, #40281a 46%, #150e10 100%)');
registerSky('desert-night', 'linear-gradient(180deg, #1c2039 0%, #2a2430 56%, #4a3222 100%)');
registerSky('autumn', 'radial-gradient(112% 86% at 50% 92%, #5b3620 0%, #2b1d18 48%, #100b0c 100%)');
registerSky('garden', 'radial-gradient(118% 92% at 42% 88%, #1b4a2c 0%, #132a24 46%, #080c10 100%)');
registerSky('sakura', 'radial-gradient(120% 95% at 50% 84%, #4c2442 0%, #2a1730 46%, #0e0812 100%)');
registerSky('arcane', 'radial-gradient(125% 100% at 50% 28%, #2f1c5c 0%, #180f30 46%, #080610 100%)');
registerSky('sunny', 'radial-gradient(120% 100% at 50% 2%, #5c432a 0%, #33241a 44%, #120d10 100%)');
registerSky('birthday', 'radial-gradient(90% 75% at 50% 80%, #6a3a20 0%, #341c30 46%, #0e0812 100%)');
registerSky('aurora', 'linear-gradient(180deg, #0c1a2e 0%, #122036 38%, #0a0d18 78%, #06080f 100%)');
registerSky('fireplace', 'radial-gradient(74% 52% at 50% 96%, #4a2412 0%, #1c0f13 46%, #090508 100%)');
registerSky('romance', 'radial-gradient(118% 92% at 50% 84%, #5b2a3e 0%, #2a1630 46%, #100a14 100%)');
registerSky('passion', 'radial-gradient(96% 82% at 50% 88%, #6d1424 0%, #2b0d18 48%, #0b050a 100%)');
registerSky('memory', 'radial-gradient(120% 100% at 50% 22%, #6b5a3e 0%, #2e2618 46%, #0f0c0a 100%)');
registerSky('horror', 'linear-gradient(180deg, #0a1520 0%, #080c14 45%, #030405 100%)');
registerSky('candlelight', 'radial-gradient(circle 260px at 50% 74%, rgba(255,210,140,.85) 0 10%, rgba(255,186,110,.3) 34%, rgba(255,170,96,.08) 62%, transparent 82%)');
registerSky('china', 'radial-gradient(120% 95% at 50% 8%, #3a0c14 0%, #200810 45%, #0b0407 100%)');
registerSky('space', 'radial-gradient(125% 100% at 50% 24%, #101a3c 0%, #0a0d22 42%, #03040a 100%)');
registerSky('cyber', 'radial-gradient(130% 100% at 20% 78%, #2a0b3e 0%, #101530 44%, #05030e 100%)');
registerSky('gothic', 'radial-gradient(112% 92% at 50% 16%, #2c0f26 0%, #150814 46%, #050306 100%)');
registerSky('alice', 'radial-gradient(122% 96% at 50% 28%, #302350 0%, #1a1430 46%, #08060f 100%)');
registerSky('kuro', 'radial-gradient(120% 98% at 50% 18%, #1b2440 0%, #101830 44%, #05070e 100%)');
registerSky('antiq', 'radial-gradient(125% 100% at 50% 8%, #f2e6cd 0%, #cbb896 42%, #6d5c46 78%, #2a231c 100%)');
registerSky('bloodmoon', 'radial-gradient(120% 95% at 72% 12%, #4a0d18 0%, #1f0810 42%, #070305 100%)');
registerSky('boloto', 'radial-gradient(120% 90% at 50% 78%, #17352a 0%, #0d1f1b 44%, #050b0a 100%)');
registerSky('death', 'radial-gradient(120% 95% at 50% 44%, #26313c 0%, #121a22 48%, #05080c 100%)');
registerSky('psycho', 'radial-gradient(120% 100% at 50% 40%, #171a30 0%, #0b0d1c 48%, #03040a 100%)');
registerSky('ruine', 'radial-gradient(120% 95% at 50% 24%, #363c40 0%, #1a1e21 48%, #07090a 100%)');
registerSky('postapocalipse', 'linear-gradient(180deg, #2a2420 0%, #1a1512 46%, #070504 100%)');
registerSky('rococo', 'radial-gradient(120% 95% at 50% 26%, #3b2a1c 0%, #22160f 48%, #0a0605 100%)');
registerSky('youkai', 'radial-gradient(120% 95% at 50% 38%, #1b1026 0%, #110a1b 48%, #050308 100%)');
registerSky('teatr', 'radial-gradient(120% 88% at 50% 100%, #5a281b 0%, #2c1420 46%, #0b0610 100%)');
registerSky('lunapark', 'radial-gradient(120% 90% at 50% 0%, #1a2244 0%, #10162a 46%, #07070f 100%)');
registerSky('maskarad', 'radial-gradient(120% 95% at 50% 28%, #1d3a34 0%, #101c20 42%, #070509 100%)');
registerSky('circus', 'radial-gradient(120% 90% at 50% 96%, #602c1d 0%, #2c1521 44%, #0b0610 100%)');
/* 0.18.0: новые темы — тёплые краски для города и леса, бумага для рисования,
   бархат для музыки, сцена для воздушной гимнастики, лёд, таверна и тёмный БДСМ. */
registerSky('magnolia', 'radial-gradient(120% 95% at 50% 8%, #6d4633 0%, #3c2836 46%, #150e1a 100%)');
registerSky('forest_romance', 'radial-gradient(122% 96% at 50% 6%, #4f5c35 0%, #1d362b 46%, #0a1312 100%)');
registerSky('draw', 'radial-gradient(120% 95% at 50% 18%, #5a4333 0%, #2c201d 46%, #110c0c 100%)');
registerSky('music', 'radial-gradient(122% 95% at 50% 24%, #4a2034 0%, #251321 46%, #0a060e 100%)');
registerSky('up', 'radial-gradient(120% 92% at 50% 12%, #6d2c36 0%, #35172a 46%, #100812 100%)');
registerSky('ice', 'radial-gradient(120% 95% at 50% 20%, #446080 0%, #1d304c 46%, #070c18 100%)');
registerSky('taverna', 'radial-gradient(96% 72% at 50% 74%, #5c381f 0%, #2d1a21 46%, #0d080c 100%)');
registerSky('bdsm', 'radial-gradient(120% 95% at 50% 24%, #3e1626 0%, #1d0c17 46%, #070408 100%)');

/* Морозная рамка для сцены «Морозная ночь» — картинка из папки overlays/.
 * Путь строим от модуля, чтобы работало и при установке в third-party. */
const FROST_OVERLAY = new URL('../overlays/frost-frame.webp', import.meta.url).href;
registerSky('frost-frame', `url("${FROST_OVERLAY}") center no-repeat`);

/* Рамка «Падшего прилива»: свой файл для десктопа и свой портретный для
 * телефона; CSS-переменная переключается по ориентации (style.css). */
if (typeof document !== 'undefined') {
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty(
        '--atmos-seastorm-desktop',
        `url("${new URL('../overlays/overlay-seastorm.webp', import.meta.url).href}")`,
    );
    rootStyle.setProperty(
        '--atmos-seastorm-mobile',
        `url("${new URL('../overlays/overlay-seastorm-mobile.webp', import.meta.url).href}")`,
    );
}
registerSky('overlay-seastorm', 'var(--atmos-seastorm-overlay) center no-repeat');

/* Пак рамок-оверлеев: каждая картинка из overlays/ — отдельный слой сцены
 * (overlay: true) поверх чата с собственной прозрачностью и blend-режимом. */
const OVERLAY_FILES = {
    'overlay-memory': 'overlay-memory.webp',
    'overlay-deep': 'overlay-deep.webp',
    'overlay-rain': 'overlay-rain.webp',
    'overlay-storm': 'overlay-storm.webp',
    'overlay-autumn': 'overlay-autumn.webp',
    'overlay-desert-day': 'overlay-desert-day.webp',
    'overlay-desert-night': 'overlay-desert-night.webp',
    'overlay-romance': 'overlay-romance.webp',
    'overlay-sakura': 'overlay-sakura.webp',
    'overlay-horror': 'overlay-horror.webp',
    'overlay-portal': 'overlay-portal.webp',
};
for (const [id, file] of Object.entries(OVERLAY_FILES)) {
    registerSky(id, `url("${new URL('../overlays/' + file, import.meta.url).href}") center no-repeat`);
}

/* Тематические рамки: у каждой две картинки — для широкого экрана и для
 * телефона. Какую взять, решает CSS по ориентации (style.css), поэтому
 * портретная версия не разворачивается на 90°. */
const ORIENT_OVERLAYS = {
    china: ['overlay-china-pc.png', 'overlay-china-phone.png'],
    space: ['overlay-space-pc.png', 'overlay-space-phone.png'],
    cyber: ['overlay-cyber-pc.png', 'overlay-cyber-phone.png'],
    gothic: ['overlay-gothic-pc.png', 'overlay-gothic-phone.png'],
    alice: ['overlay-alice-pc.png', 'overlay-alice-phone.png'],
    kuro: ['overlay-kuro-pc.png', 'overlay-kuro-phone.png'],
    antiq: ['overlay-antiq-pc.png', 'overlay-antiq-phone.png'],
    fog: ['overlay-fog-pc.webp', 'overlay-fog-phone.webp'],
    intim: ['overlay-intim-pc.webp', 'overlay-intim-phone.webp'],
    bloodmoon: ['overlay-bloodmoon-pc.webp', 'overlay-bloodmoon-phone.webp'],
    boloto: ['overlay-boloto-pc.webp', 'overlay-boloto-phone.webp'],
    death: ['overlay-death-pc.webp', 'overlay-death-phone.webp'],
    psycho: ['overlay-psycho-pc.webp', 'overlay-psycho-phone.webp'],
    ruine: ['overlay-ruine-pc.webp', 'overlay-ruine-phone.webp'],
    postapocalipse: ['overlay-postapocalipse-pc.webp', 'overlay-postapocalipse-phone.webp'],
    rococo: ['overlay-rococo-pc.webp', 'overlay-rococo-phone.webp'],
    lyckoris: ['overlay-lyckoris-pc.webp', 'overlay-lyckoris-phone.webp'],
    teatr: ['overlay-teatr-pc.webp', 'overlay-teatr-phone.webp'],
    lunapark: ['overlay-lunapark-pc.webp', 'overlay-lunapark-phone.webp'],
    maskarad: ['overlay-maskarad-pc.webp', 'overlay-maskarad-phone.webp'],
    circus: ['overlay-circus-pc.webp', 'overlay-circus-phone.webp'],
    magnolia: ['overlay-magnolia-pc.webp', 'overlay-magnolia-phone.webp'],
    forest: ['overlay-forest-pc.webp', 'overlay-forest-phone.webp'],
    draw: ['overlay-draw-pc.webp', 'overlay-draw-phone.webp'],
    music: ['overlay-music-pc.webp', 'overlay-music-phone.webp'],
    up: ['overlay-up-pc.webp', 'overlay-up-phone.webp'],
    ice: ['overlay-ice-pc.webp', 'overlay-ice-phone.webp'],
    taverna: ['overlay-taverna-pc.webp', 'overlay-taverna-phone.webp'],
    bdsm: ['overlay-bdsm-pc.webp', 'overlay-bdsm-phone.webp'],
};
for (const [id, [pc, phone]] of Object.entries(ORIENT_OVERLAYS)) {
    if (typeof document !== 'undefined') {
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty(
            `--atmos-ov-${id}-desktop`,
            `url("${new URL('../overlays/' + pc, import.meta.url).href}")`,
        );
        rootStyle.setProperty(
            `--atmos-ov-${id}-mobile`,
            `url("${new URL('../overlays/' + phone, import.meta.url).href}")`,
        );
    }
    registerSky(`overlay-${id}`, `var(--atmos-ov-${id}) center no-repeat`);
}

/* ---------- сцены ---------- */

export const SCENES = [
    {
        id: 'night',
        name: 'Ночная тишина',
        icon: '🌙',
        sky: 'night',
        grade: { shade: 0.9, tint: 'rgba(44,34,86,.16)' },
        layers: [
            { effect: 'celestial', params: { body: 'moon', hour: 22, soft: true, alpha: 0.7 } },
            { effect: 'stars', params: { count: 180 } },
            { effect: 'meteors', params: { every: [16, 38] }, intensity: 0.7 },
            { effect: 'motes', params: { color: '201,185,255', size: 0.8 }, intensity: 0.7 },
        ],
        keywords: ['ночь', 'ночн', 'полночь', 'луна', 'звёзд', 'night', 'moon', 'midnight', 'star'],
    },
    {
        id: 'storm',
        name: 'Гроза',
        icon: '⛈',
        sky: ['storm', { id: 'overlay-storm', opacity: 0.55, overlay: true, blend: 'screen' }],
        grade: { shade: 1.2, tint: 'rgba(18,22,44,.2)' },
        layers: [
            { effect: 'rain', params: { wind: 0.38, len: 1.25 } },
            { effect: 'mist', params: { color: '150,160,190' }, intensity: 0.7 },
            { effect: 'lightning' },
        ],
        keywords: ['гроза', 'шторм', 'ливень', 'молния', 'дождь', 'storm', 'thunder', 'rain', 'lightning'],
    },
    {
        id: 'seastorm',
        name: 'Падший прилив',
        icon: '🌊',
        sky: ['abyss', { id: 'abyss-glow', opacity: 0.5 }, { id: 'overlay-seastorm', opacity: 0.7, overlay: true, blend: 'screen' }],
        grade: { shade: 1.12, tint: 'rgba(8,40,36,.22)' },
        layers: [
            { effect: 'mist', params: { color: '92,150,140' }, intensity: 0.6 },
            { effect: 'rain', params: { wind: 0.5, len: 1.3 }, intensity: 0.85 },
            { effect: 'lightning', params: { color: '198,255,242', every: [10, 24] } },
            { effect: 'sea', params: { color: '7,26,26', crest: '150,244,222', level: 0.72 } },
            { effect: 'pointlight', params: { color: '64,214,186', y: 0.94, size: 1, alpha: 0.16, flicker: 0.35, speed: 0.5 } },
            { effect: 'embers', params: { color: '120,240,200', size: 0.7 }, intensity: 0.3 },
            { effect: 'tentacles', params: { rim: '110,226,206' } },
        ],
        keywords: ['море', 'моря', 'морю', 'морем', 'морях', 'морск', 'океан', 'прилив', 'шторм', 'корабл', 'парус', 'бездн', 'пучин', 'кракен', 'sea', 'ocean', 'tide', 'storm', 'ship', 'sail', 'abyss', 'kraken'],
    },
    {
        id: 'rainy',
        name: 'Серый дождь',
        icon: '🌧',
        sky: ['overcast', { id: 'overlay-rain', opacity: 0.55, overlay: true, blend: 'screen' }],
        grade: { shade: 1.05, tint: 'rgba(30,36,52,.18)' },
        layers: [
            { effect: 'rain', params: { wind: 0.14, len: 0.9 }, intensity: 0.85 },
            { effect: 'mist', params: { color: '170,178,200' }, intensity: 0.5 },
        ],
        sounds: [
            { id: 'rain_soft', volume: 0.42 },
        ],
        keywords: ['дожд', 'пасмурн', 'слякот', 'rain', 'drizzle', 'overcast', 'gloom'],
    },
    {
        id: 'snow',
        name: 'Снегопад',
        icon: '❄️',
        sky: 'snow',
        grade: { shade: 1, tint: 'rgba(44,54,86,.16)' },
        layers: [
            { effect: 'snow', params: { size: 1.1, wind: 0.08 } },
            { effect: 'motes', params: { color: '210,225,255', size: 0.7 }, intensity: 0.5 },
        ],
        keywords: ['снег', 'зима', 'зимн', 'мороз', 'вьюга', 'метел', 'snow', 'winter', 'frost', 'blizzard'],
    },
    {
        id: 'fog',
        name: 'Туманное утро',
        icon: '🌫',
        sky: ['dawn', { id: 'overlay-fog', opacity: 0.8, overlay: true, blend: 'normal' }],
        grade: { shade: 0.85, tint: 'rgba(74,78,98,.2)' },
        layers: [
            { effect: 'mist', params: { color: '198,204,225' }, intensity: 1.2 },
            { effect: 'motes', params: { color: '210,214,235', size: 0.7 }, intensity: 0.55 },
        ],
        keywords: ['туман', 'утро', 'рассвет', 'дымк', 'fog', 'mist', 'dawn', 'morning'],
    },
    {
        id: 'campfire',
        name: 'Костёр',
        icon: '🏕',
        sky: 'warm',
        grade: { shade: 1.2, tint: 'rgba(92,26,12,.2)' },
        layers: [
            { effect: 'branches', params: { color: '8,5,7', alpha: 0.85, depth: 6, scale: 0.75, sides: ['left', 'right'], rim: '255,124,64' } },
            { effect: 'pointlight', params: { color: '255,118,54', y: 0.95, size: 0.42, alpha: 0.34, flicker: 0.55, speed: 1.1 } },
            { effect: 'pointlight', params: { color: '255,176,96', y: 0.945, size: 0.16, alpha: 0.52, flicker: 0.75, speed: 2.2 } },
            { effect: 'embers', params: { color: '255,168,104', size: 0.9 }, intensity: 0.8 },
            { effect: 'dustlight', params: { color: '255,196,140', size: 0.5, reach: 150 } },
            { effect: 'motes', params: { color: '255,196,140', size: 0.55 }, intensity: 0.3 },
        ],
        keywords: ['костёр', 'костер', 'огонь', 'пламя', 'поход', 'fire', 'campfire', 'flame', 'bonfire'],
    },
    {
        id: 'fireplace',
        name: 'Камин',
        icon: '🔥',
        sky: 'fireplace',
        grade: { shade: 1.18, tint: 'rgba(96,42,16,.18)' },
        layers: [
            { effect: 'pointlight', params: { color: '255,132,64', y: 0.95, size: 0.5, alpha: 0.32, flicker: 0.5, speed: 1.25 } },
            { effect: 'pointlight', params: { color: '255,196,132', y: 0.945, size: 0.18, alpha: 0.48, flicker: 0.7, speed: 2.1 } },
            { effect: 'embers', params: { color: '255,170,96', size: 0.9 }, intensity: 0.85 },
            { effect: 'dustlight', params: { color: '255,198,140', size: 0.55, reach: 170 } },
            { effect: 'motes', params: { color: '255,200,140', size: 0.55 }, intensity: 0.35 },
        ],
        sounds: [
            { id: 'hearth', volume: 0.46 },
            { id: 'fire', volume: 0.2 },
        ],
        keywords: ['камин', 'очаг', 'fireplace', 'hearth', 'fire place'],
    },
    {
        id: 'candle',
        name: 'Свечная комната',
        icon: '🕯',
        sky: 'candle',
        grade: { shade: 1.05, tint: 'rgba(86,38,16,.14)' },
        layers: [
            { effect: 'pointlight', params: { color: '255,184,116', x: 0.16, y: 0.8, size: 0.24, alpha: 0.55, flicker: 0.16, speed: 0.75 } },
            { effect: 'embers', params: { color: '255,170,90', size: 0.55 }, intensity: 0.55 },
            { effect: 'dustlight', params: { color: '255,208,150', size: 0.8, reach: 210 } },
            { effect: 'motes', params: { color: '255,206,150', size: 0.6 }, intensity: 0.6 },
        ],
        keywords: [
            'свеч', 'кабинет', 'библиотек', 'дворец', 'дворц', 'храм', 'комнат',
            'башня', 'башне', 'башни', 'башню', 'башен', 'замок', 'замка', 'замке',
            'крепост', 'трон', 'подземел',
            'candle', 'library', 'study', 'warm light', 'tower', 'castle', 'keep',
        ],
    },
    {
        id: 'deep',
        name: 'Глубина',
        icon: '🌊',
        sky: ['deep', { id: 'overlay-deep', opacity: 0.55, overlay: true, blend: 'screen' }],
        grade: { shade: 1.2, tint: 'rgba(0,44,66,.26)' },
        layers: [
            { effect: 'plankton', params: { color: '120,235,210' }, intensity: 0.8 },
            { effect: 'bubbles', params: { color: '176,226,255' } },
        ],
        keywords: ['под водой', 'подводн', 'океан', 'море', 'моря', 'морю', 'морем', 'морях', 'глубин', 'water', 'underwater', 'ocean', 'sea', 'deep'],
    },
    {
        id: 'neon',
        name: 'Неоновый дождь',
        icon: '🌃',
        sky: 'neon',
        grade: { shade: 1.1, tint: 'rgba(96,20,124,.2)' },
        layers: [
            { effect: 'rain', params: { color: '216,190,255', wind: 0.2, len: 1.1 } },
            { effect: 'motes', params: { color: '255,170,230', size: 0.6 }, intensity: 0.5 },
        ],
        keywords: ['неон', 'город', 'улиц', 'neon', 'city', 'street', 'nightclub'],
    },
    {
        id: 'starfall',
        name: 'Звездопад',
        icon: '☄️',
        sky: ['night', { id: 'moon', opacity: 0.5 }],
        grade: { shade: 1.05, tint: 'rgba(40,32,80,.18)' },
        layers: [
            { effect: 'celestial', params: { body: 'moon', hour: 21, soft: true } },
            { effect: 'stars', params: { count: 240 } },
            { effect: 'meteors', params: { every: [1.6, 4.2] } },
        ],
        keywords: ['звездопад', 'метеор', 'комета', 'желани', 'meteor', 'shooting star', 'comet'],
    },
    {
        id: 'forest',
        name: 'Зачарованный лес',
        icon: '🌲',
        sky: 'forest',
        grade: { shade: 1.1, tint: 'rgba(10,40,32,.22)' },
        layers: [
            { effect: 'fireflies', params: { count: 28 } },
            { effect: 'crows', params: { alpha: 0.45, y: 0.2 } },
            { effect: 'mist', params: { color: '150,200,180' }, intensity: 0.6 },
            { effect: 'dustlight', params: { color: '190,255,210', size: 0.7 } },
            { effect: 'motes', params: { color: '190,255,210', size: 0.6 }, intensity: 0.6 },
        ],
        sounds: [
            { id: 'forest_birds', volume: 0.38 },
            { id: 'wind_chimes', volume: 0.24 },
        ],
        keywords: ['лес', 'чаща', 'поляна', 'эльф', 'фей', 'светляч', 'дерев', 'forest', 'woods', 'fairy', 'firefl'],
    },
    {
        id: 'desert',
        name: 'Пустыня',
        icon: '🏜',
        sky: ['desert', { id: 'overlay-desert-day', opacity: 0.55, overlay: true, blend: 'screen' }],
        grade: { shade: 0.95, tint: 'rgba(120,74,26,.14)' },
        layers: [
            { effect: 'celestial', params: { body: 'sun', hour: 15, y: 0.28 } },
            { effect: 'dunes', params: { horizon: 0.74, far: '96,64,36', near: '38,24,19' } },
            { effect: 'sand', params: { color: '234,202,152' } },
            { effect: 'shimmer', params: { color: '255,206,150' }, intensity: 0.8 },
            { effect: 'motes', params: { color: '244,216,168', size: 0.6 }, intensity: 0.45 },
        ],
        keywords: ['пустын', 'песок', 'песк', 'бархан', 'дюн', 'оазис', 'desert', 'sand', 'dune', 'wasteland'],
    },
    {
        id: 'desert_night',
        name: 'Пустыня ночью',
        icon: '🌵',
        sky: ['desert-night', { id: 'moon', opacity: 0.4 }, { id: 'overlay-desert-night', opacity: 0.6, overlay: true, blend: 'screen' }],
        grade: { shade: 1.05, tint: 'rgba(58,44,84,.16)' },
        layers: [
            { effect: 'celestial', params: { body: 'moon', hour: 23 } },
            { effect: 'dunes', params: { horizon: 0.72, far: '60,52,62', near: '24,20,28' } },
            { effect: 'stars', params: { count: 170 } },
            { effect: 'sand', params: { color: '198,190,214', wind: 0.6 }, intensity: 0.55 },
        ],
        keywords: [
            'ночная пустыня', 'пустыня ночью', 'ночь в пустын', 'ночной песок', 'пустыня под звезд',
            'пустыня под звёзд', 'звездная пустыня', 'звёздная пустыня', 'desert night',
        ],
    },
    {
        id: 'autumn',
        name: 'Осенний листопад',
        icon: '🍂',
        sky: ['autumn', { id: 'overlay-autumn', opacity: 0.85, overlay: true, blend: 'normal' }],
        grade: { shade: 1, tint: 'rgba(92,42,16,.16)' },
        layers: [
            { effect: 'branches', params: { color: '10,7,9', alpha: 0.8, depth: 6, scale: 0.7, sides: ['left', 'right'] } },
            { effect: 'crows', params: { alpha: 0.5, y: 0.18 } },
            { effect: 'leaves', params: { shape: 'leaf', size: 1, count: 34 } },
            { effect: 'mist', params: { color: '164,124,96' }, intensity: 0.45 },
            { effect: 'motes', params: { color: '255,196,130', size: 0.6 }, intensity: 0.45 },
        ],
        keywords: ['осен', 'листопад', 'листь', 'листв', 'октябр', 'сентябр', 'autumn', 'fall leaves', 'october'],
    },
    {
        id: 'garden',
        name: 'Зелёный сад',
        icon: '🍃',
        sky: 'garden',
        grade: { shade: 1, tint: 'rgba(18,60,36,.16)' },
        layers: [
            { effect: 'crows', params: { alpha: 0.35, y: 0.22 } },
            { effect: 'leaves', params: { shape: 'leaf', size: 1, count: 28, colors: ['124,186,104', '92,158,82', '150,200,116', '72,132,74'] } },
            { effect: 'dustlight', params: { color: '214,255,190', size: 0.7 } },
            { effect: 'motes', params: { color: '190,240,180', size: 0.6 }, intensity: 0.5 },
        ],
        sounds: [
            { id: 'forest_birds', volume: 0.4 },
            { id: 'wind_chimes', volume: 0.28 },
        ],
        keywords: ['сад', 'зелён', 'зелен', 'весн', 'garden', 'green leaves', 'spring'],
    },
    {
        id: 'sakura',
        name: 'Сакура',
        icon: '🌸',
        sky: ['sakura', { id: 'overlay-sakura', opacity: 0.85, overlay: true, blend: 'normal' }],
        grade: { shade: 1, tint: 'rgba(122,40,82,.14)' },
        layers: [
            { effect: 'branches', params: { color: '20,12,20', alpha: 0.78, depth: 6, scale: 0.68, sides: ['left', 'right'] } },
            { effect: 'leaves', params: { shape: 'petal', size: 0.95, count: 48 } },
            { effect: 'mist', params: { color: '232,182,204' }, intensity: 0.4 },
            { effect: 'motes', params: { color: '255,214,232', size: 0.55 }, intensity: 0.5 },
        ],
        sounds: [
            { id: 'forest_birds', volume: 0.3 },
            { id: 'wind_chimes', volume: 0.26 },
        ],
        keywords: ['сакур', 'лепестк', 'вишн', 'цветёт', 'цветет', 'sakura', 'petal', 'blossom', 'cherry'],
    },
    {
        id: 'arcane',
        name: 'Магия',
        icon: '✨',
        sky: ['arcane', { id: 'overlay-portal', opacity: 0.7, overlay: true, blend: 'screen' }],
        grade: { shade: 1, tint: 'rgba(64,32,116,.18)' },
        layers: [
            { effect: 'trails', params: { count: 20, tail: 34 } },
            { effect: 'spirits', params: { count: 30 }, intensity: 0.8 },
            { effect: 'dustlight', params: { color: '214,196,255', size: 0.8, reach: 240 } },
            { effect: 'motes', params: { color: '210,196,255', size: 0.6 }, intensity: 0.45 },
        ],
        keywords: ['магия', 'магическ', 'чары', 'заклят', 'заклинани', 'колдов', 'arcane', 'magic', 'spell'],
    },
    {
        id: 'cloudy',
        name: 'Облачно',
        icon: '☁️',
        sky: ['overcast', { id: 'overlay-fog', opacity: 0.65, overlay: true, blend: 'normal' }],
        grade: { shade: 1.05, tint: 'rgba(44,50,66,.18)' },
        layers: [
            { effect: 'mist', params: { color: '176,182,200' }, intensity: 0.9 },
            { effect: 'motes', params: { color: '198,206,226', size: 0.6 }, intensity: 0.35 },
        ],
        keywords: ['облачн', 'пасмурн', 'хмур', 'серо', 'cloudy', 'overcast', 'mulen'],
    },
    {
        id: 'sunny',
        name: 'Солнечный день',
        icon: '☀️',
        sky: 'sunny',
        grade: { shade: 0.78, tint: 'rgba(168,106,40,.2)' },
        layers: [
            { effect: 'celestial', params: { body: 'sun', hour: 11, y: 0.3 } },
            { effect: 'rays', params: { color: '255,214,150', count: 6 } },
            { effect: 'dustlight', params: { color: '255,226,170', size: 0.9 } },
            { effect: 'motes', params: { color: '255,224,168', size: 0.9 }, intensity: 0.7 },
            { effect: 'shimmer', params: { color: '255,214,150' }, intensity: 0.5 },
            { effect: 'groundm', params: { color: '255,220,170', level: 0.16 }, intensity: 0.35 },
        ],
        keywords: ['солнечн', 'солнц', 'ясн', 'жарк', 'sunny', 'sunlight', 'clear sky'],
    },
    {
        id: 'hail',
        name: 'Град',
        icon: '🧊',
        sky: 'storm',
        grade: { shade: 1.15, tint: 'rgba(30,36,58,.2)' },
        layers: [
            { effect: 'rain', params: { wind: 0.3, len: 1.1 }, intensity: 0.7 },
            { effect: 'hail', params: { wind: 0.2 } },
            { effect: 'groundm', params: { color: '180,190,214', level: 0.24 }, intensity: 0.7 },
        ],
        keywords: ['град', 'hail'],
    },
    {
        id: 'blizzard',
        name: 'Метель',
        icon: '🌬',
        sky: 'snow',
        grade: { shade: 1, tint: 'rgba(52,62,92,.2)' },
        layers: [
            { effect: 'snow', params: { wind: 0.75, size: 1.35 }, intensity: 1.35 },
            { effect: 'groundm', params: { color: '216,224,244', level: 0.34 }, intensity: 1.2 },
            { effect: 'motes', params: { color: '228,236,255', size: 0.6 }, intensity: 0.5 },
        ],
        keywords: ['метел', 'метёл', 'вьюга', 'пурга', 'blizzard', 'snowstorm'],
    },
    {
        id: 'aurora',
        name: 'Северное сияние',
        icon: '🌌',
        sky: 'aurora',
        grade: { shade: 1, tint: 'rgba(26,52,74,.18)' },
        layers: [
            { effect: 'aurora', params: { green: '92,255,182', violet: '164,124,255' } },
            { effect: 'stars', params: { count: 210 } },
            { effect: 'snow', params: { size: 0.7, wind: 0.12 }, intensity: 0.35 },
            { effect: 'mist', params: { color: '150,200,220' }, intensity: 0.5 },
            { effect: 'dustlight', params: { color: '190,255,235', size: 0.7 } },
        ],
        sounds: [
            { id: 'singing_bowl', volume: 0.2 },
            { id: 'wind_chimes', volume: 0.18 },
        ],
        keywords: [
            'северное сияние', 'сияние', 'аврора', 'полярн', 'полярное', 'aurora', 'northern lights',
            'polar lights', 'norrsken',
        ],
    },
    {
        id: 'birthday',
        name: 'Свечи и торт',
        icon: '🎂',
        sky: ['birthday', { id: 'candlelight', opacity: 0.9 }],
        grade: { shade: 1.1, tint: 'rgba(96,44,18,.16)' },
        layers: [
            { effect: 'embers', params: { color: '255,198,128', size: 0.7 }, intensity: 0.95 },
            { effect: 'dustlight', params: { color: '255,214,158', size: 0.9, reach: 240 } },
            { effect: 'motes', params: { color: '255,216,164', size: 0.8 }, intensity: 1 },
            { effect: 'shimmer', params: { color: '255,206,150' }, intensity: 0.6 },
        ],
        sounds: [
            { id: 'music_box_chime', volume: 0.3 },
            { id: 'celesta_chime', volume: 0.2 },
        ],
        keywords: ['день рождени', 'днюх', 'торт', 'именин', 'birthday cake', 'birthday'],
    },
    {
        id: 'romance',
        name: 'Романтика',
        icon: '💗',
        sky: ['romance', { id: 'overlay-romance', opacity: 0.6, overlay: true, blend: 'screen' }],
        grade: { shade: 0.88, tint: 'rgba(140,60,86,.14)' },
        layers: [
            { effect: 'bokeh', params: { colors: ['255,196,206', '255,168,186', '255,214,196'], count: 18, size: 1.1 } },
            { effect: 'pointlight', params: { color: '255,186,150', y: 0.82, size: 0.62, alpha: 0.3, flicker: 0.14, speed: 0.6 } },
            { effect: 'hearts', params: { color: '255,158,184', count: 20 } },
            { effect: 'motes', params: { color: '255,206,214', size: 0.55 }, intensity: 0.5 },
            { effect: 'dustlight', params: { color: '255,206,206', size: 0.7 } },
            { effect: 'mist', params: { color: '236,186,204' }, intensity: 0.35 },
        ],
        sounds: [
            { id: 'wind_chimes', volume: 0.22 },
            { id: 'celesta_chime', volume: 0.2 },
        ],
        keywords: [
            'романтик', 'романтика', 'романтичн', 'свидан', 'влюблен', 'влюблён', 'любов',
            'romance', 'romantic', 'date', 'love',
        ],
    },
    {
        id: 'passion',
        name: 'Интим',
        icon: '🌹',
        sky: ['passion', { id: 'overlay-intim', opacity: 0.85, overlay: true, blend: 'normal' }],
        grade: { shade: 1.12, tint: 'rgba(120,20,34,.2)' },
        layers: [
            { effect: 'pulse', params: { color: '255,70,90', alpha: 0.1, rate: 0.13, y: 0.78, size: 1.4 } },
            { effect: 'bokeh', params: { colors: ['255,110,120', '220,60,80', '255,150,140'], count: 14, size: 1.15 } },
            { effect: 'glassdrops', params: { color: '246,232,238', alpha: 0.85, count: 36 } },
            { effect: 'leaves', params: { shape: 'petal', size: 0.95, count: 14, colors: ['196,60,80', '160,40,60', '230,90,110'] } },
            { effect: 'embers', params: { color: '255,110,90', size: 0.6 }, intensity: 0.4 },
        ],
        keywords: [
            'страст', 'постел', 'постельн', 'интим', 'желани', 'соблазн', 'эрот',
            'passion', 'intimate', 'bedroom', 'desire', 'eros',
        ],
    },
    {
        id: 'memory',
        name: 'Воспоминания',
        icon: '🕰',
        sky: ['memory', { id: 'overlay-memory', opacity: 0.6, overlay: true, blend: 'screen' }],
        grade: { shade: 0.82, tint: 'rgba(158,124,78,.18)' },
        layers: [
            { effect: 'leak', params: { color: '255,214,160', alpha: 0.1 } },
            { effect: 'rays', params: { color: '255,222,176', count: 5, strength: 0.8 } },
            { effect: 'pulse', params: { color: '255,196,150', alpha: 0.05, rate: 0.07, y: 0.5, size: 1.4 } },
            { effect: 'dustlight', params: { color: '255,224,182', size: 0.9, reach: 220 } },
            { effect: 'motes', params: { color: '255,222,170', size: 0.7 }, intensity: 0.9 },
        ],
        sounds: [
            { id: 'music_box_chime', volume: 0.34 },
            { id: 'celesta_chime', volume: 0.18 },
        ],
        keywords: [
            'воспоминани', 'память', 'флешбек', 'флешбэк', 'прошл', 'ностальг', 'былое',
            'memory', 'memories', 'flashback', 'remember', 'nostalgia', 'sepia',
        ],
    },
    {
        id: 'horror',
        name: 'Хоррор',
        icon: '🕯',
        sky: ['horror', { id: 'overlay-horror', opacity: 0.65, overlay: true, blend: 'normal' }],
        grade: { shade: 1.5, tint: 'rgba(18,34,58,.3)' },
        layers: [
            { effect: 'pulse', params: { color: '180,20,30', alpha: 0.07, rate: 0.09, y: 0.6, size: 1.6 } },
            { effect: 'mist', params: { color: '120,140,130' }, intensity: 0.8 },
            { effect: 'groundm', params: { color: '96,110,102', level: 0.3 }, intensity: 0.9 },
            { effect: 'pointlight', params: { color: '128,176,224', x: 0.5, y: 0.06, size: 1.7, alpha: 0.22, flicker: 0.12, speed: 0.4 } },
            { effect: 'branches', params: { color: '4,6,6', alpha: 0.7, depth: 6, scale: 0.85, sides: ['left', 'right'], rim: '150,178,168' } },
            { effect: 'ash', params: { color: '170,175,165' } },
            { effect: 'crows', params: { alpha: 0.6, y: 0.2 } },
            { effect: 'eyes', params: { color: '192,46,50', alpha: 0.9, every: [8, 20] } },
        ],
        keywords: [
            'хоррор', 'ужас', 'страшн', 'кошмар', 'жутк', 'зловещ', 'мрачн',
            'horror', 'nightmare', 'creepy', 'scary', 'dread',
        ],
    },
    {
        id: 'frost_night',
        name: 'Морозная ночь',
        icon: '🧊',
        sky: ['night', { id: 'frost-frame', opacity: 0.34, overlay: true }],
        grade: { shade: 1.15, tint: 'rgba(20,28,56,.22)' },
        layers: [
            { effect: 'snow', params: { size: 0.8, wind: 0.06 }, intensity: 0.7 },
            { effect: 'stars', params: { count: 160 } },
            { effect: 'motes', params: { color: '200,220,255', size: 0.6 }, intensity: 0.5 },
        ],
        keywords: [
            'мороз', 'морозн', 'иней', 'леден', 'холод', 'замерз', 'морозная',
            'frost', 'freezing', 'icy', 'ice', 'wintry',
        ],
    },
    {
        id: 'birthday_party',
        name: 'Праздник',
        icon: '🎊',
        sky: 'birthday',
        grade: { shade: 1.05, tint: 'rgba(120,50,30,.16)' },
        layers: [
            { effect: 'confetti', params: { count: 60 } },
            { effect: 'embers', params: { color: '255,198,128', size: 0.7 }, intensity: 0.9 },
            { effect: 'shimmer', params: { color: '255,214,150' }, intensity: 0.6 },
            { effect: 'dustlight', params: { color: '255,214,158', size: 0.9, reach: 240 } },
        ],
        keywords: [
            'праздник', 'шар', 'баллон', 'торт', 'день рождени', 'празднован',
            'party', 'celebration', 'celebrate', 'balloon', 'festive', 'birthday',
        ],
    },
    {
        id: 'china',
        name: 'Красные фонарики',
        icon: '🏮',
        sky: ['china', { id: 'overlay-china', opacity: 0.95, overlay: true, blend: 'screen' }],
        grade: { shade: 1.12, tint: 'rgba(120,18,26,.18)' },
        layers: [
            { effect: 'lanterns', params: { count: 9, color: '220,58,48' } },
            { effect: 'pointlight', params: { color: '255,120,80', y: 0.96, size: 0.9, alpha: 0.16, flicker: 0.3, speed: 0.7 } },
            { effect: 'embers', params: { color: '255,158,96', size: 0.65 }, intensity: 0.5 },
            { effect: 'motes', params: { color: '255,186,130', size: 0.6 }, intensity: 0.5 },
            { effect: 'mist', params: { color: '150,60,60' }, intensity: 0.3 },
        ],
        sounds: [
            { id: 'wind_chimes', volume: 0.24 },
            { id: 'bright_bell', volume: 0.12 },
        ],
        keywords: [
            'фонар', 'китай', 'китайск', 'лунный новый год', 'лунный нов', 'чуньцзе', 'красн',
            'lantern', 'chinese', 'china', 'lunar new year', 'spring festival',
        ],
    },
    {
        id: 'space',
        name: 'Космос',
        icon: '🌌',
        sky: ['space', { id: 'overlay-space', opacity: 0.9, overlay: true, blend: 'screen' }],
        grade: { shade: 1.05, tint: 'rgba(14,24,64,.18)' },
        layers: [
            { effect: 'nebula', params: { count: 7, alpha: 0.3 } },
            { effect: 'stars', params: { count: 260 } },
            { effect: 'meteors', params: { every: [2.5, 7] } },
            { effect: 'motes', params: { color: '186,208,255', size: 0.6 }, intensity: 0.5 },
            { effect: 'celestial', params: { body: 'moon', hour: 1, soft: true, alpha: 0.4 }, intensity: 0.6 },
        ],
        keywords: [
            'космос', 'космическ', 'космонавт', 'галактик', 'туманност', 'планет', 'орбит', 'невесомост',
            'space', 'cosmos', 'galaxy', 'nebula', 'planet', 'orbit', 'interstellar', 'starship',
        ],
    },
    {
        id: 'cyber',
        name: 'Киберпанк',
        icon: '🌆',
        sky: ['cyber', { id: 'overlay-cyber', opacity: 0.9, overlay: true, blend: 'screen' }],
        grade: { shade: 1.1, tint: 'rgba(40,20,90,.2)' },
        layers: [
            { effect: 'scanlines', params: { color: '120,236,255' } },
            { effect: 'rain', params: { color: '190,170,255', wind: 0.24, len: 1.1 }, intensity: 0.8 },
            { effect: 'sparks', params: { color: '130,240,255', rate: 0.8, size: 0.85 }, intensity: 0.7 },
            { effect: 'motes', params: { color: '255,140,220', size: 0.55 }, intensity: 0.5 },
            { effect: 'bokeh', params: { colors: ['120,240,255', '255,120,220', '170,140,255'], count: 12, size: 1.1 }, intensity: 0.7 },
        ],
        keywords: [
            'киберпанк', 'кибер', 'хакер', 'неоновый город', 'неон', 'мегаполис', 'андроид', 'имплант',
            'cyberpunk', 'cyber', 'hacker', 'neon city', 'android', 'cyborg',
        ],
    },
    {
        id: 'gothic',
        name: 'Готика',
        icon: '🥀',
        sky: ['gothic', { id: 'overlay-gothic', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.3, tint: 'rgba(92,12,40,.2)' },
        layers: [
            { effect: 'roses', params: { count: 24, colors: ['196,26,48', '150,16,38', '226,60,76'] } },
            { effect: 'pulse', params: { color: '180,18,44', alpha: 0.07, rate: 0.1, y: 0.6, size: 1.5 } },
            { effect: 'crows', params: { alpha: 0.5, y: 0.18 } },
            { effect: 'mist', params: { color: '120,90,120' }, intensity: 0.6 },
            { effect: 'pointlight', params: { color: '255,120,140', x: 0.5, y: 0.1, size: 1.4, alpha: 0.14, flicker: 0.2, speed: 0.5 } },
        ],
        keywords: [
            'готик', 'готика', 'вампир', 'кровь', 'кровав', 'роза', 'розы', 'замок', 'склеп', 'гроб',
            'gothic', 'goth', 'vampire', 'vampir', 'blood', 'rose', 'castle', 'crypt',
        ],
    },
    {
        id: 'alice',
        name: 'Алиса',
        icon: '🃏',
        sky: ['alice', { id: 'overlay-alice', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.1, tint: 'rgba(70,48,130,.18)' },
        layers: [
            { effect: 'cards', params: { count: 14 } },
            { effect: 'butterflies', params: { count: 4, size: 0.9, speed: 0.9 } },
            { effect: 'bokeh', params: { colors: ['186,156,255', '255,168,214', '150,180,255'], count: 14, size: 1.05 }, intensity: 0.8 },
            { effect: 'motes', params: { color: '214,196,255', size: 0.6 }, intensity: 0.5 },
            { effect: 'mist', params: { color: '150,130,200' }, intensity: 0.35 },
        ],
        keywords: [
            'алиса', 'страна чудес', 'кролик', 'шляпник', 'чешир', 'карт', 'безумн', 'чаепит',
            'alice', 'wonderland', 'rabbit', 'hatter', 'cheshire', 'card', 'mad tea',
        ],
    },
    {
        id: 'kuro',
        name: 'Тёмный дворецкий',
        icon: '🕯',
        sky: ['kuro', { id: 'overlay-kuro', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.12, tint: 'rgba(26,38,78,.16)' },
        layers: [
            { effect: 'roses', params: { count: 16, colors: ['96,52,120', '68,40,96', '128,64,132'], blooms: 0.3 } },
            { effect: 'pointlight', params: { color: '255,196,132', x: 0.12, y: 0.94, size: 0.3, alpha: 0.3, flicker: 0.4, speed: 1 } },
            { effect: 'pointlight', params: { color: '255,196,132', x: 0.88, y: 0.94, size: 0.3, alpha: 0.3, flicker: 0.4, speed: 1.1 } },
            { effect: 'crows', params: { alpha: 0.45, y: 0.2 } },
            { effect: 'mist', params: { color: '120,140,190' }, intensity: 0.55 },
            { effect: 'motes', params: { color: '196,210,255', size: 0.6 }, intensity: 0.5 },
            { effect: 'embers', params: { color: '255,206,150', size: 0.5 }, intensity: 0.4 },
        ],
        keywords: [
            'тёмный дворецк', 'темный дворецк', 'дворецк', 'себастьян', 'викториан', 'особняк', 'фантомхайв',
            'kuroshitsuji', 'black butler', 'sebastian', 'victorian', 'manor',
        ],
    },
    {
        id: 'antiq',
        name: 'Античность',
        icon: '🏛',
        sky: ['antiq', { id: 'overlay-antiq', opacity: 0.9, overlay: true, blend: 'normal' }],
        grade: { shade: 0.35, tint: 'rgba(240,214,160,.14)' },
        layers: [
            { effect: 'rays', params: { color: '255,236,190', count: 6, strength: 1.1 } },
            { effect: 'dustlight', params: { color: '255,238,200', size: 0.9, reach: 240 } },
            { effect: 'motes', params: { color: '255,238,196', size: 0.7 }, intensity: 0.9 },
            { effect: 'shimmer', params: { color: '255,226,176' }, intensity: 0.8 },
            { effect: 'stars', params: { count: 90, color: '255,244,214' }, intensity: 0.55 },
        ],
        keywords: [
            'античн', 'античность', 'олимп', 'богин', 'божеств', 'грец', 'греческ', 'рим', 'мрамор', 'нимф',
            'antiq', 'antiquity', 'olympus', 'greek', 'roman', 'marble', 'divine', 'goddess',
        ],
    },
    {
        id: 'bloodmoon',
        name: 'Кровавая луна',
        icon: '🩸',
        sky: ['bloodmoon', { id: 'overlay-bloodmoon', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.12, tint: 'rgba(96,10,22,.22)' },
        layers: [
            { effect: 'bloodrain', params: { color: '204,34,46', wind: 0.2, len: 1.3 }, intensity: 0.8 },
            { effect: 'mist', params: { color: '112,24,34' }, intensity: 0.55 },
            { effect: 'embers', params: { color: '255,92,84', size: 0.6 }, intensity: 0.55 },
            { effect: 'crows', params: { alpha: 0.5, y: 0.18 } },
            { effect: 'motes', params: { color: '255,138,132', size: 0.55 }, intensity: 0.45 },
        ],
        keywords: [
            'кровавая луна', 'красная луна', 'луна крови', 'кровь', 'крови', 'кровав', 'багров',
            'blood moon', 'bloodmoon', 'red moon', 'crimson moon', 'blood rain',
        ],
    },
    {
        id: 'boloto',
        name: 'Ведьмино болото',
        icon: '🪷',
        sky: ['boloto', { id: 'overlay-boloto', opacity: 0.78, overlay: true, blend: 'screen' }],
        grade: { shade: 1.1, tint: 'rgba(20,58,40,.2)' },
        layers: [
            { effect: 'mist', params: { color: '102,148,116' }, intensity: 0.9 },
            { effect: 'groundm', params: { color: '86,124,96', level: 0.26 }, intensity: 0.8 },
            { effect: 'fireflies', params: { color: '198,255,150', count: 24 }, intensity: 0.9 },
            { effect: 'smoke', params: { color: '92,116,94', count: 8, rise: 0.55, wind: 0.12, alpha: 0.22, x: 0.5, spread: 0.4 }, intensity: 0.8 },
            { effect: 'motes', params: { color: '172,220,164', size: 0.6 }, intensity: 0.55 },
            { effect: 'crows', params: { alpha: 0.35, y: 0.2 } },
        ],
        keywords: [
            'болото', 'ведьм', 'топь', 'трясин', 'кикимор', 'русал', 'болотн',
            'swamp', 'bog', 'marsh', 'witch swamp', 'wetland',
        ],
    },
    {
        id: 'death',
        name: 'Смерть',
        icon: '🕯',
        sky: ['death', { id: 'overlay-death', opacity: 0.8, overlay: true, blend: 'screen' }],
        grade: { shade: 1.05, tint: 'rgba(50,68,92,.18)' },
        layers: [
            { effect: 'coldgrade', params: { strength: 1, cool: 1 }, intensity: 1 },
            { effect: 'ascend', params: { color: '216,228,255', count: 32, rate: 1, size: 1 }, intensity: 0.9 },
            { effect: 'mist', params: { color: '150,170,196' }, intensity: 0.85 },
            { effect: 'groundm', params: { color: '118,138,160', level: 0.24 }, intensity: 0.65 },
            { effect: 'dustlight', params: { color: '212,226,250', size: 0.8, reach: 220 }, intensity: 0.6 },
            { effect: 'cracks', params: { color: '208,222,246', count: 7, alpha: 0.85, size: 1 }, intensity: 0.9 },
        ],
        keywords: [
            'смерть', 'умер', 'погиб', 'кончин', 'прощан', 'загробн', 'смерт', 'последний вздох',
            'death', 'died', 'dead', 'passing', 'farewell', 'afterlife',
        ],
    },
    {
        id: 'psycho',
        name: 'Безумие',
        icon: '🧠',
        sky: ['psycho', { id: 'overlay-psycho', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.22, tint: 'rgba(54,34,110,.22)' },
        layers: [
            { effect: 'tunnel', params: { color: '10,5,20', bpm: 56, depth: 1 }, intensity: 1 },
            { effect: 'scrawl', params: { color: '214,224,255', every: 2.2, size: 1 }, intensity: 1 },
            { effect: 'smoke', params: { color: '88,78,140', count: 10, rise: 0.4, wind: 0.12, alpha: 0.22, x: 0.5, spread: 0.42 }, intensity: 0.85 },
            { effect: 'pulse', params: { color: '120,80,200', alpha: 0.06, rate: 0.12, y: 0.55, size: 1.6 }, intensity: 0.9 },
            { effect: 'motes', params: { color: '170,160,255', size: 0.5 }, intensity: 0.35 },
            { effect: 'eyes', params: { color: '196,186,255', alpha: 0.55, every: [12, 26] }, intensity: 0.7 },
        ],
        keywords: [
            'безумие', 'безумен', 'сумасшеств', 'галлюцинац', 'помешательств', 'психоз', 'шизофрен', 'умопомрач',
            'madness', 'insane', 'insanity', 'hallucinat', 'psycho', 'crazy', 'delirium',
        ],
    },
    {
        id: 'ruine',
        name: 'Руины',
        icon: '🏚',
        sky: ['ruine', { id: 'overlay-ruine', opacity: 0.82, overlay: true, blend: 'screen' }],
        grade: { shade: 1.06, tint: 'rgba(76,82,86,.18)' },
        layers: [
            { effect: 'dustlight', params: { color: '214,212,194', size: 0.9, reach: 240 }, intensity: 0.7 },
            { effect: 'duststorm', params: { color: '186,178,158', wind: 0.7, density: 0.35, alpha: 0.2 }, intensity: 0.75 },
            { effect: 'ash', params: { color: '184,180,170' }, intensity: 0.55 },
            { effect: 'motes', params: { color: '220,214,196', size: 0.7 }, intensity: 0.7 },
            { effect: 'mist', params: { color: '146,152,152' }, intensity: 0.5 },
            { effect: 'crows', params: { alpha: 0.45, y: 0.18 } },
            { effect: 'groundm', params: { color: '132,132,122', level: 0.22 }, intensity: 0.55 },
        ],
        keywords: [
            'руин', 'заброш', 'заброшен', 'развалин', 'разрух', 'пустош', 'старый дом',
            'abandoned', 'ruins', 'ruin', 'derelict', 'decay',
        ],
    },
    {
        id: 'postapocalipse',
        name: 'Постапокалипсис',
        icon: '☢️',
        sky: ['postapocalipse', { id: 'overlay-postapocalipse', opacity: 0.85, overlay: true, blend: 'screen' }],
        grade: { shade: 1.08, tint: 'rgba(96,66,36,.2)' },
        layers: [
            { effect: 'ash', params: { color: '186,176,160' }, intensity: 0.75 },
            { effect: 'smoke', params: { color: '124,110,96', count: 12, rise: 0.7, wind: 0.16, alpha: 0.24, x: 0.5, spread: 0.42 }, intensity: 0.9 },
            { effect: 'duststorm', params: { color: '206,176,128', wind: 1, density: 0.5, alpha: 0.24 }, intensity: 0.8 },
            { effect: 'embers', params: { color: '255,140,80', size: 0.55 }, intensity: 0.4 },
            { effect: 'motes', params: { color: '230,200,160', size: 0.55 }, intensity: 0.5 },
        ],
        keywords: [
            'постапокалипсис', 'постапок', 'апокалипсис', 'пустош', 'выживш', 'конец света', 'радиац', 'мутант',
            'postapocalipse', 'post-apocalyptic', 'apocalypse', 'wasteland', 'fallout',
        ],
    },
    {
        id: 'rococo',
        name: 'Бал · Рококо',
        icon: '🎭',
        sky: ['rococo', { id: 'overlay-rococo', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 0.95, tint: 'rgba(140,96,44,.16)' },
        layers: [
            { effect: 'bokeh', params: { colors: ['255,214,150', '255,190,120', '255,236,190'], count: 18, size: 1.1 }, intensity: 0.8 },
            { effect: 'dustlight', params: { color: '255,224,170', size: 0.9, reach: 240 }, intensity: 0.7 },
            { effect: 'motes', params: { color: '255,226,170', size: 0.7 }, intensity: 0.8 },
            { effect: 'shimmer', params: { color: '255,214,150' }, intensity: 0.6 },
            { effect: 'rays', params: { color: '255,226,170', count: 5, strength: 0.8 }, intensity: 0.7 },
            { effect: 'pulse', params: { color: '255,196,140', alpha: 0.05, rate: 0.07, y: 0.5, size: 1.5 }, intensity: 0.8 },
        ],
        keywords: [
            'бал', 'рококо', 'маскарад', 'светск', 'аристократ', 'дворян', 'придворн',
            'rococo', 'ball', 'masquerade', 'aristocrat', 'court',
        ],
    },
    {
        id: 'youkai',
        name: 'Адская девочка',
        icon: '👹',
        sky: ['youkai', { id: 'overlay-lyckoris', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.08, tint: 'rgba(74,14,42,.18)' },
        layers: [
            { effect: 'onibi', params: { size: 1, count: 3, speed: 1.35, every: 1.2, life: 4.6, opacity: 0.8 }, intensity: 1 },
            { effect: 'mist', params: { color: '86,96,150' }, intensity: 0.55 },
            { effect: 'groundm', params: { color: '74,80,130', level: 0.22 }, intensity: 0.6 },
            { effect: 'smoke', params: { color: '80,70,120', count: 8, rise: 0.5, wind: 0.1, alpha: 0.2, x: 0.5, spread: 0.45 }, intensity: 0.7 },
            { effect: 'leaves', params: { shape: 'petal', colors: ['196,24,48', '150,16,36', '228,52,64'], size: 0.8, count: 18, wind: 0.55 }, intensity: 0.75 },
            { effect: 'embers', params: { color: '120,220,255', size: 0.55 }, intensity: 0.45 },
            { effect: 'motes', params: { color: '150,210,255', size: 0.55 }, intensity: 0.45 },
            { effect: 'eyes', params: { color: '255,110,80', alpha: 0.45, every: [18, 38] }, intensity: 0.5 },
        ],
        keywords: [
            'адская девочка', 'адская', 'ёкай', 'ёкаи', 'екай', 'екаи', 'япон', 'демон', 'демонологи',
            'ликорис', 'ликорисы', 'хиганбана', 'красная лилия', 'дух', 'духи', 'проклят', 'юкай', 'юреи',
            'youkai', 'yokai', 'japanese', 'demon', 'lycoris', 'higanbana', 'spirit',
        ],
    },
    {
        id: 'teatr',
        name: 'Театр',
        icon: '🎭',
        sky: ['teatr', { id: 'overlay-teatr', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.06, tint: 'rgba(128,48,24,.16)' },
        layers: [
            { effect: 'dustlight', params: { color: '255,214,158', size: 0.9, reach: 230 }, intensity: 0.8 },
            { effect: 'rays', params: { color: '255,226,176', count: 4, strength: 0.9 }, intensity: 0.6 },
            { effect: 'bokeh', params: { colors: ['255,214,150', '255,178,110', '255,236,190'], count: 16, size: 1.05 }, intensity: 0.65 },
            { effect: 'motes', params: { color: '255,222,170', size: 0.65 }, intensity: 0.7 },
            { effect: 'embers', params: { color: '255,190,120', size: 0.5 }, intensity: 0.4 },
            { effect: 'pointlight', params: { color: '255,170,100', x: 0.5, y: 0.98, size: 1.2, alpha: 0.18, flicker: 0.25, speed: 0.6 }, intensity: 0.8 },
            { effect: 'mist', params: { color: '132,88,80' }, intensity: 0.3 },
        ],
        sounds: [
            { id: 'crowd', volume: 0.4 },
            { id: 'clock', volume: 0.24 },
            { id: 'bright_bell', volume: 0.14 },
        ],
        keywords: [
            'театр', 'премьер', 'спектакл', 'пьес', 'занавес', 'портьер', 'подмостк', 'актёр', 'актер',
            'драм', 'оперн', 'theatre', 'theater', 'curtain', 'premiere', 'drama', 'stage play',
        ],
    },
    {
        id: 'lunapark',
        name: 'Луна-парк',
        icon: '🎡',
        sky: ['lunapark', { id: 'overlay-lunapark', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.03, tint: 'rgba(56,32,96,.14)' },
        layers: [
            { effect: 'bokeh', params: { colors: ['255,206,130', '255,170,100', '255,236,190', '170,150,255'], count: 18, size: 1.1 }, intensity: 0.8 },
            { effect: 'fireflies', params: { color: '255,226,150', count: 18 }, intensity: 0.8 },
            { effect: 'fireworks', params: { colors: ['255,206,130', '255,130,160', '170,150,255', '140,200,255'], rate: 0.35, size: 0.85, burst: 28 }, intensity: 0.55 },
            { effect: 'motes', params: { color: '255,224,170', size: 0.6 }, intensity: 0.6 },
            { effect: 'mist', params: { color: '104,96,170' }, intensity: 0.3 },
            { effect: 'pulse', params: { color: '255,190,120', alpha: 0.045, rate: 0.06, y: 0.72, size: 1.6 }, intensity: 0.6 },
        ],
        sounds: [
            { id: 'musicbox', volume: 0.42 },
            { id: 'crickets', volume: 0.32 },
            { id: 'chimes', volume: 0.22 },
            { id: 'wind_chimes', volume: 0.2 },
        ],
        keywords: [
            'луна-парк', 'лунапарк', 'парк развлечен', 'аттракцион', 'карусел', 'колесо обозрен', 'ярмарк',
            'гирлянд', 'флажк', 'amusement park', 'lunapark', 'fairground', 'carnival', 'carousel',
            'ferris wheel', 'roller coaster',
        ],
    },
    {
        id: 'maskarad',
        name: 'Венецианский маскарад',
        icon: '🦚',
        sky: ['maskarad', { id: 'overlay-maskarad', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.06, tint: 'rgba(36,86,72,.14)' },
        layers: [
            { effect: 'bokeh', params: { colors: ['255,214,150', '150,206,170', '255,190,110', '120,190,170'], count: 16, size: 1.1 }, intensity: 0.75 },
            { effect: 'dustlight', params: { color: '255,224,170', size: 0.9, reach: 240 }, intensity: 0.7 },
            { effect: 'motes', params: { color: '255,226,170', size: 0.65 }, intensity: 0.7 },
            { effect: 'shimmer', params: { color: '255,214,150' }, intensity: 0.45 },
            { effect: 'eyes', params: { color: '140,230,200', alpha: 0.4 }, intensity: 0.5 },
            { effect: 'pulse', params: { color: '172,206,160', alpha: 0.05, rate: 0.06, y: 0.3, size: 1.4 }, intensity: 0.6 },
            { effect: 'mist', params: { color: '80,120,110' }, intensity: 0.3 },
        ],
        sounds: [
            { id: 'chimes', volume: 0.32 },
            { id: 'crowd', volume: 0.28 },
            { id: 'clock', volume: 0.2 },
            { id: 'wind_chimes', volume: 0.22 },
            { id: 'singing_bowl', volume: 0.18 },
        ],
        keywords: [
            'маскарад', 'венеци', 'маск', 'павлин', 'перья', 'барокко', 'тайн', 'интриг', 'бал-маскарад',
            'masquerade', 'venetian', 'peacock', 'feather', 'baroque', 'masked ball',
        ],
    },
    {
        id: 'circus',
        name: 'Цирк',
        icon: '🎪',
        sky: ['circus', { id: 'overlay-circus', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.05, tint: 'rgba(150,50,30,.16)' },
        layers: [
            { effect: 'confetti', params: { count: 44 }, intensity: 0.75 },
            { effect: 'bokeh', params: { colors: ['255,206,130', '255,170,120', '255,236,190', '255,120,110'], count: 16, size: 1.05 }, intensity: 0.7 },
            { effect: 'dustlight', params: { color: '255,226,180', size: 0.9, reach: 230 }, intensity: 0.7 },
            { effect: 'motes', params: { color: '255,224,170', size: 0.6 }, intensity: 0.65 },
            { effect: 'pointlight', params: { color: '255,190,120', x: 0.5, y: 0.96, size: 1.1, alpha: 0.2, flicker: 0.3, speed: 0.8 }, intensity: 0.8 },
            { effect: 'pulse', params: { color: '255,190,130', alpha: 0.05, rate: 0.08, y: 0.55, size: 1.5 }, intensity: 0.6 },
            { effect: 'smoke', params: { color: '140,110,100', count: 6, rise: 0.5, wind: 0.1, alpha: 0.18, x: 0.5, spread: 0.45 }, intensity: 0.5 },
        ],
        sounds: [
            { id: 'carousel', volume: 0.46 },
            { id: 'crowd', volume: 0.34 },
            { id: 'wind_chimes', volume: 0.22 },
        ],
        keywords: [
            'цирк', 'циркач', 'клоун', 'акробат', 'шатёр', 'шатер', 'арена', 'манеж', 'представлен',
            'дрессировщик', 'circus', 'clown', 'acrobat', 'big top', 'ringmaster',
        ],
    },
    /* ---- 0.18.0: Магнолия, лесная романтика, искусство, музыка,
     * воздушная гимнастика, фигурное катание, таверна и БДСМ ---- */
    {
        id: 'magnolia',
        name: 'Городок Магнолия',
        icon: '🌸',
        sky: ['magnolia', { id: 'overlay-magnolia', opacity: 0.93, overlay: true, blend: 'normal' }, { id: 'candlelight', opacity: 0.18 }],
        grade: { shade: 0.9, tint: 'rgba(150,86,40,.12)' },
        layers: [
            { effect: 'bokeh', params: { colors: ['255,214,150', '255,180,196', '255,232,190'], count: 16, size: 1.0 }, intensity: 0.7 },
            { effect: 'leaves', params: { shape: 'petal', size: 0.8, count: 18, wind: 0.35, colors: ['255,228,236', '246,190,206', '255,244,222'] }, intensity: 0.7 },
            { effect: 'butterflies', params: { count: 3, size: 0.8, speed: 0.8 }, intensity: 0.6 },
            { effect: 'dustlight', params: { color: '255,226,180', size: 0.9, reach: 230 }, intensity: 0.75 },
            { effect: 'motes', params: { color: '255,230,190', size: 0.65 }, intensity: 0.65 },
            { effect: 'shimmer', params: { color: '255,214,150' }, intensity: 0.45 },
            { effect: 'pulse', params: { color: '255,196,150', alpha: 0.04, rate: 0.05, y: 0.55, size: 1.4 }, intensity: 0.5 },
        ],
        sounds: [
            { id: 'forest_birds', volume: 0.42 },
            { id: 'wind_chimes', volume: 0.34 },
            { id: 'shop_bell', volume: 0.24 },
            { id: 'celesta_chime', volume: 0.24 },
            { id: 'crowd', volume: 0.16 },
            { id: 'chimes', volume: 0.14 },
        ],
        keywords: [
            'магнолия', 'магнолии', 'магнолией', 'магнолию', 'городок магнолия', 'магнолия-городок',
            'мир магнолии', 'магнолія', 'магнолії', 'магнолія-містечко',
            'городок', 'улочка', 'улочк', 'брусчатк', 'флажк', 'гирлянд', 'летний город', 'тёплый город',
            'уютный город', 'маленький город', 'провинциальн', 'летняя ярмарка',
            'magnolia', 'magnolia town', 'small town', 'town square', 'market street', 'bunting',
            'cobblestone', 'summer town', 'cozy town',
        ],
    },
    {
        id: 'forest_romance',
        name: 'Лесная романтика',
        icon: '🌿',
        sky: ['forest_romance', { id: 'overlay-forest', opacity: 0.94, overlay: true, blend: 'normal' }, { id: 'candlelight', opacity: 0.16 }],
        grade: { shade: 0.9, tint: 'rgba(66,92,40,.14)' },
        layers: [
            { effect: 'bokeh', params: { colors: ['255,228,160', '190,240,160', '255,214,180'], count: 14, size: 1.05 }, intensity: 0.65 },
            { effect: 'fireflies', params: { color: '232,255,170', count: 22 }, intensity: 0.75 },
            { effect: 'leaves', params: { shape: 'leaf', size: 0.8, count: 22, wind: 0.35, colors: ['124,186,104', '92,158,82', '180,204,120', '230,220,140'] }, intensity: 0.65 },
            { effect: 'butterflies', params: { count: 3, size: 0.85, speed: 0.8 }, intensity: 0.6 },
            { effect: 'dustlight', params: { color: '255,238,190', size: 0.9, reach: 240 }, intensity: 0.75 },
            { effect: 'motes', params: { color: '244,236,190', size: 0.65 }, intensity: 0.65 },
            { effect: 'mist', params: { color: '180,206,170' }, intensity: 0.3 },
        ],
        sounds: [
            { id: 'forest_birds', volume: 0.48 },
            { id: 'wind_chimes', volume: 0.34 },
            { id: 'wind', volume: 0.18 },
            { id: 'crickets', volume: 0.16 },
            { id: 'celesta_chime', volume: 0.16 },
        ],
        keywords: [
            'лесная романтика', 'романтический лес', 'романтичном лесу', 'романтического леса', 'романтика леса',
            'романтичное свидание в лесу', 'лесное свидание', 'лесная прогулка', 'лесная поляна', 'лесная тропа',
            'лесная троп', 'лесной пейзаж', 'весенний лес', 'утренний лес', 'солнечная поляна', 'поляна в лесу',
            'лесная сказка', 'лес и романтика', 'романтик', 'романтика', 'романтичн', 'лесная', 'лесн', 'лес', 'поляна',
            'forest romance', 'romantic forest', 'woodland', 'forest glade', 'forest walk', 'spring forest',
            'sunlit forest', 'forest', 'woods',
            'ліс', 'лісова', 'лісова романтика', 'романтичний ліс', 'романтичні',
            'skog', 'skogsromantik', 'romantisk skog', 'glänta',
        ],
    },
    {
        id: 'draw',
        name: 'Искусство',
        icon: '🎨',
        sky: ['draw', { id: 'overlay-draw', opacity: 0.95, overlay: true, blend: 'normal' }, { id: 'candlelight', opacity: 0.16 }],
        grade: { shade: 0.96, tint: 'rgba(120,88,56,.12)' },
        layers: [
            { effect: 'dustlight', params: { color: '255,236,200', size: 0.9, reach: 230 }, intensity: 0.8 },
            { effect: 'rays', params: { color: '255,232,196', count: 4, strength: 0.8 }, intensity: 0.55 },
            { effect: 'bokeh', params: { colors: ['255,222,170', '230,206,160', '255,240,210'], count: 12, size: 1.0 }, intensity: 0.6 },
            { effect: 'motes', params: { color: '255,238,206', size: 0.6 }, intensity: 0.7 },
            { effect: 'shimmer', params: { color: '255,224,176' }, intensity: 0.4 },
            { effect: 'pulse', params: { color: '255,210,160', alpha: 0.04, rate: 0.05, y: 0.55, size: 1.4 }, intensity: 0.5 },
        ],
        sounds: [
            { id: 'singing_bowl', volume: 0.26 },
            { id: 'celesta_chime', volume: 0.24 },
            { id: 'clock', volume: 0.18 },
            { id: 'wind', volume: 0.08 },
        ],
        keywords: [
            'искусство', 'искусств', 'рисование', 'рисован', 'рисунок', 'рисунк', 'художник', 'художествен',
            'мольберт', 'кисточк', 'кисти', 'краски', 'краск', 'палитра', 'холст', 'картина', 'картины', 'картин',
            'галерея', 'галере', 'скетч', 'этюд', 'арт-студия', 'арт студия', 'мастерская художника', 'живопис',
            'портрет', 'скульптур', 'творческая мастерская',
            'art', 'artist', 'painting', 'draw', 'drawing', 'sketch', 'palette', 'canvas', 'brush', 'studio', 'gallery',
            'fine art', 'portrait',
            'мистецтво', 'малювання', 'картина', 'художник', 'мольберт', 'пензл', 'палітра',
            'konst', 'målning', 'ritning', 'konstnär', 'palett', 'staffli', 'tavla',
        ],
    },
    {
        id: 'music',
        name: 'Музыка',
        icon: '🎼',
        sky: ['music', { id: 'overlay-music', opacity: 0.95, overlay: true, blend: 'normal' }, { id: 'candlelight', opacity: 0.2 }],
        grade: { shade: 1.02, tint: 'rgba(110,50,50,.14)' },
        layers: [
            { effect: 'bokeh', params: { colors: ['255,214,150', '255,176,140', '230,150,200', '255,236,190'], count: 16, size: 1.05 }, intensity: 0.75 },
            { effect: 'shimmer', params: { color: '255,214,160' }, intensity: 0.6 },
            { effect: 'dustlight', params: { color: '255,224,180', size: 0.9, reach: 230 }, intensity: 0.75 },
            { effect: 'motes', params: { color: '255,222,186', size: 0.6 }, intensity: 0.7 },
            { effect: 'leak', params: { color: '255,214,160', alpha: 0.06 } },
            { effect: 'pulse', params: { color: '255,190,130', alpha: 0.05, rate: 0.06, y: 0.5, size: 1.4 }, intensity: 0.6 },
        ],
        sounds: [
            { id: 'music_box_chime', volume: 0.4 },
            { id: 'celesta_chime', volume: 0.26 },
            { id: 'wind_chimes', volume: 0.26 },
            { id: 'singing_bowl', volume: 0.2 },
        ],
        keywords: [
            'музыка', 'музык', 'музыкальн', 'музыкант', 'мелодия', 'мелоди', 'песня', 'песн', 'композиц',
            'концерт', 'оркестр', 'скрипка', 'скрипк', 'арфа', 'арф', 'пианино', 'рояль', 'ноты', 'нотн',
            'гитара', 'гитар', 'виолончель', 'виолончел', 'саксофон', 'джаз', 'рок-группа', 'хор',
            'опера', 'соната', 'симфония', 'пюпитр',
            'music', 'musician', 'melody', 'song', 'concert', 'orchestra', 'violin', 'harp', 'piano', 'notes',
            'guitar', 'cello', 'saxophone', 'jazz', 'band', 'choir', 'sonata', 'symphony',
            'музика', 'музикант', 'пісня', 'мелодія', 'концерт', 'скрипка', 'арфа', 'фортепіано', 'гітара', 'ноти',
            'musik', 'musiker', 'melodi', 'sång', 'konsert', 'orkester', 'fiol', 'harpa', 'piano', 'gitarr', 'noter',
        ],
    },
    {
        id: 'up',
        name: 'Воздушная гимнастика',
        icon: '🤸',
        sky: ['up', { id: 'overlay-up', opacity: 0.95, overlay: true, blend: 'normal' }, { id: 'candlelight', opacity: 0.2 }],
        grade: { shade: 1.0, tint: 'rgba(130,40,40,.14)' },
        layers: [
            { effect: 'dustlight', params: { color: '255,244,224', size: 0.9, reach: 240 }, intensity: 0.85 },
            { effect: 'rays', params: { color: '255,240,214', count: 4, strength: 0.9 }, intensity: 0.6 },
            { effect: 'bokeh', params: { colors: ['255,238,214', '255,206,190', '255,214,150'], count: 12, size: 0.95 }, intensity: 0.6 },
            { effect: 'motes', params: { color: '255,236,216', size: 0.55 }, intensity: 0.7 },
            { effect: 'shimmer', params: { color: '255,232,210' }, intensity: 0.5 },
            { effect: 'pulse', params: { color: '255,214,190', alpha: 0.04, rate: 0.07, y: 0.45, size: 1.4 }, intensity: 0.55 },
        ],
        sounds: [
            { id: 'shine_chime', volume: 0.34 },
            { id: 'wind_chimes', volume: 0.28 },
            { id: 'celesta_chime', volume: 0.24 },
            { id: 'crowd', volume: 0.16 },
            { id: 'musicbox', volume: 0.14 },
        ],
        keywords: [
            'воздушная гимнастика', 'воздушной гимнастики', 'воздушную гимнастику', 'воздушная гимнастка',
            'воздушные полотна', 'воздушное полотно', 'воздушное кольцо', 'воздушные гимнасты', 'воздушная акробатика',
            'гимнастика', 'гимнастик', 'гимнастка', 'гимнаст', 'акробатика', 'акробат', 'растяжка', 'шпагат', 'пилон',
            'aerial gymnastics', 'aerial', 'gymnastics', 'aerial silks', 'aerial hoop', 'silks', 'hoop', 'acrobatics', 'acrobat',
            'повітряна гімнастика', 'гімнастика', 'гімнастка', 'повітряні полотна', 'повітряне кільце', 'повітряна акробатика',
            'luftgymnastik', 'gymnastik', 'luftakrobatik', 'akrobatik', 'gymnast',
        ],
    },
    {
        id: 'ice',
        name: 'Фигурное катание',
        icon: '⛸️',
        sky: ['ice', { id: 'overlay-ice', opacity: 0.92, overlay: true, blend: 'normal' }],
        grade: { shade: 0.92, tint: 'rgba(80,120,170,.16)' },
        layers: [
            { effect: 'snow', params: { size: 0.55, wind: 0.08 }, intensity: 0.55 },
            { effect: 'bokeh', params: { colors: ['220,238,255', '180,220,255', '255,255,255'], count: 14, size: 1.05 }, intensity: 0.6 },
            { effect: 'shimmer', params: { color: '200,230,255' }, intensity: 0.7 },
            { effect: 'motes', params: { color: '210,232,255', size: 0.6 }, intensity: 0.7 },
            { effect: 'dustlight', params: { color: '210,232,255', size: 0.8, reach: 220 }, intensity: 0.7 },
            { effect: 'rays', params: { color: '210,235,255', count: 4, strength: 0.7 }, intensity: 0.4 },
        ],
        sounds: [
            { id: 'shine_chime', volume: 0.34 },
            { id: 'celesta_chime', volume: 0.24 },
            { id: 'wind_chimes', volume: 0.24 },
            { id: 'wind', volume: 0.22 },
            { id: 'musicbox', volume: 0.14 },
        ],
        keywords: [
            'фигурное катание', 'фигурного катания', 'фигурному катанию', 'фигурным катанием', 'фигурном катании',
            'фигурн', 'катани', 'каток', 'катк', 'коньк', 'коньки', 'конькобеж', 'фигурист', 'фигуристк',
            'ледов', 'ледок', 'льдин', 'ледяной', 'ледяное', 'на льду', 'лёд', 'лед',
            'figure skating', 'ice skating', 'skating', 'skater', 'skate', 'rink', 'ice rink', 'ice show', 'ice',
            'фігурне катання', 'фігурного катання', 'фігурному катанню', 'ковзани', 'ковзанка', 'каток', 'льод',
            'льодовий', 'фігурист', 'катання',
            'konståkning', 'skridskor', 'skridskoåkning', 'skridsko', 'isbana', 'skridskobana', 'isar',
        ],
    },
    {
        id: 'taverna',
        name: 'Просто таверна',
        icon: '🍻',
        sky: ['taverna', { id: 'overlay-taverna', opacity: 0.95, overlay: true, blend: 'normal' }, { id: 'candlelight', opacity: 0.28 }],
        grade: { shade: 1.04, tint: 'rgba(96,52,26,.16)' },
        layers: [
            { effect: 'pointlight', params: { color: '255,188,110', x: 0.12, y: 0.17, size: 0.28, alpha: 0.5, flicker: 0.35, speed: 0.9 } },
            { effect: 'pointlight', params: { color: '255,188,110', x: 0.88, y: 0.17, size: 0.28, alpha: 0.5, flicker: 0.35, speed: 0.8 } },
            { effect: 'embers', params: { color: '255,176,96', size: 0.6 }, intensity: 0.5 },
            { effect: 'dustlight', params: { color: '255,214,160', size: 0.85, reach: 220 }, intensity: 0.75 },
            { effect: 'motes', params: { color: '255,210,160', size: 0.6 }, intensity: 0.65 },
            { effect: 'smoke', params: { color: '120,96,80', count: 5, rise: 0.45, wind: 0.08, alpha: 0.14, x: 0.5, spread: 0.45 }, intensity: 0.4 },
            { effect: 'bokeh', params: { colors: ['255,204,140', '255,176,110', '255,230,190'], count: 10, size: 0.95 }, intensity: 0.55 },
        ],
        sounds: [
            { id: 'hearth', volume: 0.42 },
            { id: 'tavern_tune', volume: 0.28 },
            { id: 'crowd', volume: 0.22 },
            { id: 'clock', volume: 0.14 },
            { id: 'fire', volume: 0.16 },
        ],
        keywords: [
            'таверна', 'таверне', 'таверну', 'таверны', 'таверной', 'таверн', 'трактир', 'трактирн', 'паб',
            'корчма', 'корчм', 'пивная', 'пивн', 'кружка эля', 'кружку эля', 'медовуха', 'просто таверна',
            'уютная таверна', 'деревенская таверна', 'постоялый двор',
            'tavern', 'inn', 'pub', 'ale', 'beer', 'dnd tavern', 'fantasy tavern', 'cozy tavern',
            'taverna', 'krog', 'värdshus',
        ],
    },
    {
        id: 'bdsm',
        name: 'БДСМ',
        icon: '⛓️',
        sky: ['bdsm', { id: 'overlay-bdsm', opacity: 0.95, overlay: true, blend: 'normal' }],
        grade: { shade: 1.2, tint: 'rgba(84,14,26,.22)' },
        layers: [
            { effect: 'smoke', params: { color: '96,28,40', count: 7, rise: 0.4, wind: 0.05, alpha: 0.18, x: 0.5, spread: 0.5 }, intensity: 0.6 },
            { effect: 'pulse', params: { color: '190,26,44', alpha: 0.07, rate: 0.1, y: 0.62, size: 1.5 }, intensity: 0.7 },
            { effect: 'embers', params: { color: '255,84,72', size: 0.55 }, intensity: 0.3 },
            { effect: 'motes', params: { color: '255,150,130', size: 0.55 }, intensity: 0.4 },
            { effect: 'shimmer', params: { color: '210,70,90' }, intensity: 0.35 },
            { effect: 'pointlight', params: { color: '200,40,50', y: 0.92, size: 0.8, alpha: 0.18, flicker: 0.15, speed: 0.5 }, intensity: 0.7 },
        ],
        sounds: [
            { id: 'heartbeat', volume: 0.3 },
            { id: 'hearth', volume: 0.26 },
            { id: 'singing_bowl', volume: 0.22 },
            { id: 'fire', volume: 0.12 },
        ],
        keywords: [
            'бдсм', 'bdsm', 'бонд', 'bondage', 'бондэдж', 'доминир', 'доминан', 'доминант', 'подчин', 'сабмисс',
            'мазох', 'садизм', 'кандал', 'наручник', 'плетк', 'хлыст', 'ошейник', 'шибари', 'госпож',
            'kink', 'kinky', 'domination', 'dominant', 'submission', 'submissive', 'sadism', 'masochism',
            'cuffs', 'collar', 'whip', 'shibari', 'leash', 'бдсм-клуб', 'бдсм-игра', 'бдсм-сессия',
            'домінування', 'підкорення', 'наручники', 'батіг', 'домінант', 'сабміс',
            'dominans', 'underkastelse', 'handbojor', 'piska', 'halsband',
        ],
    },
];

export const SCENE_BY_ID = new Map(SCENES.map((s) => [s.id, s]));

export const normText = (v) => String(v ?? '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

/* Допустимые окончания после основы-ключевого слова. Нужны, чтобы «лес» ловил
   «лесной/леса», но не «лестницу»; «парк» — «парке», но не «паркет»;
   «дворец» — «дворец», но не «дворецкий» (его ловит ключ «дворецк»). */
const WORD_ENDINGS = new Set([
    '', 'а', 'я', 'у', 'ю', 'е', 'и', 'ы', 'ь', 'о',
    'ом', 'ем', 'ой', 'ей', 'ою', 'ею', 'ам', 'ям', 'ах', 'ях', 'ов', 'ев',
    'ий', 'ый', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ую', 'юю',
    'ого', 'его', 'ому', 'ему', 'ым', 'им', 'ых', 'их', 'ыми', 'ими',
    'ная', 'ное', 'ные', 'ный', 'ного', 'ному', 'ным', 'ными', 'ных',
    'ская', 'ское', 'ские', 'ский', 'ской', 'скую', 'ского',
    'овая', 'овое', 'овые', 'овый', 'ового', 'овому', 'овым', 'овыми', 'овых',
    'евая', 'евое', 'евые', 'евый', 'евого', 'евому', 'евым', 'евыми', 'евых',
    'ник', 'ника', 'нику', 'ником', 'нике', 'ники', 'ников', 'никам', 'никами',
    'иями', 'ями', 'ами',
]);

const WORD_RE = /[a-zа-я0-9]+/gi;

function wordMatches(word, k) {
    if (word === k) return true;
    if (!word.startsWith(k)) return false;
    return WORD_ENDINGS.has(word.slice(k.length));
}

/** Индекс первого вхождения ключевого слова (по границе слова) или -1. */
function keywordIndexIn(low, words, kw) {
    if (!kw) return -1;
    const wordLike = /^[a-zа-я0-9]+$/i.test(kw);
    if (!wordLike) {
        let at = low.indexOf(kw);
        while (at >= 0) {
            // Фраза-основа: начало — по границе слова, окончание может продолжаться
            // («день рождени» → «день рождения», «луна-парк» → «луна-парке»).
            const before = at === 0 ? '' : low[at - 1];
            if (!/[a-zа-я0-9]/i.test(before)) return at;
            at = low.indexOf(kw, at + 1);
        }
        return -1;
    }
    for (const w of words) {
        if (wordMatches(w.word, kw)) return w.index;
    }
    return -1;
}

/** Совпадение ключевого слова с текстом по границе слова. */
export function keywordHit(text, keyword) {
    const low = normText(text);
    const kw = normText(keyword);
    if (!low || !kw) return false;
    const words = [];
    WORD_RE.lastIndex = 0;
    let m;
    while ((m = WORD_RE.exec(low))) words.push({ word: m[0], index: m.index });
    return keywordIndexIn(low, words, kw) >= 0;
}

/**
 * Оценки всех сцен по тексту: Map<sceneId, score>.
 * Слово в начале текста весит чуть больше; длинные ключи — больше коротких.
 */
export function scoreScenesText(text) {
    const out = new Map();
    const low = normText(text);
    if (!low) return out;
    const words = [];
    WORD_RE.lastIndex = 0;
    let m;
    while ((m = WORD_RE.exec(low))) words.push({ word: m[0], index: m.index });
    if (!words.length) return out;

    for (const scene of SCENES) {
        let score = 0;
        for (const raw of scene.keywords || []) {
            const kw = normText(raw);
            if (!kw) continue;
            const wordLike = /^[a-zа-я0-9]+$/i.test(kw);
            if (wordLike) {
                for (const w of words) {
                    if (w.word === kw || wordMatches(w.word, kw)) {
                        score += kw.length * (w.index < 40 ? 1.2 : 1);
                    }
                }
            } else {
                let at = low.indexOf(kw);
                while (at >= 0) {
                    const before = at === 0 ? '' : low[at - 1];
                    if (!/[a-zа-я0-9]/i.test(before)) {
                        score += kw.length * (at < 40 ? 1.2 : 1);
                    }
                    at = low.indexOf(kw, at + kw.length);
                }
            }
        }
        if (score > 0) out.set(scene.id, score);
    }
    return out;
}

/** «Ночной лес, дождь» -> сцена, у которой больше всего совпавших слов. */
export function matchScene(text) {
    if (!text) return null;
    const scores = scoreScenesText(text);
    let best = null;
    let bestScore = 0;
    for (const scene of SCENES) {
        const score = scores.get(scene.id) || 0;
        if (score > bestScore) {
            bestScore = score;
            best = scene;
        }
    }
    return best;
}

export function findScene(name) {
    if (!name) return null;
    const key = String(name).trim().toLowerCase();
    if (SCENE_BY_ID.has(key)) return SCENE_BY_ID.get(key);
    const byName = SCENES.find((s) => s.name.toLowerCase() === key);
    if (byName) return byName;
    const byIdPrefix = SCENES.find((s) => s.id.startsWith(key) || s.name.toLowerCase().includes(key));
    return byIdPrefix || matchScene(key);
}

export const OFF_RE = /^(off|none|clear|stop|выкл|выключ|выключить|стоп|нет|ничего|0|убрать)$/;
