/*
 * Звук Magic Aura: синтезированные атмосферы + CC0-сэмплы через Web Audio API.
 *
 * Дождь, ветер, огонь, прибой, сверчки, гул зала, часы, сердцебиение,
 * шкатулка, карусель и колокольчики собираются из шумовых буферов, фильтров,
 * осцилляторов и огибающих. Рядом живут настоящие сэмплы из sounds/:
 * уютный лес, мягкий дождь, треск очага, таверная мелодия и хрустальные
 * колокольчики (Qvantor, TinyWorlds, Kresiek, Spring Spring — CC0).
 *
 * Звук — свойство сцены: scene.sounds = [{ id: 'rain', volume: 0.6 }, ...].
 * Движок умеет плавно включать/выключать слои, менять громкость на лету,
 * держать master-громкость, играть короткие UI-звуки и отдавать состояние
 * для микшера и тестов.
 */
import { clamp } from './engine.js';

export const SOUND_GROUPS = [
    ['weather', 'Погода'],
    ['nature', 'Природа'],
    ['atmosphere', 'Атмосфера'],
    ['music', 'Музыка'],
];

export const SOUNDS = [
    { id: 'rain', name: 'Дождь', icon: '🌧', group: 'weather', volume: 0.55, desc: 'мягкий шум дождя' },
    { id: 'thunder', name: 'Гроза', icon: '⛈', group: 'weather', volume: 0.5, desc: 'далёкие раскаты грома' },
    { id: 'wind', name: 'Ветер', icon: '🌬', group: 'weather', volume: 0.5, desc: 'порывистый ветер' },
    { id: 'blizzard', name: 'Вьюга', icon: '❄️', group: 'weather', volume: 0.5, desc: 'холодный свистящий ветер' },
    { id: 'fire', name: 'Костёр', icon: '🔥', group: 'nature', volume: 0.5, desc: 'треск поленьев' },
    { id: 'waves', name: 'Прибой', icon: '🌊', group: 'nature', volume: 0.55, desc: 'мерные волны' },
    { id: 'crickets', name: 'Сверчки', icon: '🦗', group: 'nature', volume: 0.5, desc: 'ночной лес и цикады' },
    { id: 'crowd', name: 'Гул зала', icon: '🎭', group: 'atmosphere', volume: 0.45, desc: 'приглушённый гомон толпы' },
    { id: 'clock', name: 'Часы', icon: '🕰', group: 'atmosphere', volume: 0.5, desc: 'тик-так маятника' },
    { id: 'heartbeat', name: 'Сердцебиение', icon: '💓', group: 'atmosphere', volume: 0.5, desc: 'глухие удары сердца' },
    { id: 'musicbox', name: 'Музыкальная шкатулка', icon: '🎼', group: 'music', volume: 0.5, desc: 'нежная колыбельная' },
    { id: 'carousel', name: 'Карусель', icon: '🎠', group: 'music', volume: 0.5, desc: 'старинная карусельная мелодия' },
    { id: 'chimes', name: 'Колокольчики', icon: '🔔', group: 'music', volume: 0.45, desc: 'случайные хрустальные нотки' },
    /* сэмплы из sounds/ — см. SAMPLE_SOUNDS ниже */
    { id: 'forest_birds', name: 'Лесные птицы', icon: '🐦', group: 'nature', volume: 0.45, desc: 'утренний лес и пение птиц' },
    { id: 'rain_soft', name: 'Мягкий дождь', icon: '🌦', group: 'weather', volume: 0.45, desc: 'тихий ровный дождь' },
    { id: 'hearth', name: 'Треск очага', icon: '🔥', group: 'nature', volume: 0.4, desc: 'живой треск костра' },
    { id: 'tavern_tune', name: 'Тавернная мелодия', icon: '🍻', group: 'music', volume: 0.3, desc: 'уютная мелодия старой таверны' },
    { id: 'wind_chimes', name: 'Ветряные колокольчики', icon: '🎐', group: 'music', volume: 0.4, desc: 'лёгкие перезвоны на ветру' },
    { id: 'music_box_chime', name: 'Музыкальная шкатулка (сэмпл)', icon: '🎵', group: 'music', volume: 0.4, desc: 'нежная мелодия шкатулки' },
    { id: 'celesta_chime', name: 'Челеста', icon: '✨', group: 'music', volume: 0.4, desc: 'хрустальные нисходящие нотки' },
    { id: 'shine_chime', name: 'Сияющие колокольчики', icon: '🌟', group: 'music', volume: 0.38, desc: 'быстрый перезвон-сияние' },
    { id: 'singing_bowl', name: 'Поющая чаша', icon: '🎇', group: 'atmosphere', volume: 0.34, desc: 'долгий мягкий звон чаши' },
    { id: 'shop_bell', name: 'Колокольчик двери', icon: '🛎', group: 'atmosphere', volume: 0.35, desc: 'дверной колокольчик магазинчика' },
    { id: 'bright_bell', name: 'Светлый колокол', icon: '🔔', group: 'atmosphere', volume: 0.32, desc: 'один чистый удар колокола' },
];

