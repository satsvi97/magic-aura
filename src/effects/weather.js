/* Осадки: дождь и снег. Оба эффекта живут в общем canvas движка.
 * Частицы переиспользуются через пул (pool.js) вместо постоянного создания —
 * меньше мусора для GC, стабильнее FPS при ресайте и респауне. */
import { registerEffect, rnd, clamp, budget, gust, radialSprite } from '../engine.js'
import { createPool } from '../pool.js';

/* ---------- дождь ---------- */
registerEffect({
    id: 'rain',
    name: 'Дождь',
    icon: '🌧',
    group: 'precip',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '186,214,255';
        const wind = p.wind ?? 0.22;
        const lenK = p.len ?? 1;
        let pool = null;

        function reset(d, init) {
            const v = rnd(760, 1400) * (env.lite ? 0.9 : 1);
            const o = rnd(0.14, 0.46);
            d.x = rnd(-0.25, 1.15) * w;
            d.y = init ? rnd(0, h) : rnd(-h * 0.4, 0);
            d.v = v;
            d.l = rnd(10, 38) * lenK;
            d.o = o;
            d.b = Math.min(2, Math.floor((o - 0.14) / 0.11));
            d.w = rnd(0.7, 1.4);
            d.active = true;
        }

        function make(init) {
            const d = {};
            reset(d, init);
            return d;
        }

        function seed() {
            const n = budget(w, h, 8600, 40, 260, env);
            if (!pool) {
                pool = createPool(n, make, reset);
            } else {
                pool.resize(n);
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
                ctx.lineCap = 'round';
                const kick = 1 + (env.kick ? env.kick() : 0) * 2.4;
                pool.forEachActive(d => {
                    d.y += d.v * dt;
                    d.x += d.v * wind * kick * dt;
                    if (d.y - d.l > h + 20) {
                        reset(d, false);
                        return;
                    }
                    if (d.x > w + 40) d.x -= w + 80;
                    if (d.x < -40) d.x += w + 80;
                });

                /* три прохода по прозрачности: три stroke вместо сотни */
                for (let b = 0; b < 3; b++) {
                    ctx.strokeStyle = `rgba(${color},${0.2 + b * 0.12})`;
                    ctx.lineWidth = 0.7 + b * 0.25;
                    ctx.beginPath();
                    let any = false;
                    pool.forEachActive(d => {
                        if (d.b !== b) return;
                        const k = d.l / Math.hypot(wind, 1);
                        any = true;
                        ctx.moveTo(d.x, d.y);
                        ctx.lineTo(d.x - wind * k, d.y - k);
                    });
                    if (any) ctx.stroke();
                }
            },
        };
    },
});

/* ---------- снег ---------- */
registerEffect({
    id: 'snow',
    name: 'Снег',
    icon: '❄️',
    group: 'precip',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '236,240,255';
        const wind = p.wind ?? 0.06;
        const sizeK = p.size ?? 1;
        let pool = null;

        function reset(f, init) {
            const o = rnd(0.25, 0.8);
            f.x = rnd(-0.1, 1.1) * w;
            f.y = init ? rnd(0, h) : rnd(-h * 0.3, 0);
            f.r = rnd(0.8, 2.6) * sizeK;
            f.v = rnd(24, 78);
            f.sway = rnd(6, 26);
            f.ph = rnd(0, Math.PI * 2);
            f.sp = rnd(0.3, 1.1);
            f.o = o;
            f.b = Math.min(2, Math.floor((o - 0.25) / 0.2));
            f.active = true;
        }

        function make(init) {
            const f = {};
            reset(f, init);
            return f;
        }

        function seed() {
            const n = budget(w, h, 11000, 30, 220, env);
            if (!pool) {
                pool = createPool(n, make, reset);
            } else {
                pool.resize(n);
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
                ctx.fillStyle = `rgb(${color})`;
                const g = 1 + gust(t, 3.1) * 1.4 + (env.kick ? env.kick() : 0) * 2.6;
                pool.forEachActive(f => {
                    f.y += f.v * dt;
                    f.x += (Math.sin(t * f.sp + f.ph) * f.sway + f.v * wind * g) * dt;
                    if (f.y > h + 6) {
                        reset(f, false);
                        return;
                    }
                    if (f.x > w + 8) f.x -= w + 16;
                    if (f.x < -8) f.x += w + 16;
                });

                /* три группы по прозрачности: три fill вместо сотни */
                for (let b = 0; b < 3; b++) {
                    ctx.globalAlpha = 0.3 + b * 0.25;
                    ctx.beginPath();
                    let any = false;
                    pool.forEachActive(f => {
                        if (f.b !== b) return;
                        any = true;
                        ctx.moveTo(f.x + f.r, f.y);
                        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                    });
                    if (any) ctx.fill();
                }
                ctx.globalAlpha = 1;
            },
        };
    },
});

