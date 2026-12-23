/* Розы для готики: тяжёлые тёмно-красные лепестки медленно падают и вращаются,
 * изредка в кадре распускается целая роза. Спрайты — один раз на цвет. */
import { registerEffect, rnd, clamp } from '../engine.js';

const S = 64;

function petalSprite(color) {
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    g.translate(S / 2, S / 2);
    const grd = g.createLinearGradient(0, -S * 0.4, 0, S * 0.4);
    grd.addColorStop(0, `rgba(${color},0.98)`);
    grd.addColorStop(0.6, `rgba(${color},0.85)`);
    grd.addColorStop(1, 'rgba(52,4,10,0.9)');
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(0, -S * 0.36);
    g.bezierCurveTo(S * 0.34, -S * 0.28, S * 0.3, S * 0.16, 0, S * 0.34);
    g.bezierCurveTo(-S * 0.3, S * 0.16, -S * 0.34, -S * 0.28, 0, -S * 0.36);
    g.fill();
    /* прожилка и мягкий свет по краю */
    g.strokeStyle = 'rgba(255,190,190,0.22)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, -S * 0.3);
    g.quadraticCurveTo(S * 0.04, 0, 0, S * 0.28);
    g.stroke();
    return c;
}

function roseSprite(color) {
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    g.translate(S / 2, S / 2);
    /* спираль бутона: несколько вложенных лепестков */
    for (let ring = 3; ring >= 0; ring--) {
        const r = S * (0.1 + ring * 0.095);
        const grd = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
        grd.addColorStop(0, `rgba(${color},1)`);
        grd.addColorStop(1, 'rgba(70,6,14,0.98)');
        g.fillStyle = grd;
        g.beginPath();
        for (let i = 0; i <= 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            const rr = r * (0.82 + 0.18 * Math.sin(a * 5 + ring));
            const x = Math.cos(a) * rr;
            const y = Math.sin(a) * rr;
            if (i === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
        }
        g.closePath();
        g.fill();
    }
    g.fillStyle = 'rgba(255,170,170,0.18)';
    g.beginPath();
    g.arc(-S * 0.06, -S * 0.06, S * 0.07, 0, Math.PI * 2);
    g.fill();
    return c;
}

registerEffect({
    id: 'roses',
    name: 'Розы',
    icon: '🌹',
    group: 'air',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const colors = Array.isArray(p.colors) && p.colors.length ? p.colors : ['196,26,48', '150,16,38', '226,60,76'];
        const petals = colors.map(petalSprite);
        const blooms = colors.map(roseSprite);
        const want = p.count ?? 20;
        const sizeK = clamp(p.size ?? 1, 0.4, 2);
        const wind = p.wind ?? 0.25;
        const bloomChance = clamp(p.blooms ?? 0.18, 0, 1);
        let list = [];

        function make(init) {
            const depth = rnd(0.55, 1.2);
            const bloom = Math.random() < bloomChance;
            return {
                x: init ? rnd(0, w) : rnd(-0.15, 1.15) * w,
                y: init ? rnd(-h * 0.1, h) : rnd(-h * 0.2, -20),
                v: rnd(24, 62) * (0.7 + depth * 0.5),
                size: (bloom ? rnd(56, 88) : rnd(38, 68)) * sizeK * depth,
                spin: rnd(-1.1, 1.1),
                a: rnd(0, Math.PI * 2),
                ph: rnd(0, Math.PI * 2),
                sway: rnd(8, 34),
                o: rnd(0.78, 1),
                img: bloom ? blooms[(Math.random() * blooms.length) | 0] : petals[(Math.random() * petals.length) | 0],
                depth,
            };
        }

        function seed() {
            const n = Math.round(want * (env.lite ? 0.5 : 1) * clamp(env.density, 0.6, 2));
            list = Array.from({ length: Math.max(4, n) }, () => make(true));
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
                for (const r of list) {
                    r.y += r.v * dt * (1 + kick * 1.4);
                    r.x += (wind * 90 + Math.sin(t * 0.9 + r.ph) * r.sway) * dt;
                    r.a += r.spin * dt;
                    if (r.y > h + 60) Object.assign(r, make(false));
                    if (r.x < -80) r.x = w + 60;
                    if (r.x > w + 80) r.x = -60;

                    ctx.save();
                    ctx.translate(r.x, r.y);
                    ctx.rotate(r.a);
                    /* лепесток «переворачивается»: сжимаем по X, как настоящий */
                    ctx.scale(0.55 + 0.45 * Math.abs(Math.cos(t * 1.6 + r.ph)), 1);
                    ctx.globalAlpha = clamp(r.o, 0.1, 1);
                    ctx.drawImage(r.img, -r.size / 2, -r.size / 2, r.size, r.size);
                    ctx.restore();
                }
                ctx.globalAlpha = 1;
            },
        };
    },
});
