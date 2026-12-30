/*
 * Atmos — движок атмосферы.
 *
 * Устройство намеренно простое:
 *   - один <canvas> на всю сцену (частицы), один requestAnimationFrame;
 *   - всё, что браузер умеет сам (градиенты неба, виньетка, зерно, заливка),
 *     живёт в DOM и не тратит кадры;
 *   - эффект — это фабрика create(env) -> { draw(ctx, t, dt), resize(w,h), destroy() }.
 *
 * Эффекты не чистят canvas и не трогают composite: этим управляет движок,
 * чтобы кадр собирался предсказуемо и без лишних пересчётов.
 */

import { phaseForHour } from './daylight.js';

const DPR_CAP = 1.5;
/* Потолок пиксельного буфера: 4K-монитор не должен получать канву на 8 Мпикс. */
const MAX_PIXELS = 3200000;
/* Доля высоты экрана для переднего плана (вода поверх чата). */
const FRONT_SHARE = 0.42;

/**
 * Профили качества. «auto» сам спускается вниз, если кадры дорогие, и поднимается
 * обратно, когда устройство справляется. Статичный профиль рисует один кадр и
 * останавливает цикл — это режим «просто фон», почти бесплатный.
 */
export const PROFILES = {
    high: { fps: 60, dprCap: 1.5, pixels: 3200000, density: 1 },
    medium: { fps: 45, dprCap: 1.25, pixels: 2200000, density: 0.8 },
    low: { fps: 30, dprCap: 1.0, pixels: 1600000, density: 0.55 },
    static: { fps: 0, dprCap: 1.0, pixels: 1600000, density: 0.35 },
};
const QUALITY_ORDER = ['high', 'medium', 'low'];


export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** rgba(...) с умноженной прозрачностью: нужно для тонировки сцены. */
export function withAlpha(color, k) {
    if (!color || color === 'transparent') return 'transparent';
    const m = /^rgba?\(([^)]+)\)$/i.exec(String(color).trim());
    if (!m) return color;
    const parts = m[1].split(',').map((s) => s.trim());
    const a = parts.length > 3 ? Number(parts[3]) : 1;
    return `rgba(${parts[0]},${parts[1]},${parts[2]},${clamp(a * k, 0, 1)})`;
}
export const rnd = (a, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];

/**
 * Порывы ветра — общая «погода» для всех падающих эффектов.
 * Возвращает 0…1.8: долгие спокойные промежутки и редкие резкие порывы.
 * @param {number} t время в секундах
 * @param {number} seed сдвиг фазы, чтобы листья и снег не дули синхронно
 */
export function gust(t, seed = 0) {
    const s = Math.sin(t * 0.21 + seed) * 0.55 + Math.sin(t * 0.07 + seed * 2.1) * 0.45;
    const k = Math.max(0, s);
    return Math.pow(k, 2.2) * 1.8;
}

const EFFECTS = new Map();
const SKIES = new Map();

/**
 * Цвет «суток» по часу: ночь — холодная синь, рассвет — медь, день — почти
 * прозрачный, закат — ржавый, вечер — фиолет. Четвёртое число — прозрачность.
 */
export function tintForHour(hour) {
    const stops = [
        [0, [24, 22, 62, 0.5]],
        [4, [38, 32, 74, 0.44]],
        [6, [122, 74, 72, 0.3]],
        [8, [92, 96, 124, 0.16]],
        [12, [104, 108, 138, 0.12]],
        [16, [110, 110, 144, 0.14]],
        [18, [152, 88, 82, 0.26]],
        [20, [104, 54, 92, 0.34]],
        [22, [38, 32, 74, 0.46]],
        [24, [24, 22, 62, 0.5]],
    ];
    const h = ((hour % 24) + 24) % 24;
    let a = stops[0];
    let b = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
        if (h >= stops[i][0] && h <= stops[i + 1][0]) {
            a = stops[i];
            b = stops[i + 1];
            break;
        }
    }
    const k = b[0] === a[0] ? 0 : (h - a[0]) / (b[0] - a[0]);
    const mix = (i) => Math.round(a[1][i] + (b[1][i] - a[1][i]) * k);
    return [mix(0), mix(1), mix(2), a[1][3] + (b[1][3] - a[1][3]) * k];
}

export function registerEffect(def) {
    if (!def || !def.id) throw new Error('Atmos: эффект без id');
    EFFECTS.set(def.id, def);
    return def;
}

export function registerSky(id, css) {
    SKIES.set(id, css);
    return css;
}

export function getEffect(id) {
    return EFFECTS.get(id) || null;
}

export function listEffects() {
    return [...EFFECTS.values()];
}

export function skyCss(id) {
    return SKIES.get(id) || '';
}

export function prefersReducedMotion() {
    try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
        return false;
    }
}

export class Engine {
    constructor() {
        /** @type {HTMLElement|null} */
        this.root = null;
        /** @type {HTMLElement|null} */
        this.fx = null;
        /** Два слоя частиц: пока новый проявляется, старый гаснет. */
        this.panes = [];
        this.active = 0;
        /** @type {CanvasRenderingContext2D|null} */
        this.ctx = null;
        /** @type {object|null} */
        this.scene = null;
        this._skyKey = '';
        this._skyLayers = [];
        /** @type {HTMLElement|null} слой оверлеев поверх чата (рамка и т.п.) */
        this.overlayEl = null;
        /* Нижняя половина оверлея в режиме «разделить»: та же картинка,
           но под интерфейсом, чтобы рамка не перекрывала плашку ввода. */
        this.overlayUnderEl = null;
        this.overlayFx = null;
        this._overlayKey = '';
        this._overlayLayers = [];
        this._overlayLayersUnder = [];
        /* Линия раздела верх/низ в процентах высоты экрана (режим split). */
        this.overlaySplit = 86;
        this._swapTimer = 0;

        this.w = 0;
        this.h = 0;
        this.dpr = 1;
        this.raf = 0;
        this.last = 0;
        this.t0 = 0;
        this.paused = true;
        this._lastDraw = 0;

        this.look = { density: 1, opacity: 0.9, speed: 1, size: 1, shade: 0.28, sky: 0.45, overlay: 1 };
        this.lite = false;
        /* Профиль качества: auto подбирается по реальной стоимости кадра. */
        this.quality = 'auto';
        this.autoLevel = 1;
        this.staticMode = false;
        this._costSum = 0;
        this._costN = 0;
        this._levelAt = 0;
        this.layer = 'behind';
        /* Оверлей отдельно от эффектов: 'above' — поверх всего (по умолчанию),
           'behind' — под чатом (например, чтобы рамка не перекрывала строку ввода). */
        this.overlayLayer = 'above';
        this.reduced = prefersReducedMotion();

        /* Параллакс и интерактив — отдельные выключатели: расширение публичное,
           и слабые телефоны не должны платить за красоту, которую не просили. */
        this.parallax = true;
        this.coarse = false;
        try {
            this.coarse = window.matchMedia('(pointer: coarse)').matches;
        } catch {
            this.coarse = false;
        }
        this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
        this._pointerLast = 0;

        /* Сутки: час 0–24 из Scene Panel (или из времени суток), затемняем небо. */
        this.dayCycle = true;
        this.hour = null;
        /* Ручная фаза освещает сцену, даже если «сутки по часам» выключены. */
        this.dayForce = false;
        this.phase = null;
        this.kickAmt = 0;

        this._frame = this._frame.bind(this);
        this._onResize = this._onResize.bind(this);
        this._onVisibility = this._onVisibility.bind(this);
        this._resizeTimer = 0;
        this._ro = null;
    }

