/* Конфетти — цветные бумажные квадратики. Падают медленно и плавно:
 * почти без веса, с лёгким покачиванием, медленным вращением и переворотом
 * (как настоящие бумажные конфетти, планирующие в воздухе).
 * Для дня рождения и праздничных сцен. */
import { registerEffect, rnd } from '../engine.js'
import { createPool } from '../pool.js';

const CONFETTI_COLORS = [
    '255,90,110', '255,176,72', '255,232,100', '130,235,120',
    '90,210,255', '130,150,255', '210,120,255', '255,120,220',
    '120,255,220', '255,140,160',
];

registerEffect({
    id: 'confetti',
    name: 'Конфетти',
    icon: '🎊',
    group: 'magic',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const count = p.count ?? 32;
        /* Малая гравитация и небольшой предел скорости — конфетти не «падает
           камнем», а почти сразу выходит на спокойное планирование. */
        const gravity = p.gravity ?? 26;
        const fall = Array.isArray(p.fall) ? p.fall : [22, 54];
        const swayRange = Array.isArray(p.sway) ? p.sway : [16, 48];
        const drift = p.drift ?? 14;
        const spinMax = p.spin ?? 0.8;
        let pool = null;

        function reset(c, init) {
            /* Часть конфетти уже в кадре при включении сцены, остальные сыплются сверху */
            c.x = rnd(0, w);
            c.y = init ? rnd(-h * 0.35, h * 0.92) : rnd(-h * 0.35, -16);
            c.vx = rnd(-drift, drift);
            c.vy = rnd(fall[0] * 0.5, fall[1] * 0.8);
            c.maxVy = rnd(fall[0], fall[1]);
            c.swayAmp = rnd(swayRange[0], swayRange[1]);
            c.swayFreq = rnd(0.35, 0.9);
            c.ph = rnd(0, Math.PI * 2);
            c.angle = rnd(0, Math.PI * 2);
            c.spin = rnd(-spinMax, spinMax);
            c.flipPh = rnd(0, Math.PI * 2);
            c.flipSp = rnd(1.1, 2.6);
            c.size = rnd(4.5, 10);
            c.color = CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0];
            c.o = rnd(0.75, 1);
            c.active = true;
        }

        function make(init) {
            const c = {};
            reset(c, init);
            return c;
        }

        function seed() {
            const n = Math.round(count * (env.lite ? 0.5 : 1) * Math.min(1.6, env.density));
            if (!pool) {
                pool = createPool(Math.max(6, n), make, reset);
            } else {
                pool.resize(Math.max(6, n));
                pool.resetAll(true);
            }
        }

        seed();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t, dt) {
                pool.forEachActive(c => {
                    /* скорость падения ограничена: конфетти выходит на плавное планирование */
                    c.vy = Math.min(c.maxVy, c.vy + gravity * dt);
                    /* лёгкое покачивание влево-вправо + небольшой дрейф */
                    const wave = Math.cos(t * c.swayFreq + c.ph);
                    c.x += (c.vx + wave * c.swayAmp * c.swayFreq) * dt;
                    c.y += c.vy * dt;
                    c.angle += (c.spin + wave * 0.12) * dt;

                    if (c.y > h + 30) {
                        reset(c, false);
                        return;
                    }
                    if (c.x < -30) c.x = w + 30;
                    if (c.x > w + 30) c.x = -30;

                    /* переворот листочка: сплющиваем по вертикали — как будто крутится в воздухе */
                    const flip = 0.3 + 0.7 * Math.abs(Math.cos(t * c.flipSp + c.flipPh));
                    ctx.save();
                    ctx.translate(c.x, c.y);
                    ctx.rotate(c.angle);
                    ctx.scale(1, flip);
                    ctx.globalAlpha = c.o;
                    ctx.fillStyle = `rgb(${c.color})`;
                    ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size);
                    ctx.restore();
                });
            },
        };
    },
});
