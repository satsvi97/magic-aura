/* Игральные карты для «Алисы»: падают, кувыркаются и показывают масть.
 * Спрайты рисуются один раз: рубашка + масть (♥ ♦ ♣ ♠) геометрией, без шрифтов. */
import { registerEffect, rnd, clamp } from '../engine.js';

const CW = 46;
const CH = 66;

function suit(g, kind, x, y, s, color) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = color;
    g.beginPath();
    if (kind === 0) {
        /* черви */
        g.moveTo(0, 10);
        g.bezierCurveTo(-14, -2, -9, -12, 0, -5);
        g.bezierCurveTo(9, -12, 14, -2, 0, 10);
        g.fill();
    } else if (kind === 1) {
        /* бубны */
        g.moveTo(0, -11);
        g.lineTo(8, 0);
        g.lineTo(0, 11);
        g.lineTo(-8, 0);
        g.closePath();
        g.fill();
    } else if (kind === 2) {
        /* трефы */
        g.arc(-5, -4, 5, 0, Math.PI * 2);
        g.arc(5, -4, 5, 0, Math.PI * 2);
        g.arc(0, 4, 5, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.moveTo(-1.4, 6);
        g.lineTo(1.4, 6);
        g.lineTo(3.2, 11);
        g.lineTo(-3.2, 11);
        g.closePath();
        g.fill();
    } else {
        /* пики */
        g.moveTo(0, -11);
        g.bezierCurveTo(12, -2, 10, 8, 0, 8);
        g.bezierCurveTo(-10, 8, -12, -2, 0, -11);
        g.fill();
        g.beginPath();
        g.moveTo(-1.6, 7);
        g.lineTo(1.6, 7);
        g.lineTo(3.4, 12);
        g.lineTo(-3.4, 12);
        g.closePath();
        g.fill();
    }
    g.restore();
}

function cardSprite(kind, red) {
    const c = document.createElement('canvas');
    c.width = CW;
    c.height = CH;
    const g = c.getContext('2d');
    const r = 6;
    /* лицо карты */
    g.fillStyle = 'rgba(244,238,228,0.96)';
    g.beginPath();
    g.moveTo(r, 0);
    g.lineTo(CW - r, 0);
    g.quadraticCurveTo(CW, 0, CW, r);
    g.lineTo(CW, CH - r);
    g.quadraticCurveTo(CW, CH, CW - r, CH);
    g.lineTo(r, CH);
    g.quadraticCurveTo(0, CH, 0, CH - r);
    g.lineTo(0, r);
    g.quadraticCurveTo(0, 0, r, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(40,26,34,0.55)';
    g.lineWidth = 1.2;
    g.stroke();

    const ink = red ? 'rgba(176,26,44,0.95)' : 'rgba(32,26,34,0.95)';
    suit(g, kind, CW / 2, CH / 2 - 2, 1.5, ink);
    suit(g, kind, 7, 9, 0.42, ink);
    suit(g, kind, CW - 7, CH - 9, 0.42, ink);
    return c;
}

const SPRITES = [0, 1, 2, 3].map((k) => cardSprite(k, k < 2));

registerEffect({
    id: 'cards',
    name: 'Карты',
    icon: '🃏',
    group: 'air',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const want = p.count ?? 12;
        const sizeK = clamp(p.size ?? 1, 0.4, 2);
        const wind = p.wind ?? 0.22;
        let list = [];

        function make(init) {
            const depth = rnd(0.6, 1.2);
            return {
                x: init ? rnd(0, w) : rnd(-0.15, 1.15) * w,
                y: init ? rnd(-h * 0.2, h) : rnd(-h * 0.3, -30),
                v: rnd(30, 70) * (0.75 + depth * 0.45),
                size: rnd(34, 56) * sizeK * depth,
                a: rnd(0, Math.PI * 2),
                spin: rnd(-1.6, 1.6),
                ph: rnd(0, Math.PI * 2),
                sway: rnd(10, 40),
                o: rnd(0.7, 1),
                sp: SPRITES[(Math.random() * SPRITES.length) | 0],
                depth,
            };
        }

        function seed() {
            const n = Math.round(want * (env.lite ? 0.5 : 1) * clamp(env.density, 0.6, 2));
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
                const kick = env.kick ? env.kick() : 0;
                for (const c of list) {
                    c.y += c.v * dt * (1 + kick * 1.3);
                    c.x += (wind * 80 + Math.sin(t * 1.1 + c.ph) * c.sway) * dt;
                    c.a += c.spin * dt;
                    if (c.y > h + 70) Object.assign(c, make(false));
                    if (c.x < -90) c.x = w + 70;
                    if (c.x > w + 90) c.x = -70;

                    const dw = c.size;
                    const dh = c.size * (CH / CW);
                    const flip = 0.25 + 0.75 * Math.abs(Math.cos(t * 1.9 + c.ph));

                    ctx.save();
                    ctx.translate(c.x, c.y);
                    ctx.rotate(c.a);
                    ctx.scale(flip, 1);
                    ctx.globalAlpha = clamp(c.o, 0.1, 1);
                    ctx.drawImage(c.sp, -dw / 2, -dh / 2, dw, dh);
                    ctx.restore();
                }
                ctx.globalAlpha = 1;
            },
        };
    },
});
