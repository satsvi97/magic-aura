/* Развёртка для киберпанка: тонкие скан-линии, редкая яркая полоса, которая
 * медленно ползёт вниз, и короткие «глюки» со сдвигом строк.
 * Сетка линий собирается один раз в offscreen-канву — в кадре одна картинка. */
import { registerEffect, rnd, clamp } from '../engine.js';

registerEffect({
    id: 'scanlines',
    name: 'Развёртка',
    icon: '📺',
    group: 'ambient',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const color = p.color || '120,236,255';
        const gap = clamp(p.gap ?? 3, 2, 8);
        const alpha = clamp(p.alpha ?? 0.16, 0.02, 0.5);
        const band = clamp(p.band ?? 1, 0, 2);
        let pattern = null;
        let glitches = [];
        let nextGlitch = rnd(1.5, 4);

        function build() {
            pattern = document.createElement('canvas');
            pattern.width = Math.max(1, Math.round(w));
            pattern.height = Math.max(1, Math.round(h));
            const g = pattern.getContext('2d');
            g.fillStyle = `rgba(0,0,0,${alpha})`;
            for (let y = 0; y < pattern.height; y += gap) g.fillRect(0, y, pattern.width, 1);
            /* лёгкая вертикальная сетка пикселей — только на больших экранах */
            if (w > 900 && !env.lite) {
                g.fillStyle = `rgba(${color},0.03)`;
                for (let x = 0; x < pattern.width; x += 3) g.fillRect(x, 0, 1, pattern.height);
            }
        }
        build();

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                build();
            },
            draw(ctx, t, dt) {
                if (pattern) {
                    ctx.globalAlpha = 1;
                    ctx.drawImage(pattern, 0, 0, w, h);
                }

                /* ползущая яркая полоса */
                if (band > 0) {
                    const y = ((t * 0.11) % 1.3 - 0.15) * h;
                    const bh = Math.max(24, h * 0.055);
                    const grd = ctx.createLinearGradient(0, y - bh, 0, y + bh);
                    grd.addColorStop(0, `rgba(${color},0)`);
                    grd.addColorStop(0.5, `rgba(${color},${0.07 * band})`);
                    grd.addColorStop(1, `rgba(${color},0)`);
                    ctx.fillStyle = grd;
                    ctx.fillRect(0, y - bh, w, bh * 2);
                }

                /* редкие глюки: светлая строка со сдвигом */
                nextGlitch -= dt;
                if (nextGlitch <= 0) {
                    nextGlitch = rnd(1.2, 4.5);
                    if (glitches.length < 3) {
                        glitches.push({
                            y: rnd(0.05, 0.95) * h,
                            hh: rnd(2, 9),
                            dx: rnd(-16, 16),
                            life: rnd(0.08, 0.22),
                            age: 0,
                        });
                    }
                }
                for (let i = glitches.length - 1; i >= 0; i--) {
                    const gl = glitches[i];
                    gl.age += dt;
                    if (gl.age >= gl.life) {
                        glitches.splice(i, 1);
                        continue;
                    }
                    const k = 1 - gl.age / gl.life;
                    ctx.fillStyle = `rgba(${color},${0.16 * k})`;
                    ctx.fillRect(gl.dx, gl.y, w, gl.hh);
                    ctx.fillStyle = `rgba(255,80,180,${0.1 * k})`;
                    ctx.fillRect(-gl.dx * 1.5, gl.y + gl.hh, w, 1.5);
                }
            },
        };
    },
});
