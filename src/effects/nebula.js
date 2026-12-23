/* Туманность для космоса: большие мягкие цветные облака миллионы лет плывут
 * по кадру. Работает аддитивно — поверх звёздного неба выглядит как свет. */
import { registerEffect, rnd, clamp, radialSprite } from '../engine.js';

registerEffect({
    id: 'nebula',
    name: 'Туманность',
    icon: '🌌',
    group: 'sky',
    blend: 'lighter',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const colors = Array.isArray(p.colors) && p.colors.length
            ? p.colors
            : ['92,74,190', '62,108,190', '150,72,170'];
        const sprites = colors.map((c) => radialSprite(c, 160, 0.34));
        const want = p.count ?? 7;
        const sizeK = clamp(p.size ?? 1, 0.3, 2.5);
        const alpha = clamp(p.alpha ?? 0.22, 0.03, 0.7);
        let list = [];

        function make(init) {
            const depth = rnd(0.6, 1.3);
            return {
                x: init ? rnd(-0.2, 1.2) * w : rnd(-0.4, 1.4) * w,
                y: rnd(0.05, 0.95) * h,
                r: rnd(0.22, 0.55) * Math.min(w, h) * sizeK * depth,
                v: rnd(3, 11) * (0.5 + depth * 0.6),
                a: rnd(0.5, 1) * depth,
                ph: rnd(0, Math.PI * 2),
                sw: rnd(0.15, 0.5),
                sprite: sprites[(Math.random() * sprites.length) | 0],
            };
        }

        function seed() {
            const n = Math.round(want * (env.lite ? 0.55 : 1) * clamp(env.density, 0.6, 2));
            list = Array.from({ length: Math.max(3, n) }, () => make(true));
        }
        seed();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t, dt) {
                for (const n of list) {
                    n.x += n.v * dt;
                    if (n.x - n.r > w + 80) {
                        n.x = -n.r - rnd(0, w * 0.3);
                        n.y = rnd(0.05, 0.95) * h;
                    }
                    const y = n.y + Math.sin(t * n.sw + n.ph) * h * 0.02;
                    const r = n.r * (1 + Math.sin(t * 0.2 + n.ph) * 0.06);
                    ctx.globalAlpha = clamp(alpha * n.a * (0.8 + 0.2 * Math.sin(t * 0.35 + n.ph)), 0, 1);
                    ctx.drawImage(n.sprite, n.x - r, y - r, r * 2, r * 2);
                }
                ctx.globalAlpha = 1;
            },
        };
    },
});