    /* ---------- DOM ---------- */

    mount() {
        if (this.root && document.body.contains(this.root)) return this.root;

        for (const id of ['atmos-root', 'atmos-fx']) document.getElementById(id)?.remove();

        /* фон: небо, цвет, затемнение, виньетка, зерно */
        const root = document.createElement('div');
        root.id = 'atmos-root';
        root.setAttribute('aria-hidden', 'true');
        root.className = 'atmos-root off';
        root.innerHTML = `
            <div class="atmos-sky"></div>
            <div class="atmos-day">
                <div class="atmos-day-glow" data-day="dawn"></div>
                <div class="atmos-day-glow" data-day="day"></div>
                <div class="atmos-day-glow" data-day="sunset"></div>
                <div class="atmos-day-glow" data-day="dusk"></div>
                <div class="atmos-day-glow" data-day="night"></div>
            </div>
            <div class="atmos-paper"></div>
            <div class="atmos-flash"></div>
        `;

        /* частицы — отдельным слоем, чтобы их можно было поднять над чатом,
           не таща за собой небо и затемнение */
        const fx = document.createElement('div');
        fx.id = 'atmos-fx';
        fx.setAttribute('aria-hidden', 'true');
        fx.className = 'atmos-fx off';
        fx.innerHTML = `
            <div class="atmos-pane"><canvas class="atmos-canvas"></canvas></div>
            <div class="atmos-pane"><canvas class="atmos-canvas"></canvas></div>
            <div class="atmos-debug"></div>
        `;

        /* Передний план: живёт отдельно от #atmos-fx, потому что z-index ребёнка
           не может вылезти из stacking context родителя. CSS держит его над
           чатом, а высота — только нижняя полоса: полный экран там не нужен,
           и на телефоне это экономит и память, и композитинг. */
        const front = document.createElement('div');
        front.id = 'atmos-front';
        front.setAttribute('aria-hidden', 'true');
        front.className = 'off';
        front.innerHTML = '<canvas class="atmos-canvas"></canvas>';

        document.body.appendChild(root);
        document.body.appendChild(fx);
        document.body.appendChild(front);

        /* Оверлей поверх чата: декоративная рамка сцены, не ловит клики.
           Отдельный fixed-контейнер, потому что дочерний слой не может
           подняться выше stacking context #atmos-root. */
        const overlayEl = document.createElement('div');
        overlayEl.id = 'atmos-overlay';
        overlayEl.setAttribute('aria-hidden', 'true');
        overlayEl.className = 'off';
        document.body.appendChild(overlayEl);

        /* Парная половина для режима «разделить»: тот же набор слоёв, но
           z-index под интерфейсом (CSS: #atmos-overlay-under). Обычно скрыта. */
        const overlayUnder = document.createElement('div');
        overlayUnder.id = 'atmos-overlay-under';
        overlayUnder.setAttribute('aria-hidden', 'true');
        overlayUnder.className = 'off';
        document.body.appendChild(overlayUnder);

        this.root = root;
        this.fx = fx;
        this.overlayEl = overlayEl;
        this.overlayUnderEl = overlayUnder;
        /* Канва «под оверлеем»: эффекты, которым место над чатом, но под
           картинкой рамки (например, ветки инея). Идёт до слоёв рамки в DOM,
           поэтому картинка инея рисуется поверх веток. */
        const overlayCanvas = document.createElement('canvas');
        overlayCanvas.className = 'atmos-overlay-canvas';
        overlayCanvas.setAttribute('aria-hidden', 'true');
        overlayEl.appendChild(overlayCanvas);
        this.overlayFx = { canvas: overlayCanvas, ctx: overlayCanvas.getContext('2d', { alpha: true }), inst: [] };
        this.front = { el: front, canvas: front.querySelector('canvas'), ctx: null, top: 0, h: 0 };
        this.front.ctx = this.front.canvas.getContext('2d', { alpha: true });
        this.setLayer(this.layer);
        this.setOverlayLayer(this.overlayLayer);

        /* Два независимых слоя частиц. Переключение сцены строит новую сцену
           во втором, а CSS плавно гасит старый и проявляет новый. */
        this.panes = [...fx.querySelectorAll('.atmos-pane')].map((wrap) => {
            const canvas = wrap.querySelector('.atmos-canvas');
            return { wrap, canvas, ctx: canvas.getContext('2d', { alpha: true }), inst: [] };
        });
        this.active = 0;
        this.panes[0]?.wrap.classList.add('on');
        this.ctx = this.panes[0]?.ctx || null;

        this.nodes = {
            sky: root.querySelector('.atmos-sky'),
            day: root.querySelector('.atmos-day'),
            dayGlows: [...root.querySelectorAll('.atmos-day-glow')],
            paper: root.querySelector('.atmos-paper'),
            flash: root.querySelector('.atmos-flash'),
            debug: fx.querySelector('.atmos-debug'),
        };

        window.addEventListener('resize', this._onResize, { passive: true });
        window.visualViewport?.addEventListener('resize', this._onResize, { passive: true });
        document.addEventListener('visibilitychange', this._onVisibility);

        /* Один слушатель на весь параллакс: только запоминаем позицию курсора,
           пересчёт — в кадре, без лишних чтений раскладки. Дросселим до одного
           обновления на кадр (~60 Гц), иначе pointermove гоняет лишние вычисления
           между кадрами. */
        this._onPointer = (e) => {
            const now = performance.now();
            if (now - this._pointerLast < 16) return;
            this._pointerLast = now;
            const p = this.pointer;
            if (!this.parallax || this.lite || this.coarse) {
                p.tx = 0;
                p.ty = 0;
                return;
            }
            const vw = this.w || window.innerWidth || 1;
            const vh = this.h || window.innerHeight || 1;
            p.tx = clamp(((e.clientX || 0) / vw) * 2 - 1, -1, 1);
            p.ty = clamp(((e.clientY || 0) / vh) * 2 - 1, -1, 1);
        };
        window.addEventListener('pointermove', this._onPointer, { passive: true });

        /* ST меняет раскладку без события resize (панели, формат окна, зум) —
           поэтому слушаем и сам документ, иначе canvas остаётся старого размера
           и по краям появляется полоса без частиц. */
        if (typeof ResizeObserver !== 'undefined') {
            this._ro = new ResizeObserver(() => this._onResize());
            this._ro.observe(document.documentElement);
        }

        this.resize();

        /* Наблюдатель за геометрией: реагирует, даже если анимация на паузе
           (скрытая вкладка, выключенная сцена) — ST любит двигать панели. */
        clearInterval(this._watch);
        this._watch = setInterval(() => this._selfCheck(), 1200);

        /* Плюс мгновенная реакция на действия в интерфейсе: после любого тапа
           ST может переехать (панели, drawer), поэтому сверяемся через полсекунды. */
        this._onUiAction = () => {
            clearTimeout(this._uiTimer);
            this._uiTimer = setTimeout(() => this._selfCheck(), 450);
        };
        document.addEventListener('pointerup', this._onUiAction, true);

        return root;
    }