export const SOUND_BY_ID = new Map(SOUNDS.map((s) => [s.id, s]));
export const MAX_SOUNDS = 8;

/** Нормализует список звуков сцены: только известные id, без дублей, громкость 0..1. */
export function sanitizeSounds(input, max = MAX_SOUNDS) {
    if (!Array.isArray(input)) return [];
    const seen = new Set();
    const out = [];
    for (const raw of input) {
        const id = typeof raw === 'string' ? raw : raw?.id;
        const meta = SOUND_BY_ID.get(id);
        if (!meta || seen.has(id)) continue;
        seen.add(id);
        const n = Number(raw?.volume ?? meta.volume ?? 0.5);
        const v = Number.isFinite(n) ? clamp(n, 0, 1) : meta.volume ?? 0.5;
        out.push({ id, volume: Number(v.toFixed(3)) });
        if (out.length >= max) break;
    }
    return out;
}

/* ---------- Web Audio помощники ---------- */

const rnd = (a, b) => a + Math.random() * (b - a);

const noiseCache = new WeakMap();
function noiseBuffer(ctx, kind) {
    let cache = noiseCache.get(ctx);
    if (!cache) {
        cache = {};
        noiseCache.set(ctx, cache);
    }
    if (cache[kind]) return cache[kind];
    const seconds = kind === 'brown' ? 4 : 3;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let last = 0;
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < len; i++) {
            const white = Math.random() * 2 - 1;
            let v;
            if (kind === 'pink') {
                b0 = 0.99765 * b0 + white * 0.099046;
                b1 = 0.963 * b1 + white * 0.2965164;
                b2 = 0.57 * b2 + white * 1.0526913;
                v = (b0 + b1 + b2 + white * 0.1848) * 0.18;
            } else if (kind === 'brown') {
                last = (last + 0.02 * white) / 1.02;
                v = last * 3.2;
            } else {
                v = white;
            }
            data[i] = v;
        }
    }
    cache[kind] = buf;
    return buf;
}

function link(...nodes) {
    for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
    return nodes[nodes.length - 1];
}

function loopNoise(ctx, kind, stops) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, kind);
    src.loop = true;
    src.start(0, Math.random() * Math.min(1.5, src.buffer.duration));
    stops.push(src);
    return src;
}

function addLfo(ctx, stops, freq, depth, param, type = 'sine') {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = depth;
    o.connect(g);
    g.connect(param);
    o.start();
    stops.push(o);
    return o;
}

function envPeak(gainNode, when, peak, attack, decay) {
    const g = gainNode.gain;
    g.setValueAtTime(0.0001, when);
    g.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + attack);
    g.exponentialRampToValueAtTime(0.0001, when + attack + decay);
}

/** Короткая нота-колокольчик / орган для мелодий (осциллятор + обертон). */
function ping(ctx, out, { freq, when = ctx.currentTime, gain = 0.05, dur = 0.9, type = 'sine', harmonic = 0.22, pan = 0 }) {
    const t = Math.max(ctx.currentTime + 0.01, when);
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = ctx.createGain();
    envPeak(g, t, gain, 0.008, dur);
    let dest = out;
    if (pan && typeof ctx.createStereoPanner === 'function') {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        p.connect(out);
        dest = p;
    }
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.12);
    if (harmonic > 0.001) {
        const h = ctx.createOscillator();
        h.type = 'sine';
        h.frequency.value = freq * 2.006 + 1;
        const hg = ctx.createGain();
        hg.gain.value = harmonic;
        h.connect(hg);
        hg.connect(g);
        h.start(t);
        h.stop(t + dur + 0.12);
    }
}

/* ---------- синтезаторы атмосфер ---------- */

