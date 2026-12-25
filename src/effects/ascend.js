/* Восходящие светящиеся частицы: медленная полупрозрачная пыльца, которая
 * поднимается вверх и мерцает, плюс редкие короткие искры. Для сцены смерти. */
import { registerEffect, rnd, clamp, radialSprite } from '../engine.js';

registerEffect({
    id: 'ascend',
    name: 'Восходящие искры',
    icon: '✨',
    group: 'light',
    blend: 'lighter',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '214,226,255';
        const count = p.count ?? 30;
        const rate = clamp(p.rate ?? 1, 0.2, 3);
        const sizeK = p.size ?? 1;
        const sprite = radialSprite(color, 48, 0.35);
        let motes = [];
        let sparks = [];
        let nextSpark = rnd(0.6, 1.8) / rate;

        function makeMote(init) {
            return {
                x: rnd(0, w),
                y: init ? rnd(0, h) : h + rnd(8, 60),
                vy: rnd(7, 22),
                sway: rnd(8, 28),
                sp: rnd(0.18, 0.6),
                ph: rnd(0, Math.PI * 2),
                size: rnd(8, 22) * sizeK,
                o: rnd(0.16, 0.42),
                tw: rnd(0.4, 1.4),
            };
        }
        function seed() {
            const n = Math.max(4, Math.round(count * (env.lite ? 0.55 : 1) * Math.min(1.6, env.density)));
            motes = Array.from({ length: n }, () => makeMote(true));
            sparks = [];
        }
        seed();

        function spawnSpark() {
            sparks.push({
                x: rnd(0.08, 0.92) * w,
                y: rnd(0.35, 0.95) * h,
                vx: rnd(-12, 12),
                vy: rnd(-34, -78),
                r: rnd(1.1, 2.4) * sizeK,
                o: rnd(0.5, 0.95),
                life: rnd(0.7, 1.5),
                age: 0,
                ph: rnd(0, Math.PI * 2),
            });
            if (sparks.length > 14) sparks.shift();
        }

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t, dt) {
                const shift = env.shift ? env.shift(0.35) : { x: 0, y: 0 };
                /* мягкая пыльца */
                for (const m of motes) {
                    m.y -= m.vy * dt;
                    m.x += Math.sin(t * m.sp + m.ph) * m.sway * dt;
                    if (m.y < -30) {
                        Object.assign(m, makeMote(false));
                        continue;
                    }
                    const pulse = 0.55 + 0.45 * Math.sin(t * m.tw + m.ph);
                    const s = m.size * (0.85 + 0.25 * pulse);
                    ctx.globalAlpha = clamp(m.o * pulse, 0, 1);
                    ctx.drawImage(sprite, m.x - s / 2 + shift.x, m.y - s / 2 + shift.y, s, s);
                }
                /* короткие искры */
                nextSpark -= dt;
                if (nextSpark <= 0) {
                    spawnSpark();
                    nextSpark = rnd(0.9, 2.6) / rate * (env.lite ? 1.8 : 1);
                }
                ctx.lineCap = 'round';
                for (const s of sparks) {
                    s.age += dt;
                    s.x += s.vx * dt;
                    s.y += s.vy * dt;
                    s.vx += Math.sin(t * 3 + s.ph) * 8 * dt;
                    const k = clamp(1 - s.age / s.life, 0, 1);
                    if (k <= 0) continue;
                    const a = clamp(s.o * Math.sin(Math.PI * Math.min(1, 1 - k * 0.9)), 0, 1);
                    ctx.strokeStyle = `rgba(${color},${a * 0.7})`;
                    ctx.lineWidth = Math.max(0.6, s.r * 0.8);
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(s.x - s.vx * 0.07, s.y - s.vy * 0.07);
                    ctx.stroke();
                    const d = s.r * 7;
                    ctx.globalAlpha = clamp(s.o * k, 0, 1);
                    ctx.drawImage(sprite, s.x - d / 2, s.y - d / 2, d, d);
                }
                sparks = sparks.filter(s => s.age < s.life);
                ctx.globalAlpha = 1;
                ctx.lineCap = 'butt';
            },
        };
    },
});
