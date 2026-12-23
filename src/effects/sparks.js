/* Электроискры для грозы: мелкие быстрые разряды и редкие короткие дуги
 * по краям кадра. Всё аддитивное — светится поверх тёмной сцены. */
import { registerEffect, rnd, clamp, radialSprite } from '../engine.js';

registerEffect({
    id: 'sparks',
    name: 'Электроискры',
    icon: '🌩',
    group: 'precip',
    blend: 'lighter',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '190,220,255';
        const rate = clamp(p.rate ?? 1, 0.2, 3);
        const size = clamp(p.size ?? 1, 0.4, 2.5);
        const sprite = radialSprite(color, 32, 0.3);
        let sparks = [];
        let bolts = [];
        let acc = 0;
        let nextBolt = rnd(0.4, 1.4);
        const maxSparks = env.lite ? 140 : 300;

        function spawnSpark() {
            if (sparks.length >= maxSparks) sparks.shift();
            /* половина искр летит вдоль краёв, половина — прямо по кадру */
            const edge = Math.random() < 0.5;
            let x = rnd(0, w);
            let y = rnd(0, h);
            let ang = rnd(0, Math.PI * 2);
            if (edge) {
                const side = (Math.random() * 4) | 0;
                if (side === 0) (x = rnd(0, w)), (y = rnd(0, h * 0.12));
                else if (side === 1) (x = rnd(0, w)), (y = h - rnd(0, h * 0.12));
                else if (side === 2) (x = rnd(0, w * 0.1)), (y = rnd(0, h));
                else (x = w - rnd(0, w * 0.1)), (y = rnd(0, h));
                ang = Math.atan2(h * 0.5 - y, w * 0.5 - x) + rnd(-1.1, 1.1);
            }
            const v = rnd(230, 660);
            sparks.push({
                x,
                y,
                vx: Math.cos(ang) * v,
                vy: Math.sin(ang) * v,
                r: rnd(1.5, 3.4) * size,
                life: rnd(0.22, 0.65),
                age: 0,
                o: rnd(0.6, 1),
            });
        }

        function spawnBolt() {
            /* короткая ломаная у края: сверху или сбоку */
            const fromTop = Math.random() < 0.55;
            const pts = [];
            if (fromTop) {
                let x = rnd(0.08, 0.92) * w;
                let y = rnd(0, h * 0.06);
                const len = rnd(0.08, 0.2) * h;
                const steps = 3 + ((Math.random() * 3) | 0);
                for (let i = 0; i <= steps; i++) {
                    pts.push([x, y]);
                    x += rnd(-0.045, 0.045) * w + rnd(-18, 18);
                    y += len / steps;
                }
            } else {
                const left = Math.random() < 0.5;
                let x = left ? rnd(0, w * 0.06) : w - rnd(0, w * 0.06);
                let y = rnd(0.15, 0.8) * h;
                const len = rnd(0.05, 0.14) * w;
                const steps = 3 + ((Math.random() * 3) | 0);
                for (let i = 0; i <= steps; i++) {
                    pts.push([x, y]);
                    x += (left ? 1 : -1) * (len / steps);
                    y += rnd(-0.03, 0.03) * h;
                }
            }
            bolts.push({
                pts,
                life: rnd(0.16, 0.3),
                age: 0,
                ph: rnd(0, Math.PI * 2),
            });
        }

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
            },
            draw(ctx, t, dt) {
                const lite = env.lite ? 0.5 : 1;
                acc += dt * rate * 42 * lite * env.density;
                while (acc >= 1) {
                    acc -= 1;
                    spawnSpark();
                }

                nextBolt -= dt * rate * lite;
                if (nextBolt <= 0) {
                    nextBolt = rnd(0.55, 1.7) / Math.max(0.35, Math.sqrt(rate));
                    if (bolts.length < 3) spawnBolt();
                }

                ctx.lineCap = 'round';
                for (let i = sparks.length - 1; i >= 0; i--) {
                    const s = sparks[i];
                    s.age += dt;
                    if (s.age >= s.life) {
                        sparks.splice(i, 1);
                        continue;
                    }
                    s.x += s.vx * dt;
                    s.y += s.vy * dt;
                    const k = 1 - s.age / s.life;
                    const a = clamp(k * s.o, 0, 1);

                    ctx.strokeStyle = `rgba(${color},${a})`;
                    ctx.lineWidth = Math.max(1, s.r * 0.85);
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(s.x - s.vx * 0.06, s.y - s.vy * 0.06);
                    ctx.stroke();

                    const d = s.r * 11;
                    ctx.globalAlpha = a * 0.7;
                    ctx.drawImage(sprite, s.x - d / 2, s.y - d / 2, d, d);
                }
                ctx.globalAlpha = 1;

                for (let i = bolts.length - 1; i >= 0; i--) {
                    const b = bolts[i];
                    b.age += dt;
                    if (b.age >= b.life) {
                        bolts.splice(i, 1);
                        continue;
                    }
                    const k = 1 - b.age / b.life;
                    const flicker = 0.55 + 0.45 * Math.sin(t * 70 + b.ph);
                    const a = clamp(k * flicker, 0, 1);

                    ctx.strokeStyle = `rgba(${color},${a * 0.45})`;
                    ctx.lineWidth = 7 * size;
                    ctx.beginPath();
                    b.pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                    ctx.stroke();

                    ctx.strokeStyle = `rgba(${color},${a})`;
                    ctx.lineWidth = Math.max(1.4, 2.2 * size);
                    ctx.beginPath();
                    b.pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                    ctx.stroke();
                }
                ctx.lineCap = 'butt';
            },
        };
    },
});
