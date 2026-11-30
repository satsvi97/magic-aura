/*
 * Щупальца из углов: постоянный фон, без событий.
 *
 * Осевая линия гнётся синусом по сегментам, силуэт — одна заливка,
 * кромка — один штрих. Три щупальца стоят дешевле дождя, поэтому
 * можно держать их всегда, а не «выныривать раз в полминуты».
 */
import { registerEffect, rnd, clamp } from '../engine.js';

const SEG = 11;

registerEffect({
    id: 'tentacles',
    name: 'Щупальца',
    icon: '🐙',
    group: 'ambient',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '16,58,52';
        const rim = p.rim || '110,226,206';
        const alpha = clamp(p.alpha ?? 0.95, 0.1, 1);
        const scale = p.scale ?? 1;
        const count = clamp(Math.round(p.count ?? 3), 1, 4);
        let arms = [];

        function seed() {
            const base = Math.min(w, h);
            /* на телефоне (lite) щупальца мельче: там они и заметнее, и дороже */
            const size = base * (env.lite ? 0.88 : 1) * scale;
            const len = size * 0.36;
            const width = size * 0.048;
            /* базы вынесены за кадр: щупальце вползает из угла, а не растёт из точки.
               правые сдвинуты за кромку на свою полуширину и входят по диагонали:
               иначе на краю экрана висел ровный срез силуэта */
            const spots = [
                { x: -0.01, y: 1, a: -1.35, len: 1, w: 1, ph: 0, curl: 0.03 },
                { x: 1.05, y: 1, a: -2.45, len: 0.95, w: 0.85, ph: 2.1, curl: -0.035 },
                { x: 1.05, y: 0.02, a: 2.2, len: 0.95, w: 0.85, ph: 4.2, curl: 0.03 },
            ];
            arms = spots.slice(0, count).map((s) => ({
                ...s,
                len: len * s.len * rnd(0.92, 1.08),
                width: width * s.w,
                sp: rnd(0.28, 0.42),
            }));
        }
        seed();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t) {
                const shift = env.shift ? env.shift(0.5) : { x: 0, y: 0 };

                for (const a of arms) {
                    const pts = [];
                    let x = a.x * w + shift.x * 0.6;
                    let y = a.y * h + shift.y * 0.6;
                    let ang = a.a;
                    const step = a.len / SEG;

                    for (let i = 0; i <= SEG; i++) {
                        pts.push({ x, y });
                        ang += Math.sin(t * a.sp + a.ph + i * 0.55) * 0.13;
                        ang += a.curl * (0.4 + i / SEG);
                        x += Math.cos(ang) * step;
                        y += Math.sin(ang) * step;
                    }

                    const left = [];
                    const right = [];
                    for (let i = 0; i <= SEG; i++) {
                        const q = pts[Math.min(SEG, i + 1)];
                        const r = pts[Math.max(0, i - 1)];
                        const dx = q.x - r.x;
                        const dy = q.y - r.y;
                        const d = Math.hypot(dx, dy) || 1;
                        const nx = -dy / d;
                        const ny = dx / d;
                        const wI = a.width * (1 - i / SEG) ** 1.05;
                        left.push({ x: pts[i].x + nx * wI, y: pts[i].y + ny * wI });
                        right.push({ x: pts[i].x - nx * wI, y: pts[i].y - ny * wI });
                    }

                    ctx.beginPath();
                    ctx.moveTo(left[0].x, left[0].y);
                    for (let i = 1; i <= SEG; i++) ctx.lineTo(left[i].x, left[i].y);
                    for (let i = SEG; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
                    ctx.closePath();
                    ctx.fillStyle = `rgba(${color},${alpha})`;
                    ctx.fill();

                    /* светящаяся кромка с обеих сторон: силуэт читается на тёмной воде */
                    ctx.strokeStyle = `rgba(${rim},${env.lite ? 0.17 : 0.3})`;
                    ctx.lineWidth = 1.2;
                    ctx.stroke();

                    /* присоски: мелкие точки по оси, стороны чередуются —
                       иначе щупальце выглядит гладким шлангом */
                    const dot = env.lite ? 0.13 : 0.2;
                    for (let i = 2; i < SEG; i++) {
                        const q = pts[i];
                        const r = pts[i - 1];
                        const ddx = q.x - r.x;
                        const ddy = q.y - r.y;
                        const d = Math.hypot(ddx, ddy) || 1;
                        const wI = a.width * (1 - i / SEG) ** 1.05;
                        const s = i % 2 ? 1 : -1;
                        const cx = q.x + (-ddy / d) * wI * 0.5 * s;
                        const cy = q.y + (ddx / d) * wI * 0.5 * s;
                        const rr = Math.max(0.7, wI * 0.22);
                        if (rr < 1) continue;
                        ctx.beginPath();
                        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
                        ctx.fillStyle = `rgba(${rim},${dot})`;
                        ctx.fill();
                    }

                    /* мягкий блик по осевой: щупальце выглядит мокрым, а не плоским */
                    ctx.beginPath();
                    ctx.moveTo(pts[0].x, pts[0].y);
                    for (let i = 1; i <= SEG; i++) ctx.lineTo(pts[i].x, pts[i].y);
                    ctx.strokeStyle = `rgba(${rim},0.07)`;
                    ctx.lineWidth = a.width * 0.3;
                    ctx.stroke();
                }
            },
        };
    },
});
