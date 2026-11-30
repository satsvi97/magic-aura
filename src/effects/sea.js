/*
 * Море: тёмные валы у нижней кромки, пена по гребням и блёстки на воде.
 *
 * Волна считается по синусам, а не по частицам: на кадр — несколько
 * заливок и штрихи. Дешевле дождя, поэтому море можно держать на
 * телефоне без урезания остальной сцены.
 *
 * Ближний вал рисуется не здесь, а в drawFront: движок отдаёт его полосе
 * поверх чата, чтобы вода заходила на текст. Дальние остаются под текстом.
 */
import { registerEffect, rnd, clamp } from '../engine.js';

/* Точки на ширину экрана: 44 плюс сглаживание через середины отрезков —
   на широком окне гребень перестаёт быть ломаной. */
const STEPS = 44;
const ZERO = { x: 0, y: 0 };

registerEffect({
    id: 'sea',
    name: 'Волны',
    icon: '🌊',
    group: 'ground',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '4,14,14';
        const crest = p.crest || '128,228,208';
        /* level — линия воды: доля высоты, ниже неё начинаются валы */
        const level = clamp(p.level ?? 0.74, 0.4, 0.94);
        const count = clamp(Math.round(p.bands ?? 3), 1, 4);
        const foamOn = p.foam !== false && !env.lite;
        /* прозрачность ближнего вала поверх чата: текст под водой должен читаться */
        const frontAlpha = clamp(p.frontAlpha ?? 0.42, 0.1, 1);
        let bands = [];
        let front = null;
        let sparks = [];
        let glow = null;
        const ys = new Float32Array(STEPS + 1);

        function seed() {
            glow = null;
            bands = Array.from({ length: count }, (_, i) => {
                const k = count === 1 ? 0 : i / (count - 1);
                return {
                    /* дальний вал выше и мутнее, ближний — ниже, темнее и крупнее */
                    y: h * (level + k * 0.08),
                    k,
                    amp: h * (0.008 + k * 0.02),
                    len: w * (0.85 - k * 0.3) * rnd(0.85, 1.15),
                    sp: 0.32 + k * 0.34,
                    ph: rnd(0, Math.PI * 2),
                    a: 0.4 + k * 0.58,
                    shift: 0.2 + k * 0.4,
                    foam: foamOn && k > 0.45,
                    grd: null,
                };
            });
            /* при одном вале он и есть ближний */
            front = count > 1 ? bands[count - 1] : null;

            /* блёстки: короткие блики на воде, гаснут и вспыхивают сами */
            sparks = Array.from({ length: env.lite ? 12 : 26 }, () => ({
                x: rnd(0, w),
                y: h * (level + rnd(0.02, 0.26)),
                len: rnd(2, 9),
                o: rnd(0.08, 0.3),
                sp: rnd(0.6, 2.2),
                ph: rnd(0, Math.PI * 2),
            }));
        }
        seed();

        const wave = (b, x, t) => {
            /* ветер сцены дует вправо (дождь летит вправо), поэтому и вал идёт
               вправо: фаза убывает по времени */
            const u = (x / b.len) * Math.PI * 2 - t * b.sp + b.ph;
            return b.y + Math.sin(u) * b.amp + Math.sin(u * 2.1 + b.ph) * b.amp * 0.2;
        };

        /* Градиент зависит только от высоты вала, поэтому кэшируется. */
        function fillFor(ctx, b, fadeOut) {
            if (fadeOut) {
                if (b.grdF) return b.grdF;
                const g = ctx.createLinearGradient(0, b.y - b.amp * 2, 0, h);
                /* передний вал гаснет книзу: под ним читаются и текст, и поле ввода */
                g.addColorStop(0, `rgba(${crest},0.15)`);
                g.addColorStop(0.22, `rgba(${color},${(b.a * 0.62).toFixed(3)})`);
                g.addColorStop(1, `rgba(${color},${(b.a * 0.1).toFixed(3)})`);
                b.grdF = g;
                return g;
            }
            if (b.grd) return b.grd;
            const g = ctx.createLinearGradient(0, b.y - b.amp * 2, 0, b.y + h * 0.12);
            /* верх вала ловит свет: бирюзовая кромка, ниже — почти чёрная толща */
            g.addColorStop(0, `rgba(${crest},${(0.26 - b.k * 0.1).toFixed(3)})`);
            g.addColorStop(0.32, `rgba(${color},${(b.a * 0.95).toFixed(3)})`);
            g.addColorStop(1, `rgba(${color},${b.a.toFixed(3)})`);
            b.grd = g;
            return g;
        }

        /* Гребень: точки по синусам, между ними квадратичные сегменты через
           середины — линия гладкая при любом шаге и без сплайнов. */
        function crestPath(ctx, b, t, shift) {
            const dx = shift.x * b.shift;
            const dy = shift.y * b.shift * 0.5;
            for (let i = 0; i <= STEPS; i++) ys[i] = wave(b, (w * i) / STEPS - dx, t) + dy;

            ctx.beginPath();
            ctx.moveTo(0, ys[0]);
            for (let i = 1; i <= STEPS; i++) {
                const x1 = (w * i) / STEPS;
                ctx.quadraticCurveTo((w * (i - 1)) / STEPS, ys[i - 1], (x1 + (w * (i - 1)) / STEPS) / 2, (ys[i - 1] + ys[i]) / 2);
            }
            ctx.lineTo(w, ys[STEPS]);
        }

        function paintBand(ctx, b, t, shift, fadeOut) {
            crestPath(ctx, b, t, shift);
            ctx.lineTo(w, h + 2);
            ctx.lineTo(0, h + 2);
            ctx.closePath();
            ctx.fillStyle = fillFor(ctx, b, fadeOut);
            ctx.fill();

            /* Кромка вала: даже без пены видно, где кончается вода и
               начинается следующий вал. */
            crestPath(ctx, b, t, shift);
            ctx.strokeStyle = `rgba(${crest},${(0.12 + b.k * 0.12).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            /* Пена рваная: каждый отрезок гребня светится по-своему,
               сплошная линия выглядела бы проводом. */
            if (!b.foam) return;
            ctx.lineWidth = 1.6;
            const dx = shift.x * b.shift;
            for (let i = 0; i < STEPS; i++) {
                const x0 = (w * i) / STEPS;
                const u = ((x0 - dx) / b.len) * Math.PI * 2 - t * b.sp + b.ph;
                const k = Math.max(0, Math.sin(u)) ** 2;
                if (k < 0.12) continue;
                ctx.strokeStyle = `rgba(${crest},${(0.6 * k).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(x0, ys[i]);
                ctx.lineTo((w * (i + 1)) / STEPS, ys[i + 1]);
                ctx.stroke();
            }
        }

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t) {
                const shift = env.shift ? env.shift(0.5) : ZERO;

                /* Свечение над водой: контраст неба и валов не должен зависеть
                   от ползунка «фон сцены», поэтому горизонт светится здесь. */
                const gy = h * level;
                if (!glow) {
                    glow = ctx.createLinearGradient(0, gy - h * 0.26, 0, gy + h * 0.06);
                    glow.addColorStop(0, `rgba(${crest},0)`);
                    glow.addColorStop(0.75, `rgba(${crest},0.2)`);
                    glow.addColorStop(1, `rgba(${crest},0.12)`);
                }
                ctx.fillStyle = glow;
                ctx.fillRect(0, gy - h * 0.26, w, h * 0.32);

                for (const b of bands) {
                    if (b === front && count > 1) continue;
                    paintBand(ctx, b, t, shift);
                }

                /* Блёстки поверх воды: лунная рябь, без ассетов. */
                ctx.lineWidth = 1;
                for (const s of sparks) {
                    const a = s.o * (0.35 + 0.65 * Math.max(0, Math.sin(t * s.sp + s.ph)));
                    if (a < 0.02) continue;
                    ctx.strokeStyle = `rgba(${crest},${a.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(s.x + shift.x * 0.5, s.y + shift.y * 0.5);
                    ctx.lineTo(s.x + s.len + shift.x * 0.5, s.y + shift.y * 0.5);
                    ctx.stroke();
                }
            },
            /* Ближний вал — поверх чата, полупрозрачный: движок уже сдвинул
               канву, поэтому координаты те же, что в draw. */
            drawFront(ctx, t) {
                if (!front) return;
                const shift = env.shift ? env.shift(0.5) : ZERO;
                ctx.save();
                ctx.globalAlpha = frontAlpha;
                paintBand(ctx, front, t, shift, true);
                ctx.restore();
            },
        };
    },
});