    destroy() {
        this.stop();
        clearInterval(this._watch);
        this._watch = 0;
        clearTimeout(this._swapTimer);
        this._swapTimer = 0;
        if (this._onUiAction) document.removeEventListener('pointerup', this._onUiAction, true);
        this._onUiAction = null;
        clearTimeout(this._uiTimer);
        window.removeEventListener('resize', this._onResize);
        window.removeEventListener('pointermove', this._onPointer);
        window.visualViewport?.removeEventListener('resize', this._onResize);
        document.removeEventListener('visibilitychange', this._onVisibility);
        if (this._ro) {
            this._ro.disconnect();
            this._ro = null;
        }
        if (this.root) this.root.remove();
        if (this.fx) this.fx.remove();
        if (this.front) this.front.el.remove();
        if (this.overlayEl) this.overlayEl.remove();
        if (this.overlayUnderEl) this.overlayUnderEl.remove();
        document.body.classList.remove('atmos-split');
        this.root = null;
        this.fx = null;
        this.front = null;
        this.overlayEl = null;
        this.overlayUnderEl = null;
        this.overlayFx = null;
        this.panes = [];
        this.active = 0;
        this.ctx = null;
        this._skyKey = '';
        this._skyLayers = [];
        this._overlayKey = '';
        this._overlayLayers = [];
    }

    /* ---------- размеры ---------- */

