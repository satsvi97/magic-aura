/* Холодный монохром: весь интерфейс, чат и картинки под оверлеем становятся
 * чёрно-белыми с синеватым подтоном. Это не частицы, а полноэкранный
 * backdrop-filter: элемент лежит под рамкой-оверлеем (#atmos-overlay),
 * а его z-index следует за слоем эффектов — на «поверх чата» красит всё,
 * на «только фон» остаётся за чатом. */
import { registerEffect, clamp } from '../engine.js';

registerEffect({
    id: 'coldgrade',
    name: 'Холодный монохром',
    icon: '🥶',
    group: 'ambient',
    motion: false,
    create(env) {
        const p = env.params || {};
        const strength = clamp(p.strength ?? 1, 0.15, 1);
        const cool = clamp(p.cool ?? 1, 0, 1);
        let el = document.getElementById('atmos-coldgrade');
        if (!el) {
            el = document.createElement('div');
            el.id = 'atmos-coldgrade';
            el.setAttribute('aria-hidden', 'true');
            document.body.appendChild(el);
        }
        el.style.zIndex = document.getElementById('atmos-fx')?.classList.contains('above') ? '2399' : '26';
        el.style.setProperty('--cg-bright', String(1 - 0.28 * strength));
        el.style.setProperty('--cg-contrast', String(1 + 0.16 * strength));
        el.style.setProperty('--cg-sepia', String(0.3 * strength * cool));
        el.style.setProperty('--cg-sat', String(1 + 0.15 * strength * cool));
        el.style.setProperty('--cg-bg', `rgba(30,52,88,${(0.22 * strength * cool).toFixed(3)})`);
        el.classList.add('on');

        let disposed = false;
        return {
            draw() {},
            destroy() {
                if (disposed) return;
                disposed = true;
                const node = document.getElementById('atmos-coldgrade');
                if (!node) return;
                node.classList.remove('on');
                /* если это был единственный такой эффект — убрать узел после затухания */
                setTimeout(() => {
                    const n = document.getElementById('atmos-coldgrade');
                    if (n && !n.classList.contains('on')) n.remove();
                }, 700);
            },
        };
    },
});
