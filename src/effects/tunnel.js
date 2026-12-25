/* Туннельное зрение: тёмные края медленно сжимаются и разжимаются в ритме
 * сердцебиения («луб-дуб»). Без резких вспышек; мягкая эллиптическая
 * виньетка, центр остаётся читаемым. Для сцены безумия. */
import { registerEffect, clamp } from '../engine.js';

registerEffect({
    id: 'tunnel',
    name: 'Туннельное зрение',
    icon: '👁',
    group: 'ambient',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '10,5,20';
        const bpm = clamp(p.bpm ?? 56, 30, 140);
        const depth = clamp(p.depth ?? 1, 0.2, 2.2);

        /* Два удара за цикл: сильный «луб» и чуть слабее «дуб». */
        function pulse(t) {
            const period = 60 / bpm;
            const ph = (t % period) / period;
            const g = (x, c, wd) => {
                const q = (x - c) / wd;
                return Math.exp(-(q * q));
            };
            return 0.72 * g(ph, 0.12, 0.06) + 0.42 * g(ph, 0.29, 0.07);
        }

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
            },
            draw(ctx, t) {
                const b = clamp(pulse(t), 0, 1.2);
                /* на пике удара тьма подступает ближе к центру, между ударами — отступает */
                const inner = clamp(0.52 - 0.11 * b * depth, 0.12, 0.7);
                const outer = clamp(1.08 - 0.06 * b * depth, 0.7, 1.23);
                ctx.save();
                ctx.translate(w / 2, h / 2);
                ctx.scale(w / 2, h / 2);
                const grd = ctx.createRadialGradient(0, 0, inner, 0, 0, outer);
                const k = (0.85 + 0.25 * b) * depth;
                grd.addColorStop(0, `rgba(${color},0)`);
                grd.addColorStop(0.5, `rgba(${color},${Math.min(1, 0.08 * k).toFixed(3)})`);
                grd.addColorStop(0.78, `rgba(${color},${Math.min(1, 0.26 * k).toFixed(3)})`);
                grd.addColorStop(1, `rgba(${color},${Math.min(1, 0.62 * k).toFixed(3)})`);
                ctx.fillStyle = grd;
                ctx.fillRect(-1, -1, 2, 2);
                ctx.restore();
            },
        };
    },
});
