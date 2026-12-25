/* Голубые огоньки ёкаев (ониби / хито-дама) — на авторском GIF.
 * Кадры GIF декодируются через ImageDecoder и заранее очищаются от тёмного
 * фона (levels) + получают мягкую эллиптическую маску по краям. Поэтому
 * чёрного прямоугольника не видно, обрезанный верх растворяется, а сам
 * огонёк действительно анимируется, плавно появляется и исчезает в случайном
 * месте экрана (не летая по нему). */
import { registerEffect, rnd, clamp } from '../engine.js';

const ONIBI_URL = new URL('../../overlays/onibi.gif', import.meta.url).href;
const GW = 640;
const GH = 360;

registerEffect({
    id: 'onibi',
    name: 'Огоньки ёкаев',
    icon: '💠',
    group: 'magic',
    blend: 'screen',
    motion: true,
    create(env) {
        let w = env.w;
        let h = env.h;
        const p = env.params || {};
        const sizeK = clamp(p.size ?? 1, 0.4, 2.2);
        const every = clamp(p.every ?? 1.2, 0.4, 8);
        const lifeSec = clamp(p.life ?? 4.6, 1.5, 12);
        const speedK = clamp(p.speed ?? 1.35, 0.4, 3);
        const count = Math.round(clamp(p.count ?? 3, 1, 8));
        const opacity = clamp(p.opacity ?? 0.8, 0.1, 1);

        let frames = [];
        let total = 0;
        let loaded = false;
        let destroyed = false;

        /* Превращает кадр (VideoFrame / Image) в готовый спрайт:
           отсекает тёмно-синий фон GIF и растворяет края. */
        function processFrame(source) {
            const c = document.createElement('canvas');
            c.width = GW;
            c.height = GH;
            const g = c.getContext('2d', { willReadFrequently: true });
            g.drawImage(source, 0, 0, GW, GH);

            try {
                const imageData = g.getImageData(0, 0, GW, GH);
                const d = imageData.data;
                for (let i = 0; i < d.length; i += 4) {
                    const r = d[i];
                    const gr = d[i + 1];
                    const b = d[i + 2];
                    const lum = Math.max(r, gr, b);
                    let a = (lum - 34) / 56;
                    if (a <= 0) {
                        d[i + 3] = 0;
                        continue;
                    }
                    if (a > 1) a = 1;
                    d[i + 3] = Math.round(d[i + 3] * a);
                    if (a < 1) {
                        const boost = 1 + (1 - a) * 0.25;
                        d[i] = Math.min(255, r * boost);
                        d[i + 1] = Math.min(255, gr * boost);
                        d[i + 2] = Math.min(255, b * boost);
                    }
                }
                g.putImageData(imageData, 0, 0);
            } catch {
                /* если пиксели недоступны — останется screen + маска */
            }

            /* Эллиптическая маска: центр плотный, все края (в т.ч. верхняя
               кромка) плавно сходят в ноль — обрезки не видно. */
            g.globalCompositeOperation = 'destination-in';
            g.save();
            g.translate(GW / 2, 192);
            g.scale(1, 0.86);
            const grd = g.createRadialGradient(0, 0, 70, 0, 0, 310);
            grd.addColorStop(0, 'rgba(0,0,0,1)');
            grd.addColorStop(0.58, 'rgba(0,0,0,1)');
            grd.addColorStop(0.82, 'rgba(0,0,0,.5)');
            grd.addColorStop(0.94, 'rgba(0,0,0,.12)');
            grd.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = grd;
            g.fillRect(-GW, -GH * 2, GW * 2, GH * 4);
            g.restore();
            g.globalCompositeOperation = 'source-over';
            return c;
        }

        async function loadFrames() {
            if (typeof ImageDecoder !== 'undefined') {
                try {
                    const buf = await (await fetch(ONIBI_URL)).arrayBuffer();
                    if (destroyed) return;
                    const decoder = new ImageDecoder({ data: buf, type: 'image/gif' });
                    await decoder.tracks.ready;
                    await decoder.completed;
                    const track = decoder.tracks.selectedTrack;
                    const count = track?.frameCount ?? 0;
                    if (!count) throw new Error('empty gif');
                    const list = [];
                    for (let i = 0; i < count; i++) {
                        if (destroyed) break;
                        const { image } = await decoder.decode({ frameIndex: i });
                        const dur = Math.max(0.02, (image.duration ?? 100000) / 1e6);
                        list.push({ c: processFrame(image), dur });
                        image.close?.();
                        await new Promise((r) => setTimeout(r, 0));
                    }
                    try { decoder.close?.(); } catch { /* пусто */ }
                    if (destroyed) return;
                    frames = list;
                    total = list.reduce((s, f) => s + f.dur, 0);
                    loaded = frames.length > 0;
                    return;
                } catch {
                    /* ниже — запасной вариант с первым кадром */
                }
            }
            if (destroyed) return;
            const img = new Image();
            img.addEventListener('load', () => {
                if (destroyed) return;
                frames = [{ c: processFrame(img), dur: 0.1 }];
                total = 0.1;
                loaded = true;
            });
            img.src = ONIBI_URL;
        }
        loadFrames();

        let particles = [];
        let next = rnd(0.25, 0.6);

        function spawn() {
            /* ещё чуть меньше: 0.17 → 0.14 от меньшей стороны; разный размер у разных огоньков */
            const baseH = Math.min(w, h) * 0.14 * sizeK * rnd(0.72, 1.18);
            const baseW = baseH * (GW / GH);
            let x = 0;
            let y = 0;
            for (let attempt = 0; attempt < 6; attempt++) {
                x = rnd(baseW * 0.34, Math.max(baseW * 0.35, w - baseW * 0.34));
                y = rnd(baseH * 0.6, Math.max(baseH * 0.61, h - baseH * 0.6));
                let ok = true;
                for (const q of particles) {
                    if (Math.abs(q.x - x) < (q.w + baseW) * 0.32 && Math.abs(q.y - y) < (q.h + baseH) * 0.32) {
                        ok = false;
                        break;
                    }
                }
                if (ok) break;
            }
            particles.push({
                x,
                y,
                w: baseW,
                h: baseH,
                age: 0,
                life: lifeSec * rnd(0.85, 1.2),
                /* у каждого огонька своя скорость анимации — они не синхронны */
                speed: speedK * rnd(0.82, 1.2),
                ph: rnd(0, Math.PI * 2),
                flip: Math.random() < 0.5 ? -1 : 1,
            });
        }

        function frameAt(timeSec) {
            const t = timeSec % total;
            let acc = 0;
            for (const f of frames) {
                acc += f.dur;
                if (t < acc) return f.c;
            }
            return frames[frames.length - 1].c;
        }

        return {
            resize(nw, nh) {
                w = nw;
                h = nh;
                particles = [];
                next = rnd(0.25, 0.6);
            },
            draw(ctx, t, dt) {
                next -= dt;
                if (particles.length < count && next <= 0) {
                    spawn();
                    next = rnd(every * 0.6, every * 1.3);
                }
                if (!particles.length || !loaded) return;

                const prevOp = ctx.globalCompositeOperation;
                const prevAlpha = ctx.globalAlpha;
                for (const f of particles) {
                    f.age += dt;
                    const k = clamp(f.age / f.life, 0, 1);
                    /* плавное появление (24%) — мерцание на месте — плавное исчезновение (24%) */
                    let a;
                    if (k < 0.24) {
                        const u = k / 0.24;
                        a = u * u * (3 - 2 * u);
                    } else if (k > 0.76) {
                        const u = (1 - k) / 0.24;
                        a = u * u * (3 - 2 * u);
                    } else {
                        a = 1;
                    }
                    const breathe = 0.94 + 0.06 * Math.sin(t * 0.9 + f.ph);
                    const grow = 0.94 + 0.06 * Math.pow(k, 0.6);
                    const ww = f.w * grow;
                    const hh = f.h * grow;
                    ctx.globalCompositeOperation = 'screen';
                    ctx.globalAlpha = clamp(a * breathe * opacity, 0, 1);
                    ctx.save();
                    ctx.translate(f.x, f.y);
                    ctx.scale(f.flip, 1);
                    ctx.drawImage(frameAt(f.age * f.speed), -ww / 2, -hh / 2, ww, hh);
                    ctx.restore();
                }
                ctx.globalAlpha = prevAlpha;
                ctx.globalCompositeOperation = prevOp;

                particles = particles.filter((f) => f.age < f.life);
            },
            destroy() {
                destroyed = true;
                frames = [];
            },
        };
    },
});
