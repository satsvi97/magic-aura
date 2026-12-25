/* Тонкие трещинки по краям экрана — хрупкий рисунок, будто стекло начало
 * трескаться от кромки. Деликатные, почти статичные, с лёгким мерцанием. */
import { registerEffect, rnd, clamp } from '../engine.js';

registerEffect({
    id: 'cracks',
    name: 'Трещинки',
    icon: '🪟',
    group: 'ambient',
    blend: 'lighter',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '208,222,246';
        const count = clamp(p.count ?? 7, 2, 20);
        const alpha = clamp(p.alpha ?? 1, 0.2, 2);
        const sizeK = clamp(p.size ?? 1, 0.4, 2.5);
        let cracks = [];

        function grow(x, y, ang, len, depth, segs) {
            let px = x;
            let py = y;
            let a = ang;
            for (let i = 0; i < len; i++) {
                a += rnd(-0.45, 0.45);
                const step = rnd(7, 20) * sizeK;
                const nx = px + Math.cos(a) * step;
                const ny = py + Math.sin(a) * step;
                segs.push([px, py, nx, ny]);
                px = nx;
                py = ny;
                if (depth > 0 && Math.random() < 0.45) {
                    grow(px, py, a + rnd(0.35, 0.9) * (Math.random() < 0.5 ? 1 : -1), Math.max(1, Math.round(len * 0.45)), depth - 1, segs);
                }
            }
        }

        function seed() {
            cracks = [];
            const n = Math.round(count * (env.lite ? 0.6 : 1));
            for (let i = 0; i < n; i++) {
                const segs = [];
                const side = i % 4;
                if (side === 0) grow(rnd(0.04, 0.96) * w, 0, rnd(0.35, Math.PI - 0.35), 4, 1, segs);
                else if (side === 1) grow(rnd(0.04, 0.96) * w, h, rnd(Math.PI + 0.35, Math.PI * 2 - 0.35), 4, 1, segs);
                else if (side === 2) grow(0, rnd(0.06, 0.9) * h, rnd(-0.55, 0.55), 4, 1, segs);
                else grow(w, rnd(0.06, 0.9) * h, rnd(Math.PI - 0.55, Math.PI + 0.55), 4, 1, segs);
                cracks.push({ segs, ph: rnd(0, Math.PI * 2), sp: rnd(0.25, 0.65) });
            }
        }
        seed();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t) {
                ctx.lineCap = 'round';
                for (const c of cracks) {
                    const k = 0.65 + 0.35 * Math.sin(t * c.sp + c.ph);
                    ctx.strokeStyle = `rgba(${color},${(0.24 * alpha * k).toFixed(3)})`;
                    ctx.lineWidth = 0.75;
                    ctx.beginPath();
                    for (const [x1, y1, x2, y2] of c.segs) {
                        ctx.moveTo(x1, y1);
                        ctx.lineTo(x2, y2);
                    }
                    ctx.stroke();
                    /* лёгкий блик на крупных сегментах */
                    ctx.strokeStyle = `rgba(${color},${(0.16 * alpha * k).toFixed(3)})`;
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    for (let i = 0; i < c.segs.length; i += 3) {
                        const [x1, y1, x2, y2] = c.segs[i];
                        ctx.moveTo(x1, y1);
                        ctx.lineTo(x2, y2);
                    }
                    ctx.stroke();
                }
                ctx.lineCap = 'butt';
            },
        };
    },
});