const SYNTHS = {
    rain(ctx, out) {
        const stops = [];
        const s1 = loopNoise(ctx, 'pink', stops);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 520;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 6200;
        const g1 = ctx.createGain();
        g1.gain.value = 0.42;
        link(s1, hp, lp, g1, out);
        addLfo(ctx, stops, 0.07, 0.05, g1.gain);

        const s2 = loopNoise(ctx, 'white', stops);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2800;
        bp.Q.value = 0.65;
        const g2 = ctx.createGain();
        g2.gain.value = 0.055;
        link(s2, bp, g2, out);
        addLfo(ctx, stops, 0.11, 0.018, g2.gain);
        return () => stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
    },

    thunder(ctx, out) {
        const stops = [];
        const timers = [];
        const s1 = loopNoise(ctx, 'brown', stops);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 130;
        const g1 = ctx.createGain();
        g1.gain.value = 0.22;
        link(s1, lp, g1, out);

        const s2 = loopNoise(ctx, 'brown', stops);
        const lp2 = ctx.createBiquadFilter();
        lp2.type = 'lowpass';
        lp2.frequency.value = 300;
        const g2 = ctx.createGain();
        g2.gain.value = 0.0001;
        link(s2, lp2, g2, out);

        const s3 = loopNoise(ctx, 'white', stops);
        const bp3 = ctx.createBiquadFilter();
        bp3.type = 'bandpass';
        bp3.frequency.value = 650;
        bp3.Q.value = 0.5;
        const g3 = ctx.createGain();
        g3.gain.value = 0.0001;
        link(s3, bp3, g3, out);

        const strike = () => {
            const t = ctx.currentTime + 0.05;
            const peak = rnd(0.35, 0.7);
            const dur = rnd(2.2, 4.2);
            const g = g2.gain;
            g.cancelScheduledValues(t);
            g.setValueAtTime(0.0001, t);
            g.linearRampToValueAtTime(peak, t + rnd(0.12, 0.35));
            g.exponentialRampToValueAtTime(0.0001, t + dur);
            if (Math.random() < 0.55) {
                const tg = g3.gain;
                tg.cancelScheduledValues(t);
                tg.setValueAtTime(0.0001, t);
                tg.linearRampToValueAtTime(rnd(0.04, 0.09), t + 0.03);
                tg.exponentialRampToValueAtTime(0.0001, t + rnd(0.25, 0.6));
            }
            timers.push(setTimeout(strike, rnd(6500, 14000)));
        };
        timers.push(setTimeout(strike, rnd(1800, 4200)));
        return () => {
            timers.forEach((id) => { clearTimeout(id); clearInterval(id); });
            stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
        };
    },

    wind(ctx, out) {
        const stops = [];
        const s1 = loopNoise(ctx, 'pink', stops);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 480;
        bp.Q.value = 0.9;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2200;
        const g1 = ctx.createGain();
        g1.gain.value = 0.36;
        link(s1, bp, lp, g1, out);
        addLfo(ctx, stops, 0.07, 0.16, g1.gain);
        addLfo(ctx, stops, 0.11, 250, bp.frequency);
        addLfo(ctx, stops, 0.19, 55, bp.frequency);

        const s2 = loopNoise(ctx, 'brown', stops);
        const lp2 = ctx.createBiquadFilter();
        lp2.type = 'lowpass';
        lp2.frequency.value = 240;
        const g2 = ctx.createGain();
        g2.gain.value = 0.24;
        link(s2, lp2, g2, out);
        addLfo(ctx, stops, 0.09, 0.1, g2.gain);
        return () => stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
    },

    blizzard(ctx, out) {
        const stops = [];
        const s1 = loopNoise(ctx, 'pink', stops);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 900;
        bp.Q.value = 1.4;
        const g1 = ctx.createGain();
        g1.gain.value = 0.28;
        link(s1, bp, g1, out);
        addLfo(ctx, stops, 0.13, 0.13, g1.gain);
        addLfo(ctx, stops, 0.31, 360, bp.frequency);

        const s2 = loopNoise(ctx, 'white', stops);
        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = 2600;
        bp2.Q.value = 2.4;
        const g2 = ctx.createGain();
        g2.gain.value = 0.045;
        link(s2, bp2, g2, out);
        addLfo(ctx, stops, 0.17, 0.035, g2.gain);
        addLfo(ctx, stops, 0.23, 600, bp2.frequency);

        const s3 = loopNoise(ctx, 'brown', stops);
        const lp3 = ctx.createBiquadFilter();
        lp3.type = 'lowpass';
        lp3.frequency.value = 180;
        const g3 = ctx.createGain();
        g3.gain.value = 0.16;
        link(s3, lp3, g3, out);
        addLfo(ctx, stops, 0.09, 0.07, g3.gain);
        return () => stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
    },

    fire(ctx, out) {
        const stops = [];
        const timers = [];
        const s1 = loopNoise(ctx, 'brown', stops);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 720;
        const g1 = ctx.createGain();
        g1.gain.value = 0.38;
        link(s1, lp, g1, out);
        addLfo(ctx, stops, 0.23, 0.07, g1.gain);
        addLfo(ctx, stops, 0.37, 0.035, g1.gain);

        const s2 = loopNoise(ctx, 'white', stops);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1800;
        const g2 = ctx.createGain();
        g2.gain.value = 0.018;
        link(s2, hp, g2, out);

        const crackle = () => {
            const t = ctx.currentTime + 0.005;
            const src = ctx.createBufferSource();
            src.buffer = noiseBuffer(ctx, 'white');
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = rnd(900, 4200);
            bp.Q.value = rnd(1.2, 4);
            const gg = ctx.createGain();
            envPeak(gg, t, rnd(0.04, 0.14), 0.003, rnd(0.02, 0.055));
            link(src, bp, gg, out);
            src.start(t, Math.random() * 2);
            src.stop(t + 0.12);
        };
        timers.push(setInterval(() => {
            if (Math.random() < 0.8) crackle();
            if (Math.random() < 0.22) crackle();
        }, 90));
        return () => {
            timers.forEach((id) => clearInterval(id));
            stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
        };
    },

    waves(ctx, out) {
        const stops = [];
        const s1 = loopNoise(ctx, 'pink', stops);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 80;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1100;
        lp.Q.value = 0.3;
        const g1 = ctx.createGain();
        g1.gain.value = 0.3;
        link(s1, hp, lp, g1, out);
        addLfo(ctx, stops, 0.12, 0.25, g1.gain);
        addLfo(ctx, stops, 0.09, 380, lp.frequency);

        const s2 = loopNoise(ctx, 'white', stops);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800;
        bp.Q.value = 0.8;
        const g2 = ctx.createGain();
        g2.gain.value = 0.05;
        link(s2, bp, g2, out);
        addLfo(ctx, stops, 0.12, 0.045, g2.gain);
        return () => stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
    },

    crickets(ctx, out) {
        const stops = [];
        const timers = [];
        const s1 = loopNoise(ctx, 'pink', stops);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 420;
        const g1 = ctx.createGain();
        g1.gain.value = 0.02;
        link(s1, lp, g1, out);

        const voices = [
            { f: 4300, period: 2250, gain: 0.03, pulses: 4, gap: 0.072 },
            { f: 4780, period: 2900, gain: 0.022, pulses: 3, gap: 0.085 },
            { f: 3950, period: 3600, gain: 0.018, pulses: 5, gap: 0.06 },
        ];
        for (const v of voices) {
            const o = ctx.createOscillator();
            o.type = 'sine';
            o.frequency.value = v.f;
            const g = ctx.createGain();
            g.gain.value = 0.0001;
            link(o, g, out);
            o.start();
            stops.push(o);
            const chirp = () => {
                const t0 = ctx.currentTime + 0.04;
                for (let p = 0; p < v.pulses; p++) {
                    const st = t0 + p * v.gap;
                    g.gain.setValueAtTime(0.0001, st);
                    g.gain.exponentialRampToValueAtTime(v.gain, st + 0.012);
                    g.gain.exponentialRampToValueAtTime(0.0001, st + 0.04);
                }
            };
            timers.push(setInterval(chirp, v.period));
        }
        return () => {
            timers.forEach((id) => clearInterval(id));
            stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
        };
    },

    crowd(ctx, out) {
        const stops = [];
        const s1 = loopNoise(ctx, 'pink', stops);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 380;
        bp.Q.value = 0.7;
        const g1 = ctx.createGain();
        g1.gain.value = 0.09;
        link(s1, bp, g1, out);
        addLfo(ctx, stops, 0.13, 0.03, g1.gain);
        addLfo(ctx, stops, 0.31, 0.012, g1.gain);

        const s2 = loopNoise(ctx, 'pink', stops);
        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = 760;
        bp2.Q.value = 1.1;
        const g2 = ctx.createGain();
        g2.gain.value = 0.045;
        link(s2, bp2, g2, out);
        addLfo(ctx, stops, 0.17, 0.022, g2.gain);

        const s3 = loopNoise(ctx, 'brown', stops);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 190;
        const g3 = ctx.createGain();
        g3.gain.value = 0.08;
        link(s3, lp, g3, out);

        const s4 = loopNoise(ctx, 'white', stops);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1500;
        const g4 = ctx.createGain();
        g4.gain.value = 0.012;
        link(s4, hp, g4, out);
        addLfo(ctx, stops, 0.07, 0.008, g4.gain);
        return () => stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
    },

    clock(ctx, out) {
        const timers = [];
        let k = 0;
        const tick = () => {
            const t = ctx.currentTime + 0.02;
            const src = ctx.createBufferSource();
            src.buffer = noiseBuffer(ctx, 'white');
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = k % 2 === 0 ? 1850 : 1400;
            bp.Q.value = 5;
            const g = ctx.createGain();
            envPeak(g, t, k % 2 === 0 ? 0.12 : 0.085, 0.004, 0.045);
            link(src, bp, g, out);
            src.start(t, Math.random() * 2);
            src.stop(t + 0.1);
            k++;
        };
        tick();
        timers.push(setInterval(tick, 1000));
        return () => timers.forEach((id) => clearInterval(id));
    },

    heartbeat(ctx, out) {
        const stops = [];
        const timers = [];
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = 56;
        const g = ctx.createGain();
        g.gain.value = 0.0001;
        link(o, g, out);
        o.start();
        stops.push(o);
        let nextAt = 0;
        const pump = () => {
            const t = Math.max(ctx.currentTime + 0.03, nextAt);
            const beat = (when, peak) => {
                g.gain.setValueAtTime(0.0001, when);
                g.gain.exponentialRampToValueAtTime(peak, when + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, when + 0.17);
            };
            beat(t, 0.4);
            beat(t + 0.28, 0.25);
            nextAt = t + 1.05;
        };
        pump();
        timers.push(setInterval(pump, 1050));
        return () => {
            timers.forEach((id) => clearInterval(id));
            stops.forEach((s) => { try { s.stop(); } catch { /* пусто */ } });
        };
    },

    musicbox(ctx, out) {
        const timers = [];
        /* нежная колыбельная в ля-миноре; 24 ноты по 6 на такт */
        const groups = [
            { root: 220, notes: [440, 523.25, 659.25, 880, 659.25, 523.25] },
            { root: 196, notes: [392, 493.88, 587.33, 783.99, 587.33, 493.88] },
            { root: 174.61, notes: [349.23, 440, 523.25, 698.46, 523.25, 440] },
            { root: 164.81, notes: [329.63, 392, 493.88, 659.25, 493.88, 392] },
        ];
        let step = 0;
        const total = groups.length * 6;
        const tick = () => {
            const now = ctx.currentTime + 0.05;
            const g = groups[Math.floor(step / 6) % groups.length];
            const i = step % 6;
            ping(ctx, out, { freq: g.notes[i], when: now, gain: 0.075, dur: 1.05, harmonic: 0.16 });
            if (i === 0) ping(ctx, out, { freq: g.root / 2, when: now, gain: 0.035, dur: 1.9, type: 'triangle', harmonic: 0.05 });
            step = (step + 1) % total;
        };
        tick();
        timers.push(setInterval(tick, 285));
        return () => timers.forEach((id) => clearInterval(id));
    },

    carousel(ctx, out) {
        const timers = [];
        /* старинный вальс-карусель: аккорды-«оом-па-па» и мелодия */
        const bars = [
            { root: 110, third: 261.63, chord: [261.63, 329.63, 392], melody: [440, 523.25, 659.25, 880, 659.25, 523.25] },
            { root: 98, third: 246.94, chord: [246.94, 293.66, 392], melody: [392, 493.88, 587.33, 783.99, 587.33, 493.88] },
            { root: 87.31, third: 220, chord: [220, 261.63, 349.23], melody: [349.23, 440, 523.25, 698.46, 523.25, 440] },
            { root: 82.41, third: 207.65, chord: [207.65, 246.94, 329.63], melody: [329.63, 415.3, 493.88, 659.25, 493.88, 415.3] },
        ];
        let step = 0;
        const total = bars.length * 6;
        const tick = () => {
            const now = ctx.currentTime + 0.04;
            const bar = bars[Math.floor(step / 6) % bars.length];
            const i = step % 6;
            const beat = i % 3;
            ping(ctx, out, { freq: bar.melody[i], when: now, gain: 0.05, dur: 0.42, type: 'triangle', harmonic: 0.3 });
            if (beat === 0) {
                ping(ctx, out, { freq: bar.root, when: now, gain: 0.055, dur: 0.5, type: 'triangle', harmonic: 0.08 });
            } else {
                for (const f of bar.chord) ping(ctx, out, { freq: f, when: now, gain: 0.016, dur: 0.22, type: 'sine', harmonic: 0.05 });
            }
            step = (step + 1) % total;
        };
        tick();
        timers.push(setInterval(tick, 285));
        return () => timers.forEach((id) => clearInterval(id));
    },

    chimes(ctx, out) {
        const timers = [];
        const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1396.91];
        const ring = () => {
            const now = ctx.currentTime + 0.05;
            const notes = Math.random() < 0.3 ? 2 : 1;
            for (let i = 0; i < notes; i++) {
                const f = scale[Math.floor(Math.random() * scale.length)];
                ping(ctx, out, {
                    freq: f,
                    when: now + i * rnd(0.12, 0.35),
                    gain: rnd(0.022, 0.045),
                    dur: rnd(1.8, 3.2),
                    harmonic: 0.35,
                    pan: rnd(-0.6, 0.6),
                });
            }
            timers.push(setTimeout(ring, rnd(2400, 6500)));
        };
        timers.push(setTimeout(ring, 700));
        return () => timers.forEach((id) => clearTimeout(id));
    },
};