    /**
     * Слой висит на fixed, но у ST на узких окнах html получает transform и нулевую
     * высоту — тогда inset:0 даёт 0px и весь слой схлопывается в линию сверху.
     * Поэтому размер задаём в пикселях руками: 100vw/100vh тут не спасают.
     */
    resize() {
        if (!this.root) return;
        /* Мобильные вебвью врут: после открытия клавиатуры visualViewport и
           innerHeight остаются заниженными, и слой обрывался над полем ввода.
           Поэтому берём максимум из всех источников и, главное, перепроверяем
           реальную высоту самого слоя (её может поднять CSS min-height:100dvh). */
        const vv = window.visualViewport;
        const de = document.documentElement;
        const measuredW = Math.max(vv?.width || 0, window.innerWidth || 0, de.clientWidth || 0);
        const measuredH = Math.max(vv?.height || 0, window.innerHeight || 0, de.clientHeight || 0);
        /* 360×640 — только запасной вариант, если все источники вернули 0.
           Раньше он был жёстким полом и раздувал слои на маленьких экранах
           (320×568) и в ландшафте телефона (высота 390), из-за чего рамка
           вылезала за вьюпорт. */
        let w = Math.round(measuredW > 0 ? measuredW : 360);
        let h = Math.round(measuredH > 0 ? measuredH : 640);
        const prof = this.profile();
        const want = Math.min(
            window.devicePixelRatio || 1,
            this.coarse ? Math.min(prof.dprCap, 1.25) : prof.dprCap,
        );
        /* Ограничиваем не только DPR, но и общий объём канвы: 4K при 1.5× —
           это 18 Мпикс, на слабом GPU это уже слайд-шоу. */
        const fit = Math.sqrt(prof.pixels / Math.max(1, w * h));
        const dpr = this.lite ? Math.min(1, want) : Math.max(0.7, Math.min(want, fit));

        for (const el of [this.root, this.fx, document.getElementById('atmos-ui'), this.overlayEl]) {
            if (!el) continue;
            el.style.width = w + 'px';
            el.style.height = h + 'px';
        }

        /* CSS мог сделать слой выше (100dvh) — подхватываем фактический размер */
        const rect = this.root.getBoundingClientRect();
        if (rect.height > h) h = Math.round(rect.height);
        if (rect.width > w) w = Math.round(rect.width);
        /* Размеры вьюпорта для CSS-разворота оверлея на узких экранах */
        if (this.overlayEl) {
            this.overlayEl.style.setProperty('--atmos-w', w + 'px');
            this.overlayEl.style.setProperty('--atmos-h', h + 'px');
        }

        /* Слой мог «съехать» после того, как ST открыл панель: если у body или
           выше появился transform, наш fixed-слой считается от него. Компенсируем. */
        this._alignToViewport(rect);

        const changed = w !== this.w || h !== this.h || dpr !== this.dpr;
        this.w = w;
        this.h = h;
        this.dpr = dpr;

        const cw = Math.round(w * dpr);
        const ch = Math.round(h * dpr);
        const allPanes = this.overlayFx ? [...this.panes, this.overlayFx] : this.panes;
        for (const pane of allPanes) {
            const canvas = pane.canvas;
            if (!canvas) continue;
            if (canvas.width !== cw) canvas.width = cw;
            if (canvas.height !== ch) canvas.height = ch;
            /* размер на экране задаёт CSS (100%/100%), тут только буфер */
            canvas.style.width = '';
            canvas.style.height = '';
            pane.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        this.ctx = this.panes[this.active]?.ctx || null;

        /* Передний план — полоса у нижней кромки. Точка отсчёта по y сдвинута на
           её верх: эффект рисует в координатах всего экрана и не знает, что
           живёт в обрезанном буфере. */
        const fc = this.front;
        if (fc) {
            const fh = Math.round(h * FRONT_SHARE);
            const fcw = Math.round(w * dpr);
            const fch = Math.round(fh * dpr);
            if (fc.canvas.width !== fcw) fc.canvas.width = fcw;
            if (fc.canvas.height !== fch) fc.canvas.height = fch;
            fc.el.style.width = w + 'px';
            fc.el.style.height = fh + 'px';
            fc.h = fh;
            fc.top = h - fh;
        }
        this._paintDebug();

        if (!changed) return;

        for (const pane of allPanes) {
            for (const it of pane.inst) {
                try {
                    it.inst.resize?.(w, h, dpr);
                } catch {
                    /* эффект не обязан переживать ресайз молча */
                }
            }
        }
    }

    _onResize() {
        /* размер меняем сразу — иначе канва отстаёт и слой выглядит сдвинутым;
           тяжёлую пересборку эффектов откладываем */
        this.resize();
        clearTimeout(this._resizeTimer);
        this._resizeTimer = setTimeout(() => this.resize(), 160);
    }

    /**
     * Если слой отрисовывается не от (0,0) — значит выше появился transform
     * (ST так делает, когда двигает панели). Копим поправку и гасим сдвиг
     * обратным translate. Считаем приращением, иначе получаем качели:
     * применили компенсацию → слой на месте → «сдвига нет» → компенсацию сняли.
     */
    _alignToViewport(rect) {
        const s = this._shift || (this._shift = { x: 0, y: 0 });
        const dx = Math.round(rect.left);
        const dy = Math.round(rect.top);
        if (!dx && !dy) return;

        s.x -= dx;
        s.y -= dy;
        const t = s.x || s.y ? `translate(${s.x}px, ${s.y}px)` : '';
        for (const el of [this.root, this.fx, this.front?.el, this.overlayEl, document.getElementById('atmos-ui')]) {
            if (el && el.style.transform !== t) el.style.transform = t;
        }
    }

    /** Проверка «слой на месте» — работает независимо от анимации. */
    _selfCheck() {
        if (!this.root) return;
        const vv = window.visualViewport;
        const de = document.documentElement;
        const w = Math.max(Math.round(vv?.width || 0), window.innerWidth || 0, de.clientWidth || 0);
        const h = Math.max(Math.round(vv?.height || 0), window.innerHeight || 0, de.clientHeight || 0);
        const rect = this.root.getBoundingClientRect();
        const rw = Math.max(w, Math.round(rect.width));
        const rh = Math.max(h, Math.round(rect.height));
        if (rw && rh && (rw !== this.w || rh !== this.h)) this.resize();
        else this._alignToViewport(rect);
    }

    /** Полная перерисовка слоя: размер, небо, эффекты. Кнопка «Починить слой». */
    refreshLayout() {
        if (!this.root) return;
        this._shift = { x: 0, y: 0 };
        for (const el of [this.root, this.fx, this.front?.el, this.overlayEl]) if (el) el.style.transform = '';
        this.w = -1;
        this.h = -1;
        this.resize();
        if (this.scene) {
            this.applySky(this.scene);
            this.applyLook();
            this.rebuild();
            this.resume();
        }
    }

    _onVisibility() {
        if (document.hidden) this.pause();
        else if (this.scene) this.resume();
    }

    /* ---------- вид ---------- */

    setLook(partial) {
        Object.assign(this.look, partial || {});
        this.applyLook();
        this.applySky(this.scene || {});
    }

    setLite(on) {
        this.lite = !!on;
        this._costSum = 0;
        this._costN = 0;
        this.resize();
        this.applyLook();
        if (this.scene) this.rebuild();
    }

    /** Имя активного профиля: у auto — реально выбранный уровень. */
    profileName() {
        if (this.quality === 'auto') return QUALITY_ORDER[this.autoLevel] || 'medium';
        return this.quality;
    }

    profile() {
        return PROFILES[this.profileName()] || PROFILES.medium;
    }

    /** Профиль качества: auto / high / medium / low / static. */
    setQuality(q) {
        const next = q === 'static' ? 'static' : q === 'auto' || !QUALITY_ORDER.includes(q) ? 'auto' : q;
        this.quality = next;
        if (next === 'auto') this.autoLevel = 1;
        this._levelAt = performance.now();
        this.staticMode = this.profileName() === 'static';
        this._costSum = 0;
        this._costN = 0;
        this.resize();
        this.applyLook();
        if (this.scene) this.rebuild();
        if (this.scene) this.resume();
    }

    /** Лимит кадров: профиль, затем Lite и тач-экран его только ужесточают. */
    _fpsCap() {
        let cap = this.profile().fps || 60;
        if (this.lite) cap = Math.min(cap, 30);
        if (this.coarse) cap = Math.min(cap, 40);
        if (this.reduced || (typeof document.hasFocus === 'function' && !document.hasFocus())) {
            cap = Math.min(cap, 20);
        }
        return cap;
    }

    /* ---------- параллакс, сутки, интерактив ---------- */

    /** Параллакс от курсора. На тач-устройствах и в Lite выключен. */
    setParallax(on) {
        this.parallax = !!on;
        if (!this.parallax) {
            this.pointer.tx = 0;
            this.pointer.ty = 0;
        }
    }

    /** Сутки по часам Scene Panel: мягкий цветной налёт поверх неба. */
    setDayCycle(on) {
        this.dayCycle = !!on;
        this._applyDay();
    }

    /** @param {number|null} hour 0–24; null — не подкрашивать. @param {boolean} [force] — светить даже при выключенном dayCycle (ручная фаза) */
    setHour(hour, force = false) {
        const v = Number.isFinite(hour) ? ((hour % 24) + 24) % 24 : null;
        const f = !!force && v !== null;
        if (v === this.hour && f === this.dayForce) return;
        this.hour = v;
        this.dayForce = f;
        this._applyDay();
    }

    _applyDay() {
        const el = this.nodes?.day;
        if (!el) return;
        const glows = this.nodes?.dayGlows || [];
        if ((!this.dayCycle && !this.dayForce) || this.hour === null) {
            el.style.opacity = '0';
            for (const g of glows) g.classList.remove('on');
            this.phase = null;
            this.root?.removeAttribute('data-day-phase');
            return;
        }
        const [r, g, b, a] = tintForHour(this.hour);
        el.style.background = `rgb(${r},${g},${b})`;
        el.style.opacity = String(a);
        /* Фаза суток: рассвет / день / закат / сумерки / ночь — свой градиент. */
        const phase = phaseForHour(this.hour);
        this.phase = phase;
        for (const glow of glows) glow.classList.toggle('on', glow.dataset.day === phase);
        this.root?.setAttribute('data-day-phase', phase || '');
    }

    /** Порыв: краткий общий «ветер» для падающих эффектов. */
    kick(strength = 1) {
        this.kickAmt = Math.round(Math.min(1.6, Math.max(this.kickAmt, strength)) * 100) / 100;
    }

    /**
     * Интерактив на сообщения: «send» — порыв ветра, «receive» — мягкая вспышка.
     * Эффекты, которым есть что добавить, реализуют inst.burst(kind).
     */
    burst(kind = 'send') {
        if (!this.root) return;
        if (kind === 'receive') this._flash();
        if (kind === 'send') this.kick(1);
        for (const pane of this.panes) {
            for (const it of pane.inst) {
                try {
                    it.inst.burst?.(kind);
                } catch {
                    /* эффект не обязан уметь бурст */
                }
            }
        }
    }

    _flash() {
        const el = this.nodes?.flash;
        if (!el) return;
        el.style.transition = 'none';
        el.style.opacity = '0.85';
        requestAnimationFrame(() => {
            el.style.transition = 'opacity 1.1s ease-out';
            el.style.opacity = '0';
        });
    }

    /** Настроение сцены: множитель затемнения (Scene Panel отдаёт «тон»). */
    setMood(mood) {
        const k = mood && Number.isFinite(mood.shadeK) ? clamp(mood.shadeK, 0.5, 2) : 1;
        if (k === this.moodShadeK) return;
        this.moodShadeK = k;
        this.applyLook();
    }

    /** 'behind' — слой под чатом (только фон), 'above' — частицы поверх текста. */
    setLayer(mode) {
        this.layer = mode === 'above' ? 'above' : 'behind';
        this.fx?.classList.toggle('above', this.layer === 'above');
        const cg = document.getElementById('atmos-coldgrade');
        if (cg) cg.style.zIndex = this.layer === 'above' ? '2399' : '26';
    }

    /**
     * 'above'  — оверлей поверх всего интерфейса;
     * 'behind' — целиком под чатом;
     * 'split'  — верхняя часть над интерфейсом, нижняя (ниже линии) под ним,
     *            чтобы рамка не закрывала плашку ввода, но ветки оставались видны.
     */
    setOverlayLayer(mode) {
        this.overlayLayer = mode === 'behind' ? 'behind' : mode === 'split' ? 'split' : 'above';
        this.overlayEl?.classList.toggle('behind', this.overlayLayer === 'behind');
        document.body.classList.toggle('atmos-split', this.overlayLayer === 'split');
    }

    /** Линия раздела для режима split: 5–98% высоты экрана. */
    setOverlaySplit(pct) {
        const v = clamp(Number(pct) || 86, 5, 98);
        this.overlaySplit = v;
        document.documentElement.style.setProperty('--atmos-split', v + '%');
        this.overlayEl?.classList.toggle('atmos-overlay-split', this.overlayLayer === 'split');
        this.overlayUnderEl?.classList.toggle('atmos-overlay-split', this.overlayLayer === 'split');
    }

    /** Диагностика: рамка по границам слоя и размеры. */
    setDebug(on) {
        this.debug = !!on;
        this.root?.classList.toggle('dbg', this.debug);
        this.fx?.classList.toggle('dbg', this.debug);
        this._paintDebug();
    }

    _paintDebug() {
        const d = this.nodes?.debug;
        if (!d) return;
        d.textContent = this.debug ? `${this.w}×${this.h} · ×${Number(this.dpr.toFixed(2))}` : '';
    }

    /** Скрыть/показать оба слоя (когда сцены нет). */
    setOff(on) {
        this.root?.classList.toggle('off', !!on);
        this.fx?.classList.toggle('off', !!on);
        this.front?.el.classList.toggle('off', !!on);
        this.overlayEl?.classList.toggle('off', !!on);
        if (on) this._clearFront();
    }

    applyLook() {
        if (!this.root) return;
        const g = this.scene?.grade || {};
        const opBase = clamp(this.look.opacity, 0.05, 1);
        const op = String(opBase);
        this.root.style.opacity = op;
        if (this.fx) this.fx.style.opacity = op;
        if (this.front) this.front.el.style.opacity = op;
        /* Отдельная «прозрачность оверлея»: множитель к общей прозрачности */
        if (this.overlayEl) this.overlayEl.style.opacity = String(opBase * clamp(this.look.overlay ?? 1, 0, 1));
        if (this.overlayUnderEl) this.overlayUnderEl.style.opacity = String(opBase * clamp(this.look.overlay ?? 1, 0, 1));

        const shade = clamp(this.look.shade * (g.shade ?? 1) * (this.moodShadeK || 1), 0, 1);
        /* Тонировка, затемнение, виньетка и зерно — один слой: меньше
           полноэкранных проходов композитинга на каждом кадре. */
        const paper = this.nodes?.paper;
        if (paper) {
            paper.style.setProperty('--atmos-shade', `rgba(0,0,0,${shade.toFixed(3)})`);
            paper.style.setProperty('--atmos-tint', withAlpha(g.tint, g.tintOpacity ?? 1));
        }
    }

    /* ---------- сцена ---------- */

    /**
     * @param {object|null} scene
     */
    setScene(scene) {
        const prev = this.scene;
        this.scene = scene || null;
        this.mount();

        if (!scene) {
            this.stop();
            this.setOff(true);
            this._skyKey = '';
            return;
        }

        const same = Boolean(prev && prev.id === scene.id);
        this.setOff(false);
        this.applySky(scene);
        this.applyLook();
        if (same) this.rebuild();
        else this.switchTo(scene);
        this.resume();
    }

    /**
     * Смена сцены с растворением: новый набор эффектов собирается во втором
     * слое, CSS гасит старый и проявляет новый. Если сцена первая — сразу.
     */
    switchTo(scene) {
        if (!this.panes.length) {
            this.rebuild();
            return;
        }
        if (!this.scene || this.reduced || this.panes.length < 2) {
            this.rebuild();
            return;
        }

        const from = this.panes[this.active];
        const to = this.panes[1 - this.active];
        this._destroyPane(to);
        this._buildInto(to);
        this._buildOverlayFx();
        this.active = 1 - this.active;
        this.ctx = this.panes[this.active]?.ctx || null;

        /* Классы меняем в следующем кадре, иначе браузер не увидит старт
           перехода и слой просто мигнёт. */
        requestAnimationFrame(() => {
            to.wrap.classList.add('on');
            from.wrap.classList.remove('on');
        });

        /* Старую сцену добиваем, когда она уже погасла. */
        clearTimeout(this._swapTimer);
        this._swapTimer = setTimeout(() => {
            if (from !== this.panes[this.active]) this._destroyPane(from);
        }, 650);
    }

    applySky(scene) {
        this.applyOverlay(scene);
        const sky = this.nodes?.sky;
        if (!sky) return;
        const layers = (scene?.sky ? (Array.isArray(scene.sky) ? scene.sky : [scene.sky]) : [])
            .filter((l) => !(l && typeof l === 'object' && l.overlay));
        const skyOn = clamp(this.look.sky ?? 0.45, 0, 1);
        const setOpacity = (el, layer) => {
            const own = layer && typeof layer === 'object' && layer.opacity != null ? layer.opacity : 1;
            el.style.opacity = String(own * skyOn);
        };

        /* Ключ неба: ползунок «фон сцены» не должен каждый тик пересобирать слои. */
        const key = JSON.stringify(
            layers.map((l) =>
                typeof l === 'string'
                    ? { id: l }
                    : { id: l.id || '', css: l.css || '', mask: l.mask || '', opacity: l.opacity ?? 1 },
            ),
        );
        if (key === this._skyKey) {
            const nodes = this._skyLayers;
            layers.forEach((layer, i) => {
                if (nodes[i]) setOpacity(nodes[i], layer);
            });
            return;
        }
        this._skyKey = key;

        const old = [...sky.children];
        const fresh = [];
        for (const layer of layers) {
            const css = typeof layer === 'string' ? skyCss(layer) : layer.css || skyCss(layer.id);
            if (!css) continue;
            const div = document.createElement('div');
            div.className = 'atmos-sky-layer';
            div.dataset.sky = typeof layer === 'string' ? layer : layer.id || '';
            div.style.background = css;
            div.style.opacity = '0';
            /* необязательная маска: нужна, чтобы лучи света гасли книзу */
            if (layer && typeof layer === 'object' && layer.mask) {
                div.style.maskImage = layer.mask;
                div.style.webkitMaskImage = layer.mask;
            }
            sky.appendChild(div);
            fresh.push({ div, layer });
        }

        const reveal = () => fresh.forEach(({ div, layer }) => setOpacity(div, layer));
        this._skyLayers = fresh.map((f) => f.div);
        if (this.reduced) reveal();
        else requestAnimationFrame(reveal);

        for (const el of old) {
            el.style.opacity = '0';
            setTimeout(() => el.remove(), 900);
        }
    }

    /**
     * Оверлей поверхности чата: слои из scene.sky с пометкой overlay:true.
     * Рисуются отдельным контейнером #atmos-overlay (над чатом, не ловит клики),
     * прозрачность своя и не зависит от ползунка «Фон сцены».
     */
    applyOverlay(scene) {
        const host = this.overlayEl;
        if (!host) return;
        const under = this.overlayUnderEl;
        const all = scene?.sky ? (Array.isArray(scene.sky) ? scene.sky : [scene.sky]) : [];
        const layers = all.filter((l) => l && typeof l === 'object' && l.overlay);
        const key = JSON.stringify(
            layers.map((l) => ({ id: l.id || '', css: l.css || '', opacity: l.opacity ?? 1, mask: l.mask || '', blend: l.blend || 'screen' })),
        );
        if (key === this._overlayKey) {
            const blend = layers[0]?.blend || 'screen';
            host.style.mixBlendMode = blend;
            if (under) under.style.mixBlendMode = blend;
            layers.forEach((layer, i) => {
                const node = this._overlayLayers[i];
                if (node) node.style.opacity = String(layer.opacity ?? 1);
                const un = this._overlayLayersUnder[i];
                if (un) un.style.opacity = String(layer.opacity ?? 1);
            });
            return;
        }
        this._overlayKey = key;
        /* Мягкое наложение (screen) для светящихся рамок, normal — для тёмных
           (ужас, листья/лепестки): blend на контейнере, чтобы он видел чат под собой. */
        const blend = layers[0]?.blend || 'screen';
        host.style.mixBlendMode = blend;
        if (under) under.style.mixBlendMode = blend;
        const hasFx = !!(scene?.overlayFx && scene.overlayFx.length);
        const old = [...host.children].filter((el) => el.classList?.contains('atmos-overlay-layer'));
        const oldUnder = under ? [...under.children].filter((el) => el.classList?.contains('atmos-overlay-layer')) : [];
        const fresh = [];
        const freshUnder = [];

        /* Один и тот же слой строится в двух контейнерах: верхний живёт над
           интерфейсом, нижний — под ним. Их режет CSS по линии --atmos-split,
           поэтому на стыке картинка выглядит цельной. */
        const makeLayer = (layer) => {
            const css = layer.css || skyCss(layer.id);
            if (!css) return null;
            const div = document.createElement('div');
            div.className = 'atmos-sky-layer atmos-overlay-layer';
            div.dataset.sky = layer.id || '';
            div.style.background = css;
            div.style.opacity = '0';
            if (layer.mask) {
                div.style.maskImage = layer.mask;
                div.style.webkitMaskImage = layer.mask;
            }
            return div;
        };

        for (const layer of layers) {
            const div = makeLayer(layer);
            if (!div) continue;
            host.appendChild(div);
            fresh.push({ div, op: layer.opacity ?? 1 });
            if (under) {
                const twin = makeLayer(layer);
                under.appendChild(twin);
                freshUnder.push({ div: twin, op: layer.opacity ?? 1 });
            }
        }
        this._overlayLayers = fresh.map((f) => f.div);
        this._overlayLayersUnder = freshUnder.map((f) => f.div);
        host.classList.toggle('off', layers.length === 0 && !hasFx);
        under?.classList.toggle('off', layers.length === 0);
        const reveal = () => {
            fresh.forEach(({ div, op }) => { div.style.opacity = String(op); });
            freshUnder.forEach(({ div, op }) => { div.style.opacity = String(op); });
        };
        if (this.reduced) reveal();
        else requestAnimationFrame(reveal);
        for (const el of [...old, ...oldUnder]) {
            el.style.opacity = '0';
            setTimeout(() => el.remove(), 900);
        }
    }

    /** Пересобрать эффекты в текущем (видимом) слое — без растворения. */
    rebuild() {
        if (!this.scene || !this.panes.length) {
            this.destroyInstances();
            return;
        }
        const pane = this.panes[this.active];
        this._destroyPane(pane);
        this._buildInto(pane);
        this._buildOverlayFx();
    }

    _buildOverlayFx() {
        const ofx = this.overlayFx;
        if (!ofx) return;
        this._destroyOverlayFx();
        if (!this.scene || !(this.scene.overlayFx?.length)) return;
        this._buildInto(ofx, this.scene.overlayFx);
    }

    _destroyOverlayFx() {
        const ofx = this.overlayFx;
        if (!ofx) return;
        for (const it of ofx.inst) {
            try {
                it.inst.destroy?.();
            } catch {
                /* пусто */
            }
        }
        ofx.inst = [];
        if (ofx.ctx) ofx.ctx.clearRect(0, 0, this.w, this.h);
    }

    _buildInto(pane, layers = null) {
        if (!pane || !this.scene) return;
        const reduced = this.reduced;
        for (const layer of layers || this.scene.layers || []) {
            const def = getEffect(layer.effect);
            if (!def) continue;
            /* при reduce-motion оставляем небо и грейд, но убираем движение */
            if (reduced && def.motion !== false) continue;
            /* «только фон»: один статичный кадр, движущиеся эффекты не нужны */
            if (this.staticMode && def.motion !== false) continue;

            const env = {
                w: this.w,
                h: this.h,
                dpr: this.dpr,
                density: this.look.density * (this.profile().density ?? 1),
                intensity: layer.intensity ?? 1,
                /* на тач-экранах бюджеты те же, что в Lite: разница в плотности
                   там не видна, а каждая лишняя частица — это кадр, который
                   греет телефон */
                lite: this.lite || this.coarse,
                reduced,
                params: layer.params || {},
                rnd,
                clamp,
                pick,
                /* смещение от курсора для «глубины»: k — сила слоя */
                shift: (k = 1) => ({
                    x: this.pointer.x * k * Math.min(this.w, 1400) * 0.016,
                    y: this.pointer.y * k * Math.min(this.h, 900) * 0.012,
                }),
                parallaxOn: () => this.parallax && !this.lite && !this.coarse,
                /* текущий порыв (0…1.6) для осадков и листвы */
                kick: () => this.kickAmt,
                /* час суток (0–24) или null — для светила и «неба по часам» */
                hour: () => this.hour,
                /* позиция курсора в пикселях слоя (для эффектов, которые тянутся к нему) */
                pointer: () => ({
                    x: (this.pointer.x * 0.5 + 0.5) * this.w,
                    y: (this.pointer.y * 0.5 + 0.5) * this.h,
                }),
            };
            try {
                const inst = def.create(env) || {};
                pane.inst.push({ def, inst });
            } catch (e) {
                console.warn('[Magic Aura] эффект не создался:', def.id, e);
            }
        }
    }

    _destroyPane(pane) {
        if (!pane) return;
        for (const it of pane.inst) {
            try {
                it.inst.destroy?.();
            } catch {
                /* пусто */
            }
        }
        pane.inst = [];
        if (pane.ctx) pane.ctx.clearRect(0, 0, this.w, this.h);
        /* передний план принадлежит сцене: с ней вместе он и уходит */
        this._clearFront();
    }

    /** Стереть полосу переднего плана (или весь буфер, если полосы нет). */
    _clearFront() {
        const fc = this.front;
        if (!fc || !fc.ctx) return;
        fc.ctx.setTransform(1, 0, 0, 1, 0, 0);
        fc.ctx.clearRect(0, 0, fc.canvas.width, fc.canvas.height);
        this._frontOn = false;
    }

    destroyInstances() {
        for (const pane of this.panes) this._destroyPane(pane);
        this._destroyOverlayFx();
    }

    /* ---------- цикл ---------- */

    resume() {
        if (!this.root || !this.scene) return;
        const live = this.panes.reduce((n, p) => n + p.inst.length, 0) + (this.overlayFx?.inst.length || 0);
        if (live === 0) return;
        if (!this.paused) return;
        this.paused = false;
        this.last = 0;
        this._lastDraw = 0;
        this.t0 = performance.now();
        this.raf = requestAnimationFrame(this._frame);
    }

    pause() {
        this.paused = true;
        if (this.raf) cancelAnimationFrame(this.raf);
        this.raf = 0;
    }

    stop() {
        this.pause();
        clearTimeout(this._swapTimer);
        this._swapTimer = 0;
        this.destroyInstances();
    }

    _frame(ts) {
        if (this.paused) return;
        if (!this.ctx) return;

        const cap = this._fpsCap();
        if (ts - this._lastDraw < 1000 / cap - 1.5) {
            this.raf = requestAnimationFrame(this._frame);
            return;
        }
        this._lastDraw = ts;

        /* Раз в полсекунды сверяем размеры с вьюпортом: в окнах-приложениях
           и при смене масштаба resize-событие может не прийти, а слой обязан
           совпадать с окном. Иначе картинка «съезжает». */
        if ((this._tick = (this._tick || 0) + 1) % 30 === 0) this._selfCheck();

        if (!this.last) this.last = ts;
        let dt = (ts - this.last) / 1000;
        this.last = ts;
        if (!Number.isFinite(dt) || dt <= 0) dt = 1 / 60;
        dt = Math.min(dt, 0.05);

        const t = (ts - this.t0) / 1000;
        const step = dt * clamp(this.look.speed, 0.05, 4);

        /* Курсор догоняем плавно, иначе параллакс дёргается на каждом движении. */
        const p = this.pointer;
        const ease = Math.min(1, dt * 6);
        p.x += (p.tx - p.x) * ease;
        p.y += (p.ty - p.y) * ease;
        if (this.kickAmt > 0) this.kickAmt = Math.max(0, this.kickAmt - dt * 0.9);

        const costStart = performance.now();
        for (const pane of this.panes) {
            const ctx = pane.ctx;
            if (!ctx) continue;
            ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
            ctx.clearRect(0, 0, this.w, this.h);
            if (!pane.inst.length) continue;

            for (const it of pane.inst) {
                ctx.globalCompositeOperation = it.def.blend || 'source-over';
                ctx.globalAlpha = 1;
                try {
                    it.inst.draw(ctx, t, step);
                } catch (e) {
                    if (!it._warned) {
                        it._warned = true;
                        console.warn('[Magic Aura] эффект упал в кадре:', it.def.id, e);
                    }
                }
            }
            ctx.globalCompositeOperation = 'source-over';
        }

        /* Слой «под оверлеем»: рисуется над чатом, но под картинкой рамки. */
        const ofx = this.overlayFx;
        if (ofx && ofx.ctx) {
            const octx = ofx.ctx;
            octx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
            if (ofx.inst.length) {
                octx.clearRect(0, 0, this.w, this.h);
                for (const it of ofx.inst) {
                    octx.globalCompositeOperation = it.def.blend || 'source-over';
                    octx.globalAlpha = 1;
                    try {
                        it.inst.draw(octx, t, step);
                    } catch (e) {
                        if (!it._warnedO) {
                            it._warnedO = true;
                            console.warn('[Magic Aura] оверлей-эффект упал в кадре:', it.def.id, e);
                        }
                    }
                }
                octx.globalCompositeOperation = 'source-over';
                octx.globalAlpha = 1;
            }
        }

        /* Передний план: рисуем только у активного слоя — иначе при кроссфейде
           поверх чата оказались бы обе сцены. Полосу не чистим, когда в ней
           нечего рисовать: лишний clearRect на всю ширину каждый кадр ни к чему. */
        const fc = this.front;
        const active = this.panes[this.active];
        let frontAny = false;
        if (active && fc) {
            for (const it of active.inst) {
                if (it.inst.drawFront) {
                    frontAny = true;
                    break;
                }
            }
        }
        if (fc && (frontAny || this._frontOn)) {
            const ctx = fc.ctx;
            ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, -fc.top * this.dpr);
            ctx.clearRect(0, fc.top, this.w, fc.h);
            if (frontAny) {
                for (const it of active.inst) {
                    if (!it.inst.drawFront) continue;
                    ctx.globalCompositeOperation = it.def.blend || 'source-over';
                    ctx.globalAlpha = 1;
                    try {
                        it.inst.drawFront(ctx, t, step);
                    } catch (e) {
                        if (!it._warnedF) {
                            it._warnedF = true;
                            console.warn('[Magic Aura] передний план упал:', it.def.id, e);
                        }
                    }
                }
            }
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            this._frontOn = frontAny;
        }

        /* «Только фон»: нарисовали один кадр и остановились до следующей смены сцены. */
        if (this.staticMode) {
            this.paused = true;
            this.raf = 0;
            return;
        }

        /* Авто-качество: смотрим, сколько реально стоит кадр. Если дорого —
           спускаемся на профиль ниже, если с запасом — пробуем вернуться выше. */
        if (this.quality === 'auto') {
            this._costSum += performance.now() - costStart;
            this._costN += 1;
            if (this._costN >= 90) {
                const avg = this._costSum / this._costN;
                this._costSum = 0;
                this._costN = 0;
                if (avg > 9 && this.autoLevel < 2) {
                    this.autoLevel += 1;
                    this._levelAt = performance.now();
                    this.resize();
                    this.applyLook();
                    this.rebuild();
                } else if (avg < 3.5 && this.autoLevel > 0 && performance.now() - this._levelAt > 10000) {
                    this.autoLevel -= 1;
                    this._levelAt = performance.now();
                    this.resize();
                    this.applyLook();
                    this.rebuild();
                }
            }
        }

        this.raf = requestAnimationFrame(this._frame);
    }
}

/* Число частиц: зависит от площади, но с потолком — иначе на 4K браузер сходит с ума. */
export function budget(w, h, per, min, max, env) {
    const raw = (w * h) / per;
    const scaled = raw * (env.density ?? 1) * (env.intensity ?? 1) * (env.lite ? 0.5 : 1);
    return Math.round(clamp(scaled, min, max));
}

/**
 * Мягкое пятно в canvas-спрайте: туман, дымка, блики.
 *
 * Раньше такие пятна рисовались createRadialGradient в каждом кадре —
 * 5–7 градиентов на кадр на ровном месте. Один спрайт и drawImage дешевле
 * в разы, а визуально это тот же мягкий круг.
 */
export function radialSprite(color, size = 64, mid = 0.42) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grd.addColorStop(0, `rgba(${color},1)`);
    grd.addColorStop(0.55, `rgba(${color},${mid})`);
    grd.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = grd;
    g.fillRect(0, 0, size, size);
    return c;
}
