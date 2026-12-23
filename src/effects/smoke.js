/* Дым: мягкие клубы поднимаются вверх, растут, сносятся ветром и тают. */
import { registerEffect, rnd, clamp, radialSprite } from '../engine.js';

registerEffect({
    id: 'smoke',
    name: 'Дым',
    icon: '💨',
    group: 'air',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '150,150,172';
        const want = p.count ?? 16;
        const rise = clamp(p.rise ?? 1, 0.3, 2);
        const wind = clamp(p.wind ?? 0.15, 0, 1);
        const alpha = clamp(p.alpha ?? 0.22, 0.04, 0.6);
        const origin = clamp(p.x ?? 0.5, 0, 1);
        const spread = clamp(p.spread ?? 0.16, 0.02, 0.6);
        const sprite = radialSprite(color, 96, 0.4);
        let puffs = [];

        function reset(pf, init) {
            pf.x = w * origin + rnd(-spread, spread) * w;
            pf.y = init ? rnd(h * 0.35, h * 1.02) : h * rnd(0.98, 1.06);
            pf.r = rnd(0.09, 0.18) * Math.min(w, h);
            pf.grow = rnd(1.2, 2.1);
            pf.v = rnd(18, 42) * rise;
            pf.sway = rnd(10, 32);
            pf.sw = rnd(0.35, 0.9);
            pf.ph = rnd(0, Math.PI * 2);
            pf.life = rnd(5, 10);
            pf.age = init ? rnd(0, pf.life * 0.85) : 0;
            pf.o = rnd(0.65, 1);
        }

        function make(init) {
            const pf = {};
            reset(pf, init);
            return pf;
        }

        function seed() {
            const n = Math.round(want * (env.lite ? 0.5 : 1) * env.density);
            puffs = Array.from({ length: Math.max(4, n) }, () => make(true));
        }
        seed();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t, dt) {
                const kick = env.kick ? env.kick() : 0;
                for (const pf of puffs) {
                    pf.age += dt;
                    if (pf.age >= pf.life) {
                        reset(pf, false);
                        continue;
                    }
                    const k = pf.age / pf.life;
                    const v = pf.v * (1 + kick * 1.1);
                    pf.y -= v * dt;
                    pf.x += (wind * 120 + Math.sin(t * pf.sw + pf.ph) * pf.sway) * dt;

                    const r = pf.r * (1 + k * pf.grow);
                    const fadeIn = Math.min(1, k * 7);
                    const fadeOut = Math.pow(1 - k, 1.35);
                    ctx.globalAlpha = clamp(alpha * pf.o * fadeIn * fadeOut, 0, 1);
                    ctx.drawImage(sprite, pf.x - r, pf.y - r, r * 2, r * 2);
                }
                ctx.globalAlpha = 1;
            },
        };
    },
});