/* ---------- сэмплы (CC0) ---------- */

const sampleUrl = (file) => new URL('../sounds/' + file, import.meta.url).href;

/*
 * loop: true — бесшовный/долгий фон; interval [min,max] — редкие короткие
 * вставки (перезвоны, колокольчики, шкатулка) с случайной паузой в секундах.
 * gain — выравнивание громкости исходника (лесной эмбиенс очень тихий).
 */
const SAMPLE_SOUNDS = {
    forest_birds: { file: 'forest-ambience.mp3', loop: true, gain: 24 },
    rain_soft: { file: 'rain-soft-loop.mp3', loop: true, gain: 2.2 },
    hearth: { file: 'hearth.mp3', loop: true, gain: 0.95 },
    tavern_tune: { file: 'tavern-tune.ogg', loop: true, gain: 1.0 },
    wind_chimes: { file: 'wind-chimes.ogg', interval: [11, 24], gain: 0.9 },
    music_box_chime: { file: 'music-box-chime.ogg', interval: [13, 28], gain: 0.9 },
    celesta_chime: { file: 'celesta-chime.ogg', interval: [9, 20], gain: 0.9 },
    shine_chime: { file: 'shine-chime.ogg', interval: [12, 26], gain: 1.1 },
    singing_bowl: { file: 'singing-bowl.ogg', interval: [26, 52], gain: 0.9 },
    shop_bell: { file: 'shop-door-chime.ogg', interval: [20, 44], gain: 0.95 },
    bright_bell: { file: 'bright-bell.ogg', interval: [28, 56], gain: 0.9 },
};

