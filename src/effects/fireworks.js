/* Салют: ракеты взлетают снизу и рассыпаются цветными искрами.
 * Всё рисуется на аддитивном слое (blend: 'lighter') — искры светятся поверх сцены. */
import { registerEffect, rnd, clamp, radialSprite } from '../engine.js';

const PALETTE = ['255,120,140', '255,214,120', '140,200,255', '190,150,255', '130,240,200'];

registerEffect({
    id: 'fireworks',
    name: 'Салют',
    icon: '🎆',
    group: 'magic',
    blend: 'lighter',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const colors = Array.isArray(p.colors) && p.colors.length ? p.colors : PALETTE;
        const rate = clamp(p.rate ?? 1, 0.2, 3);
        const size = clamp(p.size ?? 1, 0.3, 2.5);
        const burst = Math.max(8, Math.round((p.burst ?? 34) * (env.lite ? 0.5 : 1) * env.density));
        const sprites = colors.map((c) => radialSprite(c, 32, 0.35));
        const rockets = [];
        let sparks = [];
        let next = rnd(0.15, 0.8);
        let uid = 0;
        const maxSparks = env.lite ? 220 : 560;

        function launch() {
            const ci = (Math.random() * colors.length) | 0;
            const g = rnd(0.34, 0.5) * h;
            const rise = rnd(0.28, 0.58) * h;
            const vy = -Math.sqrt(2 * g * rise);
            rockets.push({
                x: rnd(0.16, 0.84) * w,
                y: h + 8,
                vx: rnd(-24, 24) * (w / 1200 + 0.4),
                vy,
                g,
                age: 0,
                dur: rnd(0.85, 1.35),
                ci,
                color: colors[ci],
            });
        }

        function explode(r) {
            const n = Math.min(burst, maxSparks - sparks.length + 40);
            const scale = Math.max(0.55, Math.min(w, h) / 680) * size;
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2 + rnd(-0.18, 0.18);
                /* часть искр летит в два кольца — гуще в середине */
                const v = rnd(46, 250) * scale * (i % 3 === 0 ? 0.55 : 1);
                sparks.push({
                    x: r.x,
                    y: r.y,
                    vx: Math.cos(a) * v,
                    vy: Math.sin(a) * v - rnd(0, 24),
                    g: rnd(0.08, 0.18) * h,
                    drag: rnd(1.1, 1.9),
                    r: rnd(1.1, 2.5) * size,
                    life: rnd(0.85, 1.85),
                    age: 0,
                    o: rnd(0.55, 1),
                    ci: Math.random() < 0.22 ? (Math.random() * colors.length) | 0 : r.ci,
                    color: r.color,
                    tw: rnd(7, 15),
                    ph: rnd(0, Math.PI * 2),
                    id: ++uid,
                });
            }
            if (sparks.length > maxSparks) sparks.splice(0, sparks.length - maxSparks);
        }

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
            },
            /** Отправка сообщения: короткий залп без ожидания таймера. */
            burst(kind) {
                if (kind !== 'send') return;
                const x = rnd(0.3, 0.7) * w;
                const g = rnd(0.34, 0.5) * h;
                const rise = rnd(0.3, 0.5) * h;
                rockets.push({
                    x,
                    y: h + 8,
                    vx: rnd(-18, 18),
                    vy: -Math.sqrt(2 * g * rise),
                    g,
                    age: 0,
                    dur: rnd(0.7, 1.05),
                    ci: (Math.random() * colors.length) | 0,
                    color: colors[(Math.random() * colors.length) | 0],
                });
            },
            draw(ctx, t, dt) {
                next -= dt * rate;
                if (next <= 0) {
                    next = rnd(1.1, 3.0) / Math.max(0.35, Math.sqrt(rate));
                    launch();
                }

                /* ракеты: светящаяся голова и короткий хвост */
                for (let i = rockets.length - 1; i >= 0; i--) {
                    const r = rockets[i];
                    r.age += dt;
                    r.x += r.vx * dt;
                    r.y += r.vy * dt;
                    r.vy += r.g * dt;

                    const tx = r.x - r.vx * 0.055;
                    const ty = r.y - r.vy * 0.055;
                    const g = ctx.createLinearGradient(r.x, r.y, tx, ty);
                    g.addColorStop(0, `rgba(${r.color},0.85)`);
                    g.addColorStop(1, `rgba(${r.color},0)`);
                    ctx.strokeStyle = g;
                    ctx.lineWidth = 1.8 * size;
                    ctx.beginPath();
                    ctx.moveTo(r.x, r.y);
                    ctx.lineTo(tx, ty);
                    ctx.stroke();

                    const sp = sprites[r.ci] || sprites[0];
                    const s = 15 * size;
                    ctx.globalAlpha = 0.9;
                    ctx.drawImage(sp, r.x - s / 2, r.y - s / 2, s, s);

                    if (r.vy >= 0 || r.age >= r.dur) {
                        explode(r);
                        rockets.splice(i, 1);
                    }
                }

                /* искры: линии-хвосты + мягкое свечение у головы */
                for (let i = sparks.length - 1; i >= 0; i--) {
                    const s = sparks[i];
                    s.age += dt;
                    if (s.age >= s.life) {
                        sparks.splice(i, 1);
                        continue;
                    }
                    const k = 1 - s.age / s.life;
                    const drag = Math.exp(-s.drag * dt);
                    s.vx *= drag;
                    s.vy = s.vy * drag + s.g * dt;
                    s.x += s.vx * dt;
                    s.y += s.vy * dt;

                    const twinkle = 0.7 + 0.3 * Math.sin(t * s.tw + s.ph);
                    const a = clamp(k * k * s.o * twinkle, 0, 1);
                    const col = colors[s.ci] || s.color;
                    ctx.strokeStyle = `rgba(${col},${a * 0.8})`;
                    ctx.lineWidth = Math.max(0.8, s.r * 0.65);
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(s.x - s.vx * 0.055, s.y - s.vy * 0.055);
                    ctx.stroke();

                    const sp = sprites[s.ci] || sprites[0];
                    const d = s.r * 8;
                    ctx.globalAlpha = a * 0.55;
                    ctx.drawImage(sp, s.x - d / 2, s.y - d / 2, d, d);
                }
                ctx.globalAlpha = 1;
                ctx.lineCap = 'butt';
            },
        };
    },
});
