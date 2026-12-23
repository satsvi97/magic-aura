/* Красные китайские фонарики: висят на ветру, покачиваются, светятся изнутри
 * и роняют вниз бахрому. Спрайт рисуется на канве эффекта, свечение — из
 * заранее собранного мягкого пятна. */
import { registerEffect, rnd, clamp, radialSprite } from '../engine.js';

/* Мягкий ореол вокруг фонарика: один спрайт на цвет. */
const glowCache = new Map();
function glowSprite(color) {
    if (!glowCache.has(color)) glowCache.set(color, radialSprite(color, 128, 0.3));
    return glowCache.get(color);
}

registerEffect({
    id: 'lanterns',
    name: 'Фонарики',
    icon: '🏮',
    group: 'magic',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '220,58,48';
        const glow = glowSprite(p.glow || '255,146,96');
        const want = p.count ?? 9;
        const sizeK = clamp(p.size ?? 1, 0.4, 2.2);
        const swayK = clamp(p.sway ?? 1, 0, 2.5);
        let list = [];

        function make(init) {
            const depth = rnd(0.55, 1.15);
            return {
                x: rnd(0.03, 0.97) * w,
                hang: rnd(0, 0.16) * h,
                r: rnd(0.028, 0.055) * Math.min(w, h) * sizeK * depth,
                sp: rnd(0.35, 0.8),
                ph: rnd(0, Math.PI * 2),
                amp: rnd(0.4, 1.1) * swayK,
                o: rnd(0.8, 1),
                depth,
                tassel: rnd(0.55, 0.9),
                age: init ? rnd(0, 10) : 0,
            };
        }

        function seed() {
            const n = Math.round(want * (env.lite ? 0.6 : 1) * clamp(env.density, 0.6, 2));
            list = Array.from({ length: Math.max(3, n) }, () => make(true));
            for (const l of list) l.x = rnd(0.03, 0.97) * w;
        }
        seed();

        function drawLantern(ctx, l, t) {
            const r = l.r;
            const tilt = Math.sin(t * l.sp + l.ph) * 0.1 * l.amp;
            const bob = Math.sin(t * l.sp * 0.7 + l.ph) * r * 0.25;

            ctx.save();
            ctx.translate(l.x, l.hang + bob);
            ctx.rotate(tilt);
            ctx.globalAlpha = l.o;

            /* шнурок от верхнего края экрана */
            ctx.strokeStyle = 'rgba(60,26,22,0.7)';
            ctx.lineWidth = Math.max(1, r * 0.05);
            ctx.beginPath();
            ctx.moveTo(0, -l.hang - 20);
            ctx.lineTo(0, 0);
            ctx.stroke();

            /* ореол */
            const gl = r * 6;
            ctx.globalAlpha = l.o * 0.5;
            ctx.drawImage(glow, -gl / 2, r * 0.6 - gl / 2, gl, gl);
            ctx.globalAlpha = l.o;

            /* тело: тёплый градиент изнутри, тёмная кромка снаружи */
            const grd = ctx.createRadialGradient(-r * 0.25, r * 0.55, r * 0.1, 0, r * 0.8, r * 1.15);
            grd.addColorStop(0, 'rgba(255,226,168,0.95)');
            grd.addColorStop(0.35, `rgba(${color},0.98)`);
            grd.addColorStop(1, 'rgba(96,16,20,0.98)');
            ctx.fillStyle = grd;
            ctx.beginPath();
            ctx.ellipse(0, r * 0.78, r, r * 0.9, 0, 0, Math.PI * 2);
            ctx.fill();

            /* рёбра */
            ctx.strokeStyle = 'rgba(72,12,16,0.5)';
            ctx.lineWidth = Math.max(0.8, r * 0.045);
            for (let i = 1; i < 6; i++) {
                const k = (i / 6) * 2 - 1;
                const rx = r * Math.abs(k);
                ctx.beginPath();
                ctx.ellipse(0, r * 0.78, Math.max(0.6, rx), r * 0.9 * Math.sqrt(Math.max(0, 1 - k * k * 0.92)), 0, 0, Math.PI * 2);
                ctx.stroke();
            }

            /* ободки сверху и снизу */
            ctx.fillStyle = 'rgba(58,30,20,0.92)';
            ctx.beginPath();
            ctx.ellipse(0, r * 0.02, r * 0.42, r * 0.14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(0, r * 1.62, r * 0.36, r * 0.12, 0, 0, Math.PI * 2);
            ctx.fill();

            /* верхняя петелька и бахрома снизу */
            ctx.strokeStyle = 'rgba(70,34,24,0.9)';
            ctx.lineWidth = Math.max(1, r * 0.07);
            ctx.beginPath();
            ctx.arc(0, -r * 0.08, r * 0.16, Math.PI, 0);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(150,26,26,0.95)';
            ctx.lineWidth = Math.max(1, r * 0.06);
            const tl = r * l.tassel;
            for (let i = -2; i <= 2; i++) {
                const k = i / 2;
                ctx.beginPath();
                ctx.moveTo(k * r * 0.2, r * 1.68);
                ctx.quadraticCurveTo(k * r * 0.5, r * 1.68 + tl * 0.6, k * r * 0.34, r * 1.68 + tl);
                ctx.stroke();
            }
            ctx.fillStyle = 'rgba(214,168,96,0.85)';
            ctx.beginPath();
            ctx.arc(0, r * 1.72, r * 0.1, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }

        return {
            resize(nw, nh) {
                const kx = nw / w;
                w = nw;
                h = nh;
                for (const l of list) l.x *= kx;
            },
            draw(ctx, t) {
                for (const l of list) drawLantern(ctx, l, t);
                ctx.globalAlpha = 1;
            },
        };
    },
});