/* Короткие звуки интерфейса (не входят в библиотеку сцен). */
const UI_SAMPLES = {
    open: { file: 'ui-soft-notification.ogg', gain: 0.6 },
    close: { file: 'ui-message-pop.ogg', gain: 0.55 },
    /* выбор сцены — мягкие приглушённые тона, тише открытия (калимба была слишком заметной) */
    select: { file: 'ui-soft-notification.ogg', gain: 0.4 },
    phase: { file: 'ui-glass-ping.ogg', gain: 0.55 },
};

/* ---------- движок ---------- */

class SoundEngine {
    constructor() {
        this.ac = null;
        this.master = null;
        this.analyser = null;
        this.levelBuf = null;
        this.enabled = true;
        this.volume = 0.7;
        this.desired = [];
        this.layers = new Map();
        this._samplePromises = new Map();
        this.unlockBound = false;
        this._destroyed = false;
    }

    ensureContext() {
        if (this.ac || this._destroyed) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
            this.ac = new AC({ latencyHint: 'playback' });
        } catch {
            try { this.ac = new AC(); } catch { this.ac = null; return; }
        }
        this.master = this.ac.createGain();
        this.master.gain.value = 0;
        this.analyser = this.ac.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.6;
        this.master.connect(this.analyser);
        this.analyser.connect(this.ac.destination);
    }

    /** Разбудить AudioContext первым жестом (браузеры не любят автоплей). */
    attachUnlock() {
        if (this.unlockBound) return;
        this.unlockBound = true;
        const wake = () => this.unlock();
        window.addEventListener('pointerdown', wake, { capture: true, passive: true });
        window.addEventListener('keydown', wake, { capture: true, passive: true });
        window.addEventListener('touchstart', wake, { capture: true, passive: true });
    }

    unlock() {
        if (this._destroyed) return;
        this.ensureContext();
        if (!this.ac) return;
        if (this.ac.state === 'suspended') {
            this.ac.resume().then(() => this.sync()).catch(() => { /* жест ещё не дошёл */ });
        }
        if (this.enabled) {
            this.master.gain.cancelScheduledValues(this.ac.currentTime);
            this.master.gain.setTargetAtTime(this.volume, this.ac.currentTime, 0.12);
            this.sync();
        }
    }

    setEnabled(on) {
        const next = !!on;
        if (this.enabled === next) return;
        this.enabled = next;
        if (!this.ac) {
            if (next) this.unlock();
            return;
        }
        const t = this.ac.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(next ? this.volume : 0, t, 0.12);
        if (!next) {
            for (const id of [...this.layers.keys()]) this.stopLayer(id, 0.45);
        } else {
            this.unlock();
        }
    }

    setMasterVolume(v) {
        this.volume = clamp(Number(v) || 0, 0, 1);
        if (this.ac && this.enabled) {
            this.master.gain.setTargetAtTime(this.volume, this.ac.currentTime, 0.08);
        }
    }

    normalize(list) {
        return sanitizeSounds(list);
    }

    setScene(list) {
        this.desired = this.normalize(list);
        this.sync();
    }

    setLayerVolume(id, v) {
        const item = this.desired.find((s) => s.id === id);
        if (!item) return;
        item.volume = clamp(Number(v) || 0, 0, 1);
        const layer = this.layers.get(id);
        if (layer && this.ac) {
            layer.gain.gain.cancelScheduledValues(this.ac.currentTime);
            layer.gain.gain.setTargetAtTime(item.volume * (layer.gainScale || 1), this.ac.currentTime, 0.08);
        }
    }

    loadSample(file) {
        if (!this.ac) return Promise.reject(new Error('audio context unavailable'));
        const key = String(file || '');
        if (!key) return Promise.reject(new Error('empty sample'));
        const cached = this._samplePromises.get(key);
        if (cached) return cached;
        const p = fetch(key)
            .then((res) => {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.arrayBuffer();
            })
            .then((buf) => this.ac.decodeAudioData(buf));
        this._samplePromises.set(key, p);
        p.catch(() => {
            if (this._samplePromises.get(key) === p) this._samplePromises.delete(key);
        });
        return p;
    }

    /** Слой-сэмпл: бесшовный loop или редкие короткие вставки (interval). */
    startSampleLayer(id, vol, spec) {
        const ac = this.ac;
        const gain = ac.createGain();
        gain.gain.value = 0;
        gain.connect(this.master);
        const scale = Number(spec.gain) > 0 ? Number(spec.gain) : 1;
        const layer = { gain, gainScale: scale, stop: null, cancelled: false, sources: new Set(), timer: null, kind: 'sample', ready: false };
        this.layers.set(id, layer);
        gain.gain.setValueAtTime(0, ac.currentTime);
        gain.gain.linearRampToValueAtTime(Math.max(0, Math.min(12, vol * scale)), ac.currentTime + 1.4);
        this.loadSample(sampleUrl(spec.file))
            .then((buf) => {
                if (layer.cancelled || this.layers.get(id) !== layer || !this.ac) return;
                layer.ready = true;
                const playOnce = () => {
                    if (layer.cancelled || this.layers.get(id) !== layer || !this.ac) return;
                    try {
                        const src = this.ac.createBufferSource();
                        src.buffer = buf;
                        src.loop = !!spec.loop;
                        src.connect(gain);
                        layer.sources.add(src);
                        src.onended = () => {
                            layer.sources.delete(src);
                            try { src.disconnect(); } catch { /* пусто */ }
                        };
                        src.start();
                    } catch (err) {
                        console.warn('[Magic Aura] сэмпл не запустился:', id, err);
                    }
                };
                if (spec.loop) {
                    playOnce();
                } else if (Array.isArray(spec.interval)) {
                    const a = Math.max(0.5, Number(spec.interval[0]) || 2);
                    const b = Math.max(a, Number(spec.interval[1]) || a);
                    const tick = () => {
                        if (layer.cancelled) return;
                        playOnce();
                        layer.timer = setTimeout(tick, rnd(a, b) * 1000);
                    };
                    // первый перезвон — чуть раньше, чтобы сцена не молчала слишком долго
                    layer.timer = setTimeout(tick, rnd(a, Math.min(b, a + 6)) * 1000);
                } else {
                    playOnce();
                }
            })
            .catch((err) => {
                console.warn('[Magic Aura] сэмпл не загрузился:', id, err);
            });
        layer.stop = () => {
            layer.cancelled = true;
            if (layer.timer) {
                clearTimeout(layer.timer);
                layer.timer = null;
            }
            for (const src of [...layer.sources]) {
                try { src.stop(); } catch { /* пусто */ }
                try { src.disconnect(); } catch { /* пусто */ }
            }
            layer.sources.clear();
        };
    }

    /** Короткий UI-звук поверх микса (не слой сцены). */
    playUi(name) {
        const spec = UI_SAMPLES[name];
        if (!spec || !this.enabled || this._destroyed) return false;
        this.ensureContext();
        if (!this.ac) return false;
        const ac = this.ac;
        const run = async () => {
            try {
                if (ac.state === 'suspended') await ac.resume();
            } catch {
                return;
            }
            if (this._destroyed || !this.enabled || !this.ac) return;
            try {
                this.master.gain.setTargetAtTime(this.volume, ac.currentTime, 0.05);
                const buf = await this.loadSample(sampleUrl(spec.file));
                if (this._destroyed || !this.enabled || this.ac !== ac) return;
                const src = ac.createBufferSource();
                src.buffer = buf;
                const g = ac.createGain();
                g.gain.value = Number(spec.gain) || 1;
                src.connect(g);
                g.connect(this.master);
                src.onended = () => {
                    try { g.disconnect(); } catch { /* пусто */ }
                };
                src.start();
            } catch (err) {
                console.warn('[Magic Aura] ui-звук не загрузился:', name, err);
            }
        };
        run();
        return true;
    }

    sync() {
        if (!this.ac || !this.enabled) return;
        if (this.ac.state !== 'running') return;
        const wanted = new Map(this.desired.map((s) => [s.id, s.volume]));
        for (const id of [...this.layers.keys()]) {
            if (!wanted.has(id)) this.stopLayer(id, 1.1);
        }
        for (const [id, vol] of wanted) {
            const existing = this.layers.get(id);
            if (existing) {
                existing.gain.gain.setTargetAtTime(vol * (existing.gainScale || 1), this.ac.currentTime, 0.08);
                continue;
            }
            const synth = SYNTHS[id];
            if (!synth) {
                const sample = SAMPLE_SOUNDS[id];
                if (sample) this.startSampleLayer(id, vol, sample);
                continue;
            }
            const gain = this.ac.createGain();
            gain.gain.value = 0;
            gain.connect(this.master);
            let stop = null;
            try {
                stop = synth(this.ac, gain);
            } catch (err) {
                console.warn('[Magic Aura] звук не запустился:', id, err);
                try { gain.disconnect(); } catch { /* пусто */ }
                continue;
            }
            gain.gain.setValueAtTime(0, this.ac.currentTime);
            gain.gain.linearRampToValueAtTime(vol, this.ac.currentTime + 1.6);
            this.layers.set(id, { gain, stop, gainScale: 1, kind: 'synth', ready: true });
        }
    }

    stopLayer(id, fade = 0.9) {
        const layer = this.layers.get(id);
        if (!layer) return;
        this.layers.delete(id);
        layer.cancelled = true;
        if (layer.timer) {
            clearTimeout(layer.timer);
            layer.timer = null;
        }
        const ac = this.ac;
        if (ac) {
            const g = layer.gain.gain;
            g.cancelScheduledValues(ac.currentTime);
            g.setValueAtTime(g.value, ac.currentTime);
            g.linearRampToValueAtTime(0, ac.currentTime + fade);
        }
        const wait = Math.max(0, fade * 1000 + 80);
        setTimeout(() => {
            try { layer.stop?.(); } catch { /* пусто */ }
            try { layer.gain.disconnect(); } catch { /* пусто */ }
        }, wait);
    }

    stopAllLayers(fade = 0.7) {
        for (const id of [...this.layers.keys()]) this.stopLayer(id, fade);
    }

    getLevel() {
        if (!this.ac || !this.analyser) return 0;
        try {
            const buf = this.levelBuf || (this.levelBuf = new Float32Array(this.analyser.fftSize));
            this.analyser.getFloatTimeDomainData(buf);
            let sum = 0;
            for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
            return Math.sqrt(sum / buf.length);
        } catch {
            return 0;
        }
    }

    getState() {
        return {
            enabled: this.enabled,
            volume: Number(this.volume.toFixed(3)),
            context: this.ac ? this.ac.state : 'none',
            unlocked: !!this.ac && this.ac.state === 'running',
            active: this.desired.map((s) => s.id),
            layers: [...this.layers.keys()],
            sampleLayers: [...this.layers.entries()].filter(([, l]) => l.kind === 'sample' && l.ready).map(([id]) => id),
            level: Number(this.getLevel().toFixed(4)),
        };
    }

    destroy() {
        this._destroyed = true;
        for (const layer of this.layers.values()) {
            try { layer.stop?.(); } catch { /* пусто */ }
            try { layer.gain.disconnect(); } catch { /* пусто */ }
        }
        this.layers.clear();
        this._samplePromises?.clear();
        try { this.ac?.close(); } catch { /* пусто */ }
        this.ac = null;
        this.master = null;
        this.analyser = null;
    }
}

export function createSoundEngine() {
    return new SoundEngine();
}
