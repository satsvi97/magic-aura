/* Магический круг: вращающиеся кольца, знаки и звезда. Рисуется линиями каждый кадр —
 * геометрия лёгкая, зато круг остаётся чётким при любом размере экрана. */
import { registerEffect, clamp } from '../engine.js';

registerEffect({
    id: 'rune',
    name: 'Магический круг',
    icon: '💠',
    group: 'magic',
    blend: 'lighter',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '172,150,255';
        const size = clamp(p.size ?? 0.46, 0.12, 0.95);
        const cxK = clamp(p.x ?? 0.5, 0, 1);
        const cyK = clamp(p.y ?? 0.78, 0, 1);
        const speed = clamp(p.speed ?? 0.55, 0, 2.5);
        const alpha = clamp(p.alpha ?? 0.6, 0.05, 1);
        const glyphs = Math.round(clamp(p.glyphs ?? 24, 0, 48));

        function glyph(ctx, i, len, lw, a) {
            /* Знак из 2–3 штрихов: у каждого индекса свой детерминированный узор. */
            const hsh = (i * 2654435761) >>> 0;
            ctx.strokeStyle = `rgba(${color},${a})`;
            ctx.lineWidth = lw;
            ctx.lineCap = 'round';
            ctx.beginPath();
            const kind = hsh % 5;
            if (kind === 0) {
                ctx.moveTo(0, -len);
                ctx.lineTo(0, len);
                ctx.moveTo(-len * 0.55, 0);
                ctx.lineTo(len * 0.55, 0);
            } else if (kind === 1) {
                ctx.moveTo(-len * 0.5, len);
                ctx.lineTo(len * 0.5, -len);
                ctx.moveTo(-len * 0.5, -len * 0.2);
                ctx.lineTo(len * 0.6, len * 0.2);
            } else if (kind === 2) {
                ctx.moveTo(-len * 0.55, -len);
                ctx.lineTo(-len * 0.55, len);
                ctx.lineTo(len * 0.55, 0);
                ctx.closePath();
            } else if (kind === 3) {
                ctx.moveTo(0, -len);
                ctx.lineTo(len * 0.55, len);
                ctx.lineTo(-len * 0.55, len);
                ctx.closePath();
            } else {
                ctx.arc(0, 0, len * 0.65, 0, Math.PI * (hsh & 1 ? 1.5 : 1.9));
            }
            ctx.stroke();
        }

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
            },
            draw(ctx, t) {
                const R = Math.min(w, h) * size * 0.5;
                if (R < 12) return;
                const cx = w * cxK;
                const cy = h * cyK;
                const pulse = 0.82 + 0.18 * Math.sin(t * 1.15);
                const a = alpha * pulse;
                const lw = Math.max(1, R * 0.011);
                const rot = t * speed;

                ctx.save();
                ctx.translate(cx, cy);

                /* мягкое внешнее кольцо */
                ctx.strokeStyle = `rgba(${color},${a * 0.28})`;
                ctx.lineWidth = lw * 3.4;
                ctx.beginPath();
                ctx.arc(0, 0, R, 0, Math.PI * 2);
                ctx.stroke();

                /* внешние кольца и знаки */
                ctx.save();
                ctx.rotate(rot);
                ctx.strokeStyle = `rgba(${color},${a})`;
                ctx.lineWidth = lw;
                ctx.beginPath();
                ctx.arc(0, 0, R, 0, Math.PI * 2);
                ctx.moveTo(R * 0.86, 0);
                ctx.arc(0, 0, R * 0.86, 0, Math.PI * 2);
                ctx.stroke();

                /* деления между кольцами */
                ctx.strokeStyle = `rgba(${color},${a * 0.55})`;
                ctx.lineWidth = lw * 0.8;
                ctx.beginPath();
                for (let i = 0; i < 48; i++) {
                    const ang = (i / 48) * Math.PI * 2;
                    const r0 = R * (i % 4 === 0 ? 0.8 : 0.84);
                    ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
                    ctx.lineTo(Math.cos(ang) * R * 0.86, Math.sin(ang) * R * 0.86);
                }
                ctx.stroke();

                const n = glyphs;
                if (n > 0) {
                    const gr = R * 0.93;
                    const gl = R * 0.035;
                    for (let i = 0; i < n; i++) {
                        const ang = (i / n) * Math.PI * 2;
                        ctx.save();
                        ctx.rotate(ang);
                        ctx.translate(gr, 0);
                        ctx.rotate(Math.PI / 2);
                        glyph(ctx, i, gl, lw * 0.8, a * 0.9);
                        ctx.restore();
                    }
                }
                ctx.restore();

                /* внутренний контур и звезда: вращаются навстречу */
                ctx.save();
                ctx.rotate(-rot * 0.7);
                const r2 = R * 0.62;
                ctx.strokeStyle = `rgba(${color},${a * 0.7})`;
                ctx.lineWidth = lw * 0.9;
                ctx.beginPath();
                ctx.arc(0, 0, r2, 0, Math.PI * 2);
                ctx.stroke();

                const rStar = R * 0.6;
                for (let s = 0; s < 2; s++) {
                    ctx.beginPath();
                    for (let i = 0; i < 3; i++) {
                        const ang = (i / 3) * Math.PI * 2 + s * (Math.PI / 3);
                        const x = Math.cos(ang) * rStar;
                        const y = Math.sin(ang) * rStar;
                        if (i === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.closePath();
                    ctx.stroke();
                }

                /* точки на внутреннем кольце */
                ctx.fillStyle = `rgba(${color},${a * 0.85})`;
                for (let i = 0; i < 6; i++) {
                    const ang = (i / 6) * Math.PI * 2;
                    ctx.beginPath();
                    ctx.arc(Math.cos(ang) * r2, Math.sin(ang) * r2, lw * 1.5, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();

                /* центр: маленький пульсирующий ромб */
                const rc = R * 0.12;
                ctx.rotate(rot * 1.2);
                ctx.strokeStyle = `rgba(${color},${a})`;
                ctx.lineWidth = lw;
                ctx.beginPath();
                ctx.moveTo(0, -rc);
                ctx.lineTo(rc, 0);
                ctx.lineTo(0, rc);
                ctx.lineTo(-rc, 0);
                ctx.closePath();
                ctx.stroke();
                ctx.restore();
            },
        };
    },
});
