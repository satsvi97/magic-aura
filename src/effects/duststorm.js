/* Песчаная буря: большие пыльные клубы-пелены летят через кадр вместе с плотными
 * косыми струями песка. Тяжелее обычного «Песка» и заметно гуще. */
import { registerEffect, rnd, clamp, budget, radialSprite } from '../engine.js';

registerEffect({
    id: 'duststorm',
    name: 'Песчаная буря',
    icon: '🌪',
    group: 'ground',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '214,176,120';
        const wind = clamp(p.wind ?? 1.2, 0.3, 2.5);
        const density = clamp(p.density ?? 1, 0.3, 1.8);
        const alpha = clamp(p.alpha ?? 0.35, 0.05, 0.8);
        const sprite = radialSprite(color, 96, 0.38);
        let veils = [];
        let grains = [];

        function seed() {
            const nv = Math.round((env.lite ? 4 : 7) * density);
            veils = Array.from({ length: Math.max(3, nv) }, () => {
                const r = rnd(0.22, 0.46) * Math.min(w, h);
                return {
                    x: rnd(-r, w + r),
                    y: rnd(0.1, 0.95) * h,
                    r,
                    v: rnd(90, 240) * wind * (0.6 + (w / 1400) * 0.5),
                    a: rnd(0.35, 0.7),
                    o: rnd(0.65, 1),
                    ph: rnd(0, Math.PI * 2),
                    sw: rnd(0.4, 1.1),
                };
            });

            const ng = budget(w, h, 5200, 70, 230, env) * density;
            grains = Array.from({ length: Math.round(Math.max(40, ng)) }, () => makeGrain(true));
        }

        function makeGrain(init) {
            const v = rnd(220, 660) * wind;
            return {
                x: init ? rnd(0, w) : rnd(-w * 0.4, -12),
                y: rnd(-0.05, 1.05) * h,
                v,
                len: rnd(18, 68) * (0.55 + v / 900),
                drift: rnd(-0.22, 0.18) * v,
                o: rnd(0.25, 0.75),
                lw: rnd(0.9, 2.4),
                ph: rnd(0, Math.PI * 2),
            };
        }
        seed();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t, dt) {
                /* пыльные пелены: вытянутые мягкие пятна, летят с ветром */
                for (const v of veils) {
                    v.x += v.v * dt;
                    const y = v.y + Math.sin(t * v.sw + v.ph) * 0.04 * h;
                    const rx = v.r * 1.9;
                    const ry = v.r * 0.72;
                    if (v.x - rx > w) {
                        v.x = -rx - rnd(0, w * 0.2);
                        v.y = rnd(0.1, 0.95) * h;
                    }
                    ctx.globalAlpha = clamp(alpha * v.a * v.o * 2.6, 0, 0.8);
                    ctx.drawImage(sprite, v.x - rx, y - ry, rx * 2, ry * 2);
                }

                /* струи песка */
                ctx.lineCap = 'round';
                for (const g of grains) {
                    g.x += g.v * dt;
                    g.y += (g.drift + Math.sin(t * 1.1 + g.ph) * 18) * dt;
                    if (g.x - g.len > w + 40) {
                        Object.assign(g, makeGrain(false));
                        continue;
                    }
                    if (g.y < -40) g.y = h + 40;
                    if (g.y > h + 40) g.y = -40;

                    const a = clamp(g.o * alpha * 3.4, 0.08, 0.9);
                    ctx.strokeStyle = `rgba(${color},${a})`;
                    ctx.lineWidth = g.lw;
                    ctx.beginPath();
                    ctx.moveTo(g.x, g.y);
                    ctx.lineTo(g.x - g.len, g.y - g.len * 0.13);
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
                ctx.lineCap = 'butt';
            },
        };
    },
});
