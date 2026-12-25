/* Безумные каракули 2.0: редко, но очень быстро в случайном месте экрана
 * вспыхивает рваная закорючка и тут же пропадает. Шесть типов росчерков —
 * спираль, пучок царапин, зигзаг, клубок, зачёркивание, длинный росчерк.
 * Для сцены безумия/галлюцинаций. */
import { registerEffect, rnd, clamp } from '../engine.js';

registerEffect({
    id: 'scrawl',
    name: 'Каракули',
    icon: '✏️',
    group: 'ambient',
    blend: 'lighter',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '205,220,255';
        const every = clamp(p.every ?? 2.4, 0.8, 12);
        const sizeK = clamp(p.size ?? 1, 0.4, 2.5);
        let list = [];
        let next = rnd(every * 0.4, every);

        const KINDS = ['loop', 'scratch', 'zigzag', 'tangle', 'crossout', 'slash'];
        const WEIGHT = [0.27, 0.2, 0.16, 0.15, 0.12, 0.1];
        function pickKind() {
            let r = Math.random();
            for (let i = 0; i < KINDS.length; i++) {
                r -= WEIGHT[i];
                if (r <= 0) return KINDS[i];
            }
            return 'loop';
        }

        function spawn() {
            const margin = Math.min(w, h) * 0.05;
            const safe = (lo, hi) => rnd(lo, Math.max(lo + 1, hi));
            const put = () => {
                const kind = pickKind();
                const baseR = kind === 'slash' ? rnd(105, 165)
                    : kind === 'crossout' ? rnd(52, 88)
                    : kind === 'tangle' ? rnd(46, 92)
                    : rnd(40, 86);
                const r = baseR * sizeK;
                let cx;
                let cy;
                /* больше половины закорючек — ближе к краям и углам, чтобы
                   пустые поля тоже оживали, но центр не оставляем пустым */
                if (Math.random() < 0.65) {
                    const side = Math.floor(Math.random() * 4);
                    if (side === 0) {
                        cx = safe(margin + r * 0.35, w * 0.17);
                        cy = safe(margin + r * 0.3, h - margin - r * 0.3);
                    } else if (side === 1) {
                        cx = safe(w * 0.83, w - margin - r * 0.35);
                        cy = safe(margin + r * 0.3, h - margin - r * 0.3);
                    } else if (side === 2) {
                        cx = safe(margin, w - margin);
                        cy = safe(margin + r * 0.25, h * 0.15);
                    } else {
                        cx = safe(margin, w - margin);
                        cy = safe(h * 0.85, h - margin - r * 0.25);
                    }
                } else {
                    cx = safe(margin + r * 0.4, w - margin - r * 0.4);
                    cy = safe(margin + r * 0.75, h - margin - r * 0.4);
                }
                const dur = kind === 'scratch' || kind === 'zigzag' ? rnd(0.14, 0.3)
                    : kind === 'loop' || kind === 'tangle' ? rnd(0.2, 0.42)
                    : rnd(0.18, 0.38);
                list.push({
                    kind, cx, cy, r, dur, age: 0,
                    seed: rnd(0, 1000),
                    rot: rnd(0, Math.PI * 2),
                    tilt: rnd(-0.5, 0.5),
                    a: rnd(0.55, 0.95),
                    flip: Math.random() < 0.5 ? 1 : -1,
                });
            };
            put();
            /* изредка — сразу пара: в двух разных местах */
            if (Math.random() < 0.32) put();
            while (list.length > 5) list.shift();
        }

        function loop(ctx, s, t) {
            ctx.beginPath();
            const pts = 64;
            for (let i = 0; i <= pts; i++) {
                const u = i / pts;
                const ang = s.rot + u * Math.PI * 2 * s.flip * 5.6 + s.tilt;
                const rr = s.r * (0.2 + 0.8 * u) * (0.72 + 0.28 * Math.sin(u * 16 + s.seed));
                const jit = Math.sin(t * 42 + s.seed + i * 1.7) * 2.4;
                const x = s.cx + Math.cos(ang) * rr + jit * Math.cos(ang * 2.1);
                const y = s.cy + Math.sin(ang) * rr * 0.75 + jit * Math.sin(ang * 1.6);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        function scratch(ctx, s, t) {
            for (let k = 0; k < 4; k++) {
                const base = s.rot + k * 0.6;
                const wob = Math.sin(t * 34 + s.seed + k * 2.3) * 0.04;
                const dx = Math.cos(base + wob), dy = Math.sin(base + wob);
                const nx = -dy, ny = dx;
                const len = s.r * (1.5 + 0.4 * Math.sin(s.seed + k * 2));
                const steps = 5;
                for (let j = 0; j <= steps; j++) {
                    const u = j / steps - 0.5;
                    const jag = Math.sin(s.seed * 3 + k * 7 + j * 2.1 + t * 46) * s.r * 0.08;
                    const x = s.cx + dx * len * u + nx * jag;
                    const y = s.cy + dy * len * u * 0.7 + ny * jag;
                    if (j === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
        }

        function zigzag(ctx, s, t) {
            const dx = Math.cos(s.rot), dy = Math.sin(s.rot);
            const nx = -dy, ny = dx;
            const len = s.r * 2.0;
            const amp = s.r * 0.34;
            const n = 12;
            ctx.beginPath();
            for (let i = 0; i <= n; i++) {
                const u = i / n - 0.5;
                const side = i % 2 === 0 ? 1 : -1;
                const taper = 1 - Math.abs(u) * 0.4;
                const jag = (side * amp * (0.75 + 0.25 * Math.sin(s.seed + i)) + Math.sin(t * 36 + s.seed + i) * 2.2) * taper;
                const x = s.cx + dx * len * u + nx * jag;
                const y = s.cy + dy * len * u * 0.8 + ny * jag;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        function tangle(ctx, s, t) {
            for (let k = 0; k < 4; k++) {
                const a0 = s.seed + k * 1.9;
                const ox = s.cx + Math.cos(a0) * s.r * 0.36;
                const oy = s.cy + Math.sin(a0) * s.r * 0.28;
                const rr = s.r * (0.3 + 0.22 * Math.abs(Math.sin(s.seed * 0.7 + k)));
                const dir = (k % 2 ? 1 : -1) * s.flip;
                const n = 26;
                ctx.beginPath();
                for (let i = 0; i <= n; i++) {
                    const u = i / n;
                    const ang = s.rot + dir * u * Math.PI * 2 * 1.35 + k * 1.3;
                    const rad = rr * (0.7 + 0.35 * Math.sin(u * Math.PI * 3 + s.seed + k));
                    const jit = Math.sin(t * 38 + s.seed + i * 1.4 + k) * 1.8;
                    const x = ox + Math.cos(ang) * rad + jit;
                    const y = oy + Math.sin(ang) * rad * 0.8 + jit * 0.7;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
        }

        function crossout(ctx, s, t) {
            const dx = Math.cos(s.rot + s.tilt), dy = Math.sin(s.rot + s.tilt);
            const nx = -dy, ny = dx;
            const len = s.r * (1.5 + 0.3 * Math.sin(s.seed));
            const rows = 5;
            for (let k = 0; k < rows; k++) {
                const off = (k - (rows - 1) / 2) * s.r * 0.2;
                const wob = Math.sin(t * 30 + s.seed + k * 1.6) * 3;
                const x0 = s.cx + nx * off - dx * len * 0.5 + wob;
                const y0 = s.cy + ny * off - dy * len * 0.5;
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.lineTo(s.cx + nx * off + dx * len * 0.5 + wob * 0.6, s.cy + ny * off + dy * len * 0.5);
                ctx.stroke();
            }
        }

        function slash(ctx, s, t) {
            const dx = Math.cos(s.rot), dy = Math.sin(s.rot) * 0.8;
            const nx = -dy, ny = dx;
            const len = s.r * 2.0;
            for (let k = 0; k < 2; k++) {
                const off = (k - 0.5) * s.r * 0.22;
                const n = 18;
                ctx.beginPath();
                for (let i = 0; i <= n; i++) {
                    const u = i / n - 0.5;
                    const jag = Math.sin(s.seed * 2 + k * 4 + i * 1.9 + t * 30) * s.r * 0.07
                        + Math.sin(s.seed + k * 5 + i * 0.8) * s.r * 0.025;
                    const x = s.cx + dx * len * u + nx * (jag + off);
                    const y = s.cy + dy * len * u + ny * (jag + off * 0.5);
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
        }

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                list = [];
                next = rnd(every * 0.4, every);
            },
            draw(ctx, t, dt) {
                next -= dt;
                if (next <= 0) {
                    spawn();
                    next = rnd(every * 0.55, every * 1.6) * (env.lite ? 1.7 : 1);
                }
                ctx.lineCap = 'round';
                for (const s of list) {
                    s.age += dt;
                    const k = s.age / s.dur;
                    if (k >= 1) continue;
                    /* быстрая вспышка: резко появилась — быстро погасла */
                    const envl = Math.pow(Math.sin(Math.PI * k), 0.6);
                    ctx.strokeStyle = `rgba(${color},${(s.a * envl).toFixed(3)})`;
                    const wbase = s.kind === 'scratch' || s.kind === 'slash' ? 1.7
                        : s.kind === 'crossout' || s.kind === 'zigzag' ? 2.0
                        : 2.2;
                    ctx.lineWidth = wbase * (0.7 + 0.5 * k);
                    ctx.shadowColor = `rgba(${color},${(0.65 * envl).toFixed(3)})`;
                    ctx.shadowBlur = 8;
                    switch (s.kind) {
                        case 'scratch': scratch(ctx, s, t); break;
                        case 'zigzag': zigzag(ctx, s, t); break;
                        case 'tangle': tangle(ctx, s, t); break;
                        case 'crossout': crossout(ctx, s, t); break;
                        case 'slash': slash(ctx, s, t); break;
                        default: loop(ctx, s, t);
                    }
                    ctx.shadowBlur = 0;
                }
                list = list.filter(s => s.age < s.dur);
                ctx.lineCap = 'butt';
            },
        };
    },
});
