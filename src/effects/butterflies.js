/* Бабочки из гифок: кадры насекомых взяты из img/butterfly-a и img/butterfly-b
 * (порезаны из gif, с прозрачным фоном). Каждая бабочка крутит кадры своего
 * варианта со своей скоростью и фазой, поэтому крылья хлопают вразнобой. */
import { registerEffect, rnd, clamp } from '../engine.js';

/* Два варианта: «анфас» (крылья раскрыты на зрителя) и «в профиль» (летит боком). */
const VARIANTS_LIST = [
    { dir: 'butterfly-a', frames: 10, fps: 13 },
    { dir: 'butterfly-b', frames: 31, fps: 20 },
];

function loadVariant(v) {
    /* frames — массив картинок, count — сколько их должно быть.
       (Раньше массив перезаписывал счётчик, и номер кадра выходил NaN.) */
    const out = { imgs: [], count: v.frames, fps: v.fps, ready: false, w: 1, h: 1 };
    let left = v.frames;
    for (let i = 0; i < v.frames; i++) {
        const img = new Image();
        img.decoding = 'async';
        img.src = new URL(`../../img/${v.dir}/f${String(i).padStart(2, '0')}.png`, import.meta.url).href;
        img.onload = () => {
            if (img.naturalWidth) {
                out.w = img.naturalWidth;
                out.h = img.naturalHeight;
            }
            if (--left === 0) out.ready = true;
        };
        img.onerror = () => {
            if (--left === 0) out.ready = out.imgs.length > 0;
        };
        out.imgs.push(img);
    }
    return out;
}

/* Кадры грузятся один раз на всю страницу: браузер декодирует их повторно
 * из кэша, но объекты Image и загрузка не множатся с каждой сценой. */
let VARIANTS = null;
function getVariants() {
    if (!VARIANTS) VARIANTS = VARIANTS_LIST.map(loadVariant);
    return VARIANTS;
}

registerEffect({
    id: 'butterflies',
    name: 'Бабочки',
    icon: '🦋',
    group: 'air',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const variants = getVariants();
        const want = p.count ?? 8;
        const sizeK = clamp(p.size ?? 1, 0.4, 2);
        const speedK = clamp(p.speed ?? 1, 0.4, 2);
        let list = [];

        function make(init) {
            const depth = rnd(0.6, 1.25);
            const v = variants[(Math.random() * variants.length) | 0];
            return {
                x: init ? rnd(0, w) : rnd(-0.1, 1.1) * w,
                y: init ? rnd(h * 0.18, h * 0.88) : rnd(h * 0.2, h * 0.85),
                a: rnd(0, Math.PI * 2),
                v: rnd(26, 54) * speedK * (0.7 + depth * 0.45),
                size: rnd(32, 58) * sizeK * depth,
                variant: v,
                /* фаза анимации и «личная» скорость хлопанья */
                clock: rnd(0, 8),
                fpsK: rnd(0.75, 1.25),
                ph: rnd(0, Math.PI * 2),
                turn: rnd(0.5, 1.3),
                o: rnd(0.72, 1),
                depth,
            };
        }

        function seed() {
            const n = Math.round(want * (env.lite ? 0.5 : 1) * env.density);
            list = Array.from({ length: Math.max(2, n) }, () => make(true));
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
                for (const b of list) {
                    const v = b.variant;
                    if (!v.ready) continue;

                    /* полёт: плавное виляние и лёгкое покачивание по высоте */
                    b.a += Math.sin(t * b.turn + b.ph) * 0.75 * dt;
                    const sp = b.v * (1 + kick * 1.2);
                    b.x += Math.cos(b.a) * sp * dt;
                    b.y += (Math.sin(b.a) * 0.55 + Math.sin(t * 1.8 + b.ph) * 0.22) * sp * dt;

                    if (b.x < -80) b.x = w + 80;
                    if (b.x > w + 80) b.x = -80;
                    if (b.y < h * 0.08) {
                        b.y = h * 0.08 + 2;
                        b.a += Math.PI * 0.35;
                    }
                    if (b.y > h * 0.94) {
                        b.y = h * 0.94 - 2;
                        b.a -= Math.PI * 0.35;
                    }

                    /* кадр анимации: у каждой бабочки свой ход времени */
                    b.clock += dt * b.fpsK;
                    const idx = Math.floor(b.clock * v.fps) % v.count;
                    const img = v.imgs[idx] || v.imgs[0];
                    if (!img || !img.naturalWidth) continue;

                    const aspect = v.h / v.w;
                    const dw = b.size;
                    const dh = b.size * aspect;
                    /* профиль летит «вперёд»: разворачиваем по горизонтали по курсу */
                    const face = v === variants[0] ? 1 : (Math.cos(b.a) < 0 ? -1 : 1);

                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(Math.sin(t * b.turn * 1.3 + b.ph) * 0.22);
                    ctx.scale(face, 1);
                    ctx.globalAlpha = clamp(b.o, 0.1, 1);
                    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
                    ctx.restore();
                }
                ctx.globalAlpha = 1;
            },
        };
    },
});