/* ---------- туман: медленные полосы, нарисованные мягкими градиентами ---------- */
registerEffect({
    id: 'mist',
    name: 'Туман',
    icon: '🌫',
    group: 'air',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '200,205,235';
        const sprite = radialSprite(color, 96, 0.45);
        let bands = [];

        function seed() {
            const n = env.lite ? 4 : 7;
            bands = Array.from({ length: n }, (_, i) => ({
                x: rnd(-0.3, 1.3) * w,
                y: rnd(0.1, 1) * h,
                r: rnd(0.35, 0.75) * Math.max(w, h),
                a: rnd(0.03, 0.09),
                vx: rnd(-14, 14),
                vy: rnd(-4, 4),
                ph: rnd(0, Math.PI * 2),
                sp: rnd(0.05, 0.18),
            }));
        }
        seed();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                seed();
            },
            draw(ctx, t, dt) {
                const shift = env.shift ? env.shift(1.1) : { x: 0, y: 0 };
                for (const b of bands) {
                    b.x += (b.vx + Math.sin(t * b.sp + b.ph) * 6) * dt;
                    b.y += b.vy * dt;
                    if (b.x < -b.r) b.x = w + b.r;
                    if (b.x > w + b.r) b.x = -b.r;
                    if (b.y < -b.r) b.y = h + b.r;
                    if (b.y > h + b.r) b.y = -b.r;

                    const bx = b.x + shift.x;
                    const by = b.y + shift.y;
                    ctx.globalAlpha = b.a;
                    ctx.drawImage(sprite, bx - b.r, by - b.r, b.r * 2, b.r * 2);
                }
                ctx.globalAlpha = 1;
            },
        };
    },
});

/* ---------- град: быстрый, с отскоком от нижней кромки ---------- */
registerEffect({
    id: 'hail',
    name: 'Град',
    icon: '🧊',
    group: 'precip',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '238,242,255';
        const wind = p.wind ?? 0.18;
        let pool = null;

        function reset(s, init) {
            s.x = rnd(-0.2, 1.2) * w;
            s.y = init ? rnd(0, h) : rnd(-h * 0.5, -10);
            s.r = rnd(1.5, 4.4);
            s.v = rnd(620, 1180);
            s.vy = s.v;
            s.o = rnd(0.35, 0.9);
            s.bounced = 0;
            s.active = true;
        }

        function make(init) {
            const s = {};
            reset(s, init);
            return s;
        }

        function seed() {
            const n = budget(w, h, 24000, 12, 90, env);
            if (!pool) {
                pool = createPool(n, make, reset);
            } else {
                pool.resize(n);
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
                pool.forEachActive(s => {
                    if (s.bounced > 0) {
                        s.bounced -= dt;
                        s.vy += 1900 * dt;
                        s.y += s.vy * dt;
                        s.x += s.v * wind * 0.6 * dt;
                        if (s.bounced <= 0) {
                            reset(s, false);
                            s.vy = s.v;
                        }
                        return;
                    }

                    s.y += s.vy * dt;
                    s.x += s.v * wind * dt;

                    if (s.y + s.r >= h) {
                        /* удар о «землю»: короткий подскок и исчезновение */
                        s.y = h - s.r;
                        s.vy = -s.vy * 0.28;
                        s.bounced = rnd(0.12, 0.26);
                        ctx.fillStyle = `rgba(${color},${s.o * 0.5})`;
                        ctx.beginPath();
                        ctx.ellipse(s.x, h - 1, s.r * 3.2, s.r * 0.7, 0, 0, Math.PI * 2);
                        ctx.fill();
                        return;
                    }
                    if (s.x < -30) s.x = w + 30;
                    if (s.x > w + 30) s.x = -30;

                    const k = clamp(s.o, 0.15, 1);
                    ctx.fillStyle = `rgba(${color},${k})`;
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                    ctx.fill();

                    /* лёгкий след за градиной */
                    ctx.strokeStyle = `rgba(${color},${k * 0.35})`;
                    ctx.lineWidth = Math.max(0.7, s.r * 0.55);
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(s.x - s.v * wind * 0.012, s.y - 14);
                    ctx.stroke();
                });
            },
        };
    },
});
