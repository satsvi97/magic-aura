/* Кровавый дождь: тёмно-багровые капли, чуть длиннее и гуще обычного дождя.
 * Для сцены «Кровавая луна». */
import { registerEffect, rnd, budget } from '../engine.js';
import { createPool } from '../pool.js';

registerEffect({
    id: 'bloodrain',
    name: 'Кровавый дождь',
    icon: '🩸',
    group: 'precip',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '204,34,46';
        const wind = p.wind ?? 0.2;
        const lenK = p.len ?? 1.3;
        let pool = null;

        function reset(d, init) {
            const v = rnd(720, 1340) * (env.lite ? 0.9 : 1);
            const o = rnd(0.16, 0.5);
            d.x = rnd(-0.25, 1.15) * w;
            d.y = init ? rnd(0, h) : rnd(-h * 0.4, 0);
            d.v = v;
            d.l = rnd(14, 46) * lenK;
            d.o = o;
            d.b = Math.min(2, Math.floor((o - 0.16) / 0.12));
            d.active = true;
        }
        function make(init) {
            const d = {};
            reset(d, init);
            return d;
        }
        function seed() {
            const n = budget(w, h, 9000, 30, 220, env);
            if (!pool) pool = createPool(n, make, reset);
            else {
                pool.resize(n);
                pool.resetAll(true);
            }
        }
        seed();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t, dt) {
                ctx.lineCap = 'round';
                const kick = 1 + (env.kick ? env.kick() : 0) * 2.0;
                pool.forEachActive(d => {
                    d.y += d.v * dt;
                    d.x += d.v * wind * kick * dt;
                    if (d.y - d.l > h + 20) {
                        reset(d, false);
                        return;
                    }
                    if (d.x > w + 40) d.x -= w + 80;
                    if (d.x < -40) d.x += w + 80;
                });
                for (let b = 0; b < 3; b++) {
                    ctx.strokeStyle = `rgba(${color},${0.22 + b * 0.14})`;
                    ctx.lineWidth = 0.8 + b * 0.35;
                    ctx.beginPath();
                    let any = false;
                    pool.forEachActive(d => {
                        if (d.b !== b) return;
                        const k = d.l / Math.hypot(wind, 1);
                        any = true;
                        ctx.moveTo(d.x, d.y);
                        ctx.lineTo(d.x - wind * k, d.y - k);
                    });
                    if (any) ctx.stroke();
                }
            },
        };
    },
});
