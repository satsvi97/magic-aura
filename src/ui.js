/*
 * Интерфейс: панель в настройках расширений + плавающая кнопка с быстрым выбором.
 * Всё рисуется кодом, без шаблонов ST — меньше шансов разъехаться с чужими темами.
 */

import { UI_LANGS, normalizeLang, tr } from './i18n.js';

const SLIDERS = [
    { key: 'density', labelKey: 'sl_density', min: 0.2, max: 2, step: 0.05, fmt: (v) => '×' + v.toFixed(2) },
    { key: 'opacity', labelKey: 'sl_opacity', min: 0.1, max: 1, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
    { key: 'overlay', labelKey: 'sl_overlay', min: 0, max: 1, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
    { key: 'speed', labelKey: 'sl_speed', min: 0.2, max: 2, step: 0.05, fmt: (v) => '×' + v.toFixed(2) },
    { key: 'size', labelKey: 'sl_size', min: 0.5, max: 2, step: 0.05, fmt: (v) => '×' + v.toFixed(2) },
    { key: 'sky', labelKey: 'sl_sky', min: 0, max: 1, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
    { key: 'shade', labelKey: 'sl_shade', min: 0, max: 1, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
];

/**
 * @param {{scenes: object[], getSettings: Function, setScene: Function, patch: Function}} api
 */
const esc = (v) =>
    String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

export function createUI(api) {
    const nodes = { panel: null, chips: [], fab: null, pop: null, popChips: [], dayPill: null, dayPop: null };
    let listSig = '';
    let mixSig = '';
    let daySig = '';
    let dayPillSig = '';
    let spOffsetRaf = 0;
    const sceneQuery = { pop: '', panel: '' };
    let activeTab = 'scenes';
    let setTab = () => {};
    let curLang = null;
    let panelHost = null;

    const getLang = () => normalizeLang(api.getSettings?.().lang || 'ru');
    const t = (key, vars) => tr(getLang(), key, vars);
    const prefersReduced = () => {
        try {
            return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch {
            return false;
        }
    };
    // Названия фаз света приходят из daylight.js по-русски — переводим по id.
    const phaseLabel = (p) => {
        if (!p) return '';
        const key = 'phase_' + p.id;
        const translated = t(key);
        return translated === key ? p.label || '' : translated;
    };

    function toggleInert(el, hidden) {
        if (!el) return;
        el.setAttribute('aria-hidden', hidden ? 'true' : 'false');
        try { el.inert = hidden; } catch { /* старые браузеры */ }
    }

    function scenesHtml(scope, mode = 'builtin') {
        const s = api.getSettings();
        const list = (api.scenes || []).filter((sc) => (mode === 'all' ? true : mode === 'custom' ? sc.custom : !sc.custom));
        const items = list
            .map((sc) => {
                const chip =
                    `<button type="button" class="atmos-chip${sc.custom ? ' custom' : ''}${s.scene === sc.id && s.enabled ? ' on' : ''}" data-atmos-scene="${esc(sc.id)}" data-atmos-name="${esc(sc.name)}" title="${esc(sc.name)}">` +
                    `<span class="atmos-chip-ico">${esc(sc.icon)}</span><span class="atmos-chip-name">${esc(sc.name)}</span></button>`;
                if (scope === 'pop' && sc.custom) {
                    return (
                        `<div class="atmos-chip-wrap">${chip}` +
                        `<button type="button" class="atmos-chip-pencil" data-atmos-edit="${esc(sc.id)}" title="${esc(t('edit_scene_named', { name: sc.name }))}">✎</button></div>`
                    );
                }
                return chip;
            })
            .join('');
        return `<div class="atmos-grid" data-atmos-scope="${scope}">${items}</div>`;
    }

    function customListHtml() {
        const s = api.getSettings();
        const list = (api.scenes || []).filter((sc) => sc.custom);
        if (!list.length) {
            return `<div class="atmos-custom-empty">${esc(t('custom_empty'))}</div>`;
        }
        return list
            .map(
                (sc) =>
                    `<div class="atmos-custom-row${s.scene === sc.id && s.enabled ? ' on' : ''}" data-atmos-cid="${esc(sc.id)}">` +
                    `<button type="button" class="atmos-custom-pick" data-atmos-pick="${esc(sc.id)}" title="${esc(sc.name)}">` +
                    `<span class="atmos-chip-ico">${esc(sc.icon)}</span><span class="atmos-custom-name">${esc(sc.name)}</span></button>` +
                    `<button type="button" class="atmos-mini-btn" data-atmos-edit="${esc(sc.id)}" title="${esc(t('edit'))}">✎</button>` +
                    `<button type="button" class="atmos-mini-btn" data-atmos-export="${esc(sc.id)}" title="${esc(t('copy_json'))}">⤓</button>` +
                    `<button type="button" class="atmos-mini-btn atmos-mini-del" data-atmos-del="${esc(sc.id)}" title="${esc(t('delete'))}">✕</button>` +
                    `</div>`,
            )
            .join('');
    }

    function scenesSignature() {
        return (api.scenes || [])
            .map((sc) => `${sc.id}|${sc.name}|${sc.icon || ''}|${sc.custom ? 'c' : 'b'}`)
            .join(';');
    }

    function popHtml() {
        return `
            <div class="atmos-pop-head">
                <span>✦ MAGIC AURA ✦</span>
                <span class="atmos-pop-tools">
                    <button type="button" class="atmos-pop-off" data-atmos="maker-new" title="${esc(t('maker_new_title'))}">＋</button>
                    <button type="button" class="atmos-pop-off" data-atmos="off" title="${esc(t('pop_off'))}">✕</button>
                </span>
            </div>
            <div class="atmos-pop-search-row">
                <input type="search" id="atmos-scene-search" class="atmos-pop-search" data-atmos-search="pop" placeholder="${esc(t('search_placeholder'))}" aria-label="${esc(t('search_aria'))}" autocomplete="off">
            </div>
            <div class="atmos-pop-body" data-atmos-grid="pop">${scenesHtml('pop', 'all')}</div>
            <div class="atmos-pop-foot">
                <button type="button" class="atmos-pop-btn" data-atmos="maker-new">${esc(t('pop_new'))}</button>
                <button type="button" class="atmos-pop-btn" data-atmos="maker-current" title="${esc(t('maker_current_title'))}">${esc(t('pop_edit'))}</button>
                <button type="button" class="atmos-pop-btn atmos-pop-gear" data-atmos="open-settings" title="${esc(t('settings_title'))}" aria-label="${esc(t('settings_title'))}">⚙</button>
            </div>
        `;
    }

    /* ---------- поиск по сценам ---------- */

    function applySceneFilter(root, query, animate = false) {
        if (!root) return;
        const q = String(query || '').trim().toLowerCase();
        for (const grid of root.querySelectorAll('.atmos-grid')) {
            let shown = 0;
            const visible = [];
            grid.querySelectorAll('.atmos-chip').forEach((chip) => {
                const name = (chip.dataset.atmosName || chip.textContent || '').toLowerCase();
                const hit = !q || name.includes(q);
                chip.classList.toggle('is-filtered', !hit);
                const wrap = chip.closest('.atmos-chip-wrap');
                if (wrap) wrap.classList.toggle('is-filtered', !hit);
                if (hit) { shown++; visible.push(chip); }
            });
            let empty = grid.querySelector('.atmos-grid-empty');
            if (!shown) {
                if (!empty) {
                    empty = document.createElement('div');
                    empty.className = 'atmos-grid-empty';
                    empty.textContent = t('no_results');
                    grid.appendChild(empty);
                }
            } else if (empty) {
                empty.remove();
            }
            // лёгкий веер: отфильтрованные сцены проявляются по очереди
            if (animate && q && !prefersReduced()) {
                let i = 0;
                for (const chip of visible) {
                    if (typeof chip.animate !== 'function') break;
                    chip.animate(
                        [{ opacity: 0, transform: 'translateY(6px) scale(.97)' }, { opacity: 1, transform: 'none' }],
                        { duration: 190, delay: Math.min(i * 14, 220), easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
                    );
                    i++;
                }
            }
        }
    }

    /* ---------- микшер звука ---------- */

    function mixState() {
        try {
            return api.getSoundMix ? api.getSoundMix() : { on: true, volume: 0.7, sceneName: '', layers: [] };
        } catch {
            return { on: true, volume: 0.7, sceneName: '', layers: [] };
        }
    }

    function mixerHtml(scope) {
        const m = mixState();
        const on = m.on !== false;
        const rows = (m.layers || []).map((s) => {
            const pct = Math.round((Number(s.volume) || 0) * 100);
            return `<div class="atmos-mix-row${on ? '' : ' is-muted'}" data-atmos-mix-row="${esc(s.id)}">` +
                `<span class="atmos-mix-ico">${esc(s.icon || '♪')}</span>` +
                `<div class="atmos-mix-main">` +
                `<div class="atmos-mix-top"><span class="atmos-mix-name">${esc(s.name)}</span><b class="atmos-mix-val" data-atmos-mix-out="${esc(s.id)}">${pct}%</b></div>` +
                `<input type="range" min="0" max="100" step="1" value="${pct}" data-atmos-mix-vol="${esc(s.id)}" aria-label="${esc(t('mix_vol_aria', { name: s.name }))}"${on ? '' : ' disabled'}>` +
                `</div></div>`;
        }).join('');
        let body;
        if (!m.sceneName) {
            body = `<div class="atmos-mix-empty">${esc(t('mix_no_scene'))}</div>`;
        } else if (!rows) {
            body = `<div class="atmos-mix-empty">${esc(t('mix_quiet', { name: m.sceneName }))}</div>`;
        } else {
            body = `<div class="atmos-mix-scene">${esc(t('mix_scene'))} <b>${esc(m.sceneName)}</b>${on ? '' : ` · <span class="atmos-mix-warn">${esc(t('mix_sound_off'))}</span>`}</div><div class="atmos-mix-rows">${rows}</div>`;
        }
        const master = Math.round((Number(m.volume) || 0) * 100);
        return `<div class="atmos-mix-head">` +
            `<span class="atmos-mix-title">${esc(t('mix_title'))}</span>` +
            `<span class="atmos-mix-tools">` +
            `<button type="button" class="atmos-mix-power${on ? ' on' : ''}" data-atmos-mix-on title="${esc(on ? t('mix_off_title') : t('mix_on_title'))}" aria-pressed="${on ? 'true' : 'false'}">${on ? '🔊' : '🔇'}</button>` +
            (scope === 'pop' ? `<button type="button" class="atmos-pop-off" data-atmos-mix-close title="${esc(t('mix_collapse'))}">✕</button>` : '') +
            `</span></div>` +
            body +
            `<div class="atmos-mix-master"><span>${esc(t('mix_master'))}</span><input type="range" min="0" max="100" step="1" value="${master}" data-atmos-mix-master aria-label="${esc(t('mix_master'))}"${on ? '' : ' disabled'}><b data-atmos-mix-master-out>${master}%</b></div>` +
            `<div class="atmos-mix-foot">${esc(t('mix_foot'))}</div>`;
    }

    function onMixerClick(e) {
        if (e.target.closest?.('[data-atmos-mix-on]')) {
            const m = mixState();
            api.setSoundOn?.(!(m.on !== false));
            return true;
        }
        if (e.target.closest?.('[data-atmos-mix-close]')) {
            toggleMixer(false);
            return true;
        }
        return false;
    }

    function onMixerInput(e) {
        const vol = e.target.closest?.('[data-atmos-mix-vol]');
        if (vol) {
            const id = vol.dataset.atmosMixVol;
            const v = Number(vol.value) / 100;
            const out = vol.closest('.atmos-mix-row')?.querySelector('[data-atmos-mix-out]');
            if (out) out.textContent = Math.round(v * 100) + '%';
            api.setSoundLayerVolume?.(id, v);
            return true;
        }
        const master = e.target.closest?.('[data-atmos-mix-master]');
        if (master) {
            const v = Number(master.value) / 100;
            const out = master.closest('.atmos-mix-master')?.querySelector('[data-atmos-mix-master-out]');
            if (out) out.textContent = Math.round(v * 100) + '%';
            api.setSoundMaster?.(v);
            return true;
        }
        return false;
    }

    function toggleMixer(force) {
        if (!nodes.mixer) return;
        const showing = !nodes.mixer.classList.contains('hidden');
        const show = force ?? !showing;
        nodes.mixer.classList.toggle('hidden', !show);
        toggleInert(nodes.mixer, !show);
        nodes.mixTab?.classList.toggle('on', show);
        if (show) renderMixers(true);
    }

    function renderMixers(force = false) {
        const m = mixState();
        // не пересобираем innerHTML, пока пользователь тянет ползунок
        const editing = !!document.activeElement?.closest?.('.atmos-mixer input, .atmos-mixer select');
        const sig = JSON.stringify(m);
        if (!force && (sig === mixSig || editing)) {
            if (nodes.mixer) updateMixOutputs(nodes.mixer);
            return;
        }
        mixSig = sig;
        if (nodes.mixer) nodes.mixer.innerHTML = mixerHtml('pop');
        const host = nodes.panel?.querySelector('[data-atmos-mix-host="panel"]');
        if (host) host.innerHTML = mixerHtml('panel');
        if (nodes.mixTab) {
            const n = (m.layers || []).length;
            const tabSig = String(n);
            if (nodes.mixTab.dataset.atmosSig !== tabSig) {
                nodes.mixTab.dataset.atmosSig = tabSig;
                nodes.mixTab.innerHTML = `<span class="atmos-mix-tab-ico">🎚</span><span class="atmos-mix-tab-label">${esc(t('mix_tab'))}</span>${n ? `<span class="atmos-mix-badge">${n}</span>` : ''}`;
            }
            nodes.mixTab.classList.toggle('has-sound', !!n);
            nodes.mixTab.title = n ? t('mix_tab_title_n', { n }) : t('mix_tab_title');
        }
    }

    function updateMixOutputs(root) {
        const m = mixState();
        for (const layer of m.layers || []) {
            const out = root.querySelector(`[data-atmos-mix-out="${layer.id}"]`);
            if (out) out.textContent = Math.round(Number(layer.volume ?? 0) * 100) + '%';
        }
    }

    /* ---------- время суток и освещение ---------- */

    function timeState() {
        try {
            return api.getTimeState ? api.getTimeState() : null;
        } catch {
            return null;
        }
    }

    function dayPanelHtml(scope) {
        const ts = timeState();
        if (!ts) return '';
        const autoOn = (ts.override || 'auto') === 'auto';
        let srcNote = '';
        if (ts.phaseId) {
            if (ts.source === 'manual') srcNote = t('day_src_manual');
            else if (ts.source === 'clock') srcNote = t('day_src_clock');
            else if (ts.source === 'text') srcNote = t('day_src_text');
        }
        const autoTime = ts.auto?.timeText ? ' · ' + ts.auto.timeText : '';
        const autoNote = ts.auto
            ? t('day_auto_note', { icon: ts.auto.icon, label: phaseLabel(ts.auto), time: autoTime })
            : t('day_auto_none');
        const lightingNote =
            ts.dayCycle === false && !ts.manual ? t('day_light_off') : t('day_light_hint');
        const phaseButtons = (ts.phases || [])
            .map((p) => {
                const on = (ts.override || 'auto') === p.id;
                const label = phaseLabel(p);
                return (
                    `<button type="button" class="atmos-day-phase${on ? ' on' : ''}" data-day-phase="${esc(p.id)}" title="${esc(p.hint || label)}" aria-pressed="${on ? 'true' : 'false'}">` +
                    `<span class="atmos-day-phase-ico">${esc(p.icon)}</span>` +
                    `<span class="atmos-day-phase-name">${esc(label)}</span>` +
                    `<span class="atmos-day-phase-time">${esc(p.from)}–${esc(p.to)}</span>` +
                    `</button>`
                );
            })
            .join('');
        const nowLabel = ts.phaseId ? phaseLabel({ id: ts.phaseId, label: ts.label }) : t('day_time_unset');
        const autoBtn = ts.auto
            ? ` — ${ts.auto.icon} ${phaseLabel(ts.auto)}${autoTime}`
            : t('day_auto_panel');
        return (
            `<div class="atmos-day-pop-head"><span class="atmos-day-pop-title">${esc(t('day_title'))}</span>` +
            (scope === 'pop'
                ? `<button type="button" class="atmos-pop-off" data-day-close title="${esc(t('day_close'))}">✕</button>`
                : '') +
            `</div>` +
            `<div class="atmos-day-now"><span class="atmos-day-now-ico">${esc(ts.icon || '🌗')}</span><span class="atmos-day-now-text">` +
            `<b>${esc(nowLabel)}</b>${ts.phaseId && ts.timeText ? ` · ${esc(ts.timeText)}` : ''}` +
            (srcNote ? `<small>${esc(srcNote)}</small>` : '') +
            `</span></div>` +
            `<div class="atmos-day-phase-grid">${phaseButtons}</div>` +
            `<button type="button" class="atmos-day-auto${autoOn ? ' on' : ''}" data-day-phase="auto" aria-pressed="${autoOn ? 'true' : 'false'}">` +
            `${esc(t('day_auto_btn'))}${esc(autoBtn)}` +
            `</button>` +
            `<div class="atmos-day-note">${esc(lightingNote)}${!autoOn ? ' ' + esc(autoNote) : ''}</div>`
        );
    }

    function renderDaylight() {
        const ts = timeState();
        const s = api.getSettings();
        if (nodes.dayPill) {
            const show = !!s.enabled && !!ts && ts.showBadge !== false;
            nodes.dayPill.classList.toggle('hidden', !show);
            nodes.dayPill.classList.toggle('left', s.fabPos === 'left');
            if (ts) {
                nodes.dayPill.dataset.phase = ts.phaseId || 'none';
                nodes.dayPill.classList.toggle('off', !ts.lighting);
                nodes.dayPill.classList.toggle('open', !nodes.dayPop?.classList.contains('hidden'));
                const label = ts.phaseId ? phaseLabel({ id: ts.phaseId, label: ts.label }) : t('day_time_of_day');
                const time = ts.phaseId ? ts.timeText || '' : t('day_unset');
                const pillSig = [ts.icon || '🌗', label, time].join('|');
                if (pillSig !== dayPillSig) {
                    dayPillSig = pillSig;
                    nodes.dayPill.innerHTML =
                        `<span class="atmos-day-pill-ico">${esc(ts.icon || '🌗')}</span>` +
                        `<span class="atmos-day-pill-name">${esc(label)}</span>` +
                        (time ? `<span class="atmos-day-pill-time">· ${esc(time)}</span>` : '');
                }
                nodes.dayPill.title = ts.phaseId
                    ? t('day_pill_title', { label, time: time ? ' · ' + time : '' })
                    : t('day_pill_unset');
            }
        }
        const sig = JSON.stringify(ts);
        if (nodes.dayPop) {
            nodes.dayPop.classList.toggle('left', s.fabPos === 'left');
            if (!nodes.dayPop.classList.contains('hidden') && sig !== daySig) {
                nodes.dayPop.innerHTML = dayPanelHtml('pop');
            }
        }
        const host = nodes.panel?.querySelector('[data-day-host="panel"]');
        if (host && sig !== daySig) host.innerHTML = dayPanelHtml('panel');
        daySig = sig;
        if (!s.enabled && nodes.dayPop) nodes.dayPop.classList.add('hidden');
    }

    function toggleDayPop(force) {
        if (!nodes.dayPop) return;
        const showing = !nodes.dayPop.classList.contains('hidden');
        const show = force ?? !showing;
        nodes.dayPop.classList.toggle('hidden', !show);
        toggleInert(nodes.dayPop, !show);
        if (show) renderDaylight();
        nodes.dayPill?.classList.toggle('open', show);
    }

    function onDayClick(e) {
        if (e.target.closest?.('[data-day-close]')) {
            toggleDayPop(false);
            return true;
        }
        const phaseBtn = e.target.closest?.('[data-day-phase]');
        if (phaseBtn) {
            api.playUiSound?.('phase');
            api.setDayPhase?.(phaseBtn.dataset.dayPhase);
            return true;
        }
        return false;
    }

    /* Если плавающая карточка Scene Panel стоит у правого края, наши правые
       элементы (облачко, плашка времени, меню, микшер, панель фаз) уезжают
       левее, чтобы не оказаться под ней (у Scene Panel z-index выше). */
    function syncScenePanelOffset() {
        const ui = nodes.ui;
        if (!ui) return;
        // На узких экранах плавающий UI Magic Aura скрыт — не меряем layout.
        if (window.innerWidth <= 1000) return;
        let shift = 0;
        try {
            const s = api.getSettings();
            const sf = document.getElementById('scene_panel_float');
            if (sf && s.fabPos !== 'left') {
                const cs = getComputedStyle(sf);
                if (cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0.05) {
                    const sr = sf.getBoundingClientRect();
                    const ur = ui.getBoundingClientRect();
                    if (sr.width > 0 && sr.height > 0 && sr.right > ur.right - 380 && sr.left < ur.right) {
                        shift = Math.max(0, Math.ceil(ur.right - sr.left + 12));
                    }
                }
            }
        } catch {
            /* чужое расширение не должно ломать UI */
        }
        ui.style.setProperty('--atmos-sp-shift', shift + 'px');
        ui.classList.toggle('sp-shifted', shift > 0);
    }

    /* ---------- панель настроек ---------- */

    function mountPanel(host) {
        if (!host || nodes.panel) return;
        panelHost = host;

        /* 1) Компактная плашка в настройках расширений: заголовок, тумблер и вход в окно.
           Всё остальное живёт в отдельном <dialog> — список расширений больше не растягивается. */
        const teaser = document.createElement('div');
        teaser.id = 'atmos-settings-teaser';
        teaser.className = 'atmos-teaser';
        teaser.dataset.selenaExt = 'magic-aura';
        teaser.innerHTML = `
            <div class="atmos-teaser-head shub-ext-head">
                <b>✦ MAGIC AURA ✦</b>
                <span class="atmos-ver shub-ext-ver">v${api.version || '0.2.0'}</span>
            </div>
            <div class="atmos-teaser-row">
                <label class="atmos-enable">
                    <span>${esc(t('teaser_on'))}</span>
                    <span class="atmos-switch" title="${esc(t('enable_atmo'))}">
                        <input type="checkbox" data-atmos="enabled">
                        <span class="atmos-track"><span class="atmos-knob"></span></span>
                    </span>
                </label>
                <span class="atmos-teaser-now shub-ext-state" data-atmos-now></span>
            </div>
            <button type="button" class="atmos-btn atmos-btn-accent shub-ext-btn" data-atmos-open>${esc(t('settings_btn'))}</button>
        `;
        host.appendChild(teaser);
        nodes.teaser = teaser;

        /* 2) Модальное окно настроек: <dialog> даёт фокус-трап, Esc и ::backdrop. */
        const panel = document.createElement('dialog');
        panel.id = 'atmos-settings';
        panel.className = 'atmos-modal';
        panel.setAttribute('aria-label', t('modal_aria'));
        const lang = getLang();
        const langButtons = UI_LANGS.map(
            (l) =>
                `<button type="button" class="atmos-lang-btn${lang === l.id ? ' on' : ''}" data-atmos-lang="${l.id}" title="${esc(l.title)}" aria-pressed="${lang === l.id ? 'true' : 'false'}">${esc(l.short)}</button>`,
        ).join('');
        panel.innerHTML = `
            <div class="atmos-modal-dust" aria-hidden="true"></div>
            <div class="atmos-modal-head">
                <b>✦ MAGIC AURA ✦</b>
                <span class="atmos-ver">v${api.version || '0.2.0'}</span>
                <span class="atmos-lang" role="group" aria-label="${esc(t('lang_aria'))}">${langButtons}</span>
                <span class="atmos-modal-now" data-atmos-now></span>
                <button type="button" class="atmos-modal-close" data-atmos-close aria-label="${esc(t('close_settings_aria'))}" title="${esc(t('close_settings_title'))}">✕</button>
            </div>
            <div class="atmos-modal-tabs" role="tablist" aria-label="${esc(t('tabs_aria'))}">
                <button type="button" role="tab" class="atmos-tab on" data-atmos-tab="scenes" aria-selected="true">${esc(t('tab_scenes'))}</button>
                <button type="button" role="tab" class="atmos-tab" data-atmos-tab="look" aria-selected="false">${esc(t('tab_look'))}</button>
                <button type="button" role="tab" class="atmos-tab" data-atmos-tab="sound" aria-selected="false">${esc(t('tab_sound'))}</button>
                <button type="button" role="tab" class="atmos-tab" data-atmos-tab="day" aria-selected="false">${esc(t('tab_day'))}</button>
                <button type="button" role="tab" class="atmos-tab" data-atmos-tab="more" aria-selected="false">${esc(t('tab_more'))}</button>
            </div>
            <div class="atmos-modal-body">
                <section class="atmos-mpane" data-atmos-pane="scenes" role="tabpanel">
                    <label class="atmos-enable">
                        <span>${esc(t('enabled_label'))}</span>
                        <span class="atmos-switch" title="${esc(t('enable_atmo'))}">
                            <input type="checkbox" data-atmos="enabled">
                            <span class="atmos-track"><span class="atmos-knob"></span></span>
                        </span>
                    </label>
                    <div class="atmos-sub">${esc(t('sub'))}</div>
                    <div class="atmos-custom">
                        <div class="atmos-custom-head">
                            <span class="atmos-modes-label">${esc(t('my_scenes'))}</span>
                            <div class="atmos-custom-actions">
                                <button type="button" class="atmos-btn atmos-btn-accent" data-atmos="maker-new">${esc(t('maker_new'))}</button>
                                <button type="button" class="atmos-btn" data-atmos="maker-from" title="${esc(t('maker_from_title'))}">${esc(t('maker_from'))}</button>
                                <button type="button" class="atmos-btn" data-atmos="maker-import" title="${esc(t('maker_import_title'))}">${esc(t('maker_import'))}</button>
                            </div>
                        </div>
                        <div class="atmos-custom-list" data-atmos-custom-list></div>
                        <div class="atmos-import" data-atmos-import hidden>
                            <textarea rows="3" spellcheck="false" placeholder="${esc(t('import_placeholder'))}"></textarea>
                            <div class="atmos-import-foot">
                                <span class="atmos-import-note" data-atmos-import-note></span>
                                <button type="button" class="atmos-btn" data-atmos="maker-import-cancel">${esc(t('import_cancel'))}</button>
                                <button type="button" class="atmos-btn atmos-btn-accent" data-atmos="maker-import-go">${esc(t('import_go'))}</button>
                            </div>
                        </div>
                    </div>
                    <div class="atmos-search-row">
                        <input type="search" class="atmos-scene-search" data-atmos-search="panel" placeholder="${esc(t('search_placeholder'))}" aria-label="${esc(t('search_aria'))}" autocomplete="off">
                    </div>
                    <div class="atmos-scenes" data-atmos-grid="panel">${scenesHtml('panel')}</div>
                </section>
                <section class="atmos-mpane" data-atmos-pane="look" role="tabpanel" hidden>
                    <div class="atmos-modes">
                        <span class="atmos-modes-label">${esc(t('layer_label'))}</span>
                        <div class="atmos-seg">
                            <button type="button" data-atmos-layer="behind">${esc(t('layer_behind'))}</button>
                            <button type="button" data-atmos-layer="above">${esc(t('layer_above'))}</button>
                        </div>
                    </div>
                    <div class="atmos-modes">
                        <span class="atmos-modes-label">${esc(t('overlay_label'))}</span>
                        <div class="atmos-seg">
                            <button type="button" data-atmos-olayer="above">${esc(t('olayer_above'))}</button>
                            <button type="button" data-atmos-olayer="behind">${esc(t('olayer_behind'))}</button>
                            <button type="button" data-atmos-olayer="split">${esc(t('olayer_split'))}</button>
                        </div>
                    </div>
                    <div class="atmos-sliders">
                        <div class="atmos-slider" data-atmos-split-row>
                            <div class="atmos-slider-top"><span>${esc(t('split_label'))}</span><b data-atmos-split-out></b></div>
                            <input type="range" data-atmos-split min="20" max="98" step="1">
                        </div>
                        ${SLIDERS.map(
                            (sl) => `
                            <div class="atmos-slider">
                                <div class="atmos-slider-top"><span>${esc(t(sl.labelKey))}</span><b data-atmos-out="${sl.key}"></b></div>
                                <input type="range" data-atmos-look="${sl.key}" min="${sl.min}" max="${sl.max}" step="${sl.step}">
                            </div>`,
                        ).join('')}
                    </div>
                </section>
                <section class="atmos-mpane" data-atmos-pane="sound" role="tabpanel" hidden>
                    <div class="atmos-mix-panel" data-atmos-mix-host="panel"></div>
                </section>
                <section class="atmos-mpane" data-atmos-pane="day" role="tabpanel" hidden>
                    <div class="atmos-day-panel" data-day-host="panel"></div>
                </section>
                <section class="atmos-mpane" data-atmos-pane="more" role="tabpanel" hidden>
                    <div class="atmos-toggles">
                        <label class="atmos-check"><input type="checkbox" data-atmos="syncPanel"><span></span>${esc(t('sync_panel'))}</label>
                        <div class="atmos-panel-src" data-atmos-src></div>
                        <label class="atmos-check"><input type="checkbox" data-atmos="autoCompose"><span></span>${esc(t('auto_compose'))}</label>
                        <label class="atmos-check"><input type="checkbox" data-atmos="lite"><span></span>${esc(t('lite'))}</label>
                        <label class="atmos-mini">${esc(t('quality'))}
                            <select data-atmos="quality">
                                <option value="auto">${esc(t('q_auto'))}</option>
                                <option value="high">${esc(t('q_high'))}</option>
                                <option value="medium">${esc(t('q_medium'))}</option>
                                <option value="low">${esc(t('q_low'))}</option>
                                <option value="static">${esc(t('q_static'))}</option>
                            </select>
                        </label>
                        <label class="atmos-check atmos-desktop-only"><input type="checkbox" data-atmos="parallax"><span></span>${esc(t('parallax'))}</label>
                        <label class="atmos-check"><input type="checkbox" data-atmos="interactive"><span></span>${esc(t('interactive'))}</label>
                        <label class="atmos-check"><input type="checkbox" data-atmos="dayCycle"><span></span>${esc(t('day_cycle'))}</label>
                        <label class="atmos-check atmos-desktop-only"><input type="checkbox" data-atmos="showDayBadge"><span></span>${esc(t('show_day_badge'))}</label>
                        <label class="atmos-check"><input type="checkbox" data-atmos="uiSounds"><span></span>${esc(t('ui_sounds'))}</label>
                        <label class="atmos-check"><input type="checkbox" data-atmos="autoMood"><span></span>${esc(t('auto_mood'))}</label>
                        <label class="atmos-check"><input type="checkbox" data-atmos="perChat"><span></span>${esc(t('per_chat'))}</label>
                        <label class="atmos-check atmos-desktop-only"><input type="checkbox" data-atmos="showFab"><span></span>${esc(t('show_fab'))}</label>
                        <label class="atmos-check"><input type="checkbox" data-atmos="debug"><span></span>${esc(t('debug'))}</label>
                    </div>
                    <div class="atmos-mobile-only">${esc(t('mobile_note'))}</div>
                    <div class="atmos-foot">
                        <label class="atmos-mini atmos-desktop-only">${esc(t('fabpos'))}
                            <select data-atmos="fabPos">
                                <option value="right">${esc(t('fabpos_right'))}</option>
                                <option value="left">${esc(t('fabpos_left'))}</option>
                            </select>
                        </label>
                        <button type="button" class="atmos-btn" data-atmos="repair">${esc(t('repair'))}</button>
                        <button type="button" class="atmos-btn" data-atmos="reset">${esc(t('reset'))}</button>
                    </div>
                    <div class="atmos-credit">
                        ${esc(t('credit'))}
                    </div>
                </section>
            </div>
        `;

        document.body.appendChild(panel);
        nodes.panel = panel;

        setTab = (name, opts = {}) => {
            const prev = activeTab;
            activeTab = name;
            panel.querySelectorAll('[data-atmos-tab]').forEach((b) => {
                const on = b.dataset.atmosTab === name;
                b.classList.toggle('on', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            const oldPane = panel.querySelector(`[data-atmos-pane="${prev}"]`);
            const newPane = panel.querySelector(`[data-atmos-pane="${name}"]`);
            panel.querySelectorAll('[data-atmos-pane]').forEach((pane) => {
                if (pane !== oldPane && pane !== newPane) pane.hidden = true;
            });
            if (!newPane) return;
            const canAnimate =
                prev && prev !== name && oldPane && !oldPane.hidden && panel.open &&
                opts.animate !== false && !prefersReduced() && typeof newPane.animate === 'function';
            if (!canAnimate) {
                if (oldPane) oldPane.hidden = true;
                newPane.hidden = false;
                return;
            }
            const order = Array.from(panel.querySelectorAll('[data-atmos-tab]')).map((b) => b.dataset.atmosTab);
            const dir = order.indexOf(name) >= order.indexOf(prev) ? 1 : -1;
            const body = panel.querySelector('.atmos-modal-body');
            if (body) body.scrollTop = 0;
            oldPane.hidden = false;
            newPane.hidden = false;
            // старую вкладку выводим из потока, чтобы новая не прыгала вниз на время слайда
            oldPane.style.position = 'absolute';
            oldPane.style.left = '16px';
            oldPane.style.right = '16px';
            oldPane.style.top = '14px';
            oldPane.style.pointerEvents = 'none';
            const dist = 26;
            const out = oldPane.animate(
                [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${-dir * dist}px)` }],
                { duration: 150, easing: 'ease-in', fill: 'forwards' },
            );
            const inn = newPane.animate(
                [{ opacity: 0, transform: `translateX(${dir * dist}px)` }, { opacity: 1, transform: 'translateX(0)' }],
                { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
            );
            const token = String((Number(panel.dataset.spTabToken) || 0) + 1);
            panel.dataset.spTabToken = token;
            const settle = () => {
                if (panel.dataset.spTabToken !== token) return;
                oldPane.hidden = true;
                oldPane.style.position = '';
                oldPane.style.left = '';
                oldPane.style.right = '';
                oldPane.style.top = '';
                oldPane.style.pointerEvents = '';
                try { out.cancel(); inn.cancel(); } catch { /* уже отменены */ }
            };
            Promise.allSettled([out.finished, inn.finished]).then(settle, settle);
        };
        const openModal = (tab) => {
            if (tab) setTab(tab);
            if (!panel.open) {
                if (typeof panel.showModal === 'function') panel.showModal();
                else panel.setAttribute('open', '');
                api.playUiSound?.('open');
            }
        };
        const closeModal = () => {
            if (typeof panel.close === 'function' && panel.open) panel.close();
            else panel.removeAttribute('open');
        };
        nodes.openModal = openModal;

        teaser.addEventListener('click', (e) => {
            if (e.target.closest('[data-atmos-open]')) openModal();
        });
        teaser.addEventListener('input', (e) => {
            const en = e.target.closest('[data-atmos="enabled"]');
            if (en) api.patch('enabled', en.checked);
        });

        panel.addEventListener('click', (e) => {
            if (e.target === panel) { closeModal(); return; }
            const tabBtn = e.target.closest('[data-atmos-tab]');
            if (tabBtn) { setTab(tabBtn.dataset.atmosTab); return; }
            if (e.target.closest('[data-atmos-close]')) { closeModal(); return; }
            const langBtn = e.target.closest('[data-atmos-lang]');
            if (langBtn) {
                const next = langBtn.dataset.atmosLang;
                if (next && next !== getLang()) api.patch('lang', next);
                return;
            }
            if (onMixerClick(e)) return;
            if (onDayClick(e)) return;
            const chip = e.target.closest('[data-atmos-scene]');
            if (chip) {
                const id = chip.dataset.atmosScene;
                const s = api.getSettings();
                api.playUiSound?.('select');
                api.setScene(s.scene === id && s.enabled ? null : id);
                return;
            }
            const impBtn = e.target.closest('[data-atmos="maker-import"]');
            if (impBtn) {
                const box = panel.querySelector('[data-atmos-import]');
                if (!box) return;
                box.hidden = !box.hidden;
                if (!box.hidden) box.querySelector('textarea')?.focus();
                return;
            }
            const impCancel = e.target.closest('[data-atmos="maker-import-cancel"]');
            if (impCancel) {
                const box = panel.querySelector('[data-atmos-import]');
                if (box) box.hidden = true;
                return;
            }
            const impGo = e.target.closest('[data-atmos="maker-import-go"]');
            if (impGo) {
                const box = panel.querySelector('[data-atmos-import]');
                const ta = box?.querySelector('textarea');
                const note = box?.querySelector('[data-atmos-import-note]');
                let data = null;
                try {
                    data = JSON.parse(ta?.value || '');
                } catch {
                    data = null;
                }
                if (!data) {
                    if (note) note.textContent = t('import_bad_json');
                    return;
                }
                const n = api.importScenes ? api.importScenes(data) : 0;
                if (n) {
                    if (box) box.hidden = true;
                    if (ta) ta.value = '';
                    if (note) note.textContent = '';
                } else if (note) {
                    note.textContent = t('import_bad_scene');
                }
                return;
            }
            const pick = e.target.closest('[data-atmos-pick]');
            if (pick) {
                api.playUiSound?.('select');
                api.setScene(pick.dataset.atmosPick);
                return;
            }
            const edit = e.target.closest('[data-atmos-edit]');
            if (edit) {
                api.openMaker({ edit: edit.dataset.atmosEdit });
                return;
            }
            const exp = e.target.closest('[data-atmos-export]');
            if (exp) {
                api.exportScene?.(exp.dataset.atmosExport);
                return;
            }
            const del = e.target.closest('[data-atmos-del]');
            if (del) {
                const id = del.dataset.atmosDel;
                const sc = (api.scenes || []).find((x) => x.id === id);
                if (window.confirm(t('delete_confirm', { name: sc?.name || id }))) api.deleteScene?.(id);
                return;
            }
            const makerNew = e.target.closest('[data-atmos="maker-new"]');
            if (makerNew) {
                api.openMaker?.({});
                return;
            }
            const makerFrom = e.target.closest('[data-atmos="maker-from"]');
            if (makerFrom) {
                const s = api.getSettings();
                api.openMaker?.(s.scene ? { from: s.scene } : {});
                return;
            }
            const btn = e.target.closest('[data-atmos="reset"]');
            if (btn) api.reset();
            const repair = e.target.closest('[data-atmos="repair"]');
            if (repair) api.repair();
            const layerBtn = e.target.closest('[data-atmos-layer]');
            if (layerBtn) api.patch('layer', layerBtn.dataset.atmosLayer);
            const olayerBtn = e.target.closest('[data-atmos-olayer]');
            if (olayerBtn) api.patch('overlayLayer', olayerBtn.dataset.atmosOlayer);
        });

        panel.addEventListener('input', (e) => {
            if (onMixerInput(e)) return;
            const search = e.target.closest?.('[data-atmos-search]');
            if (search) {
                sceneQuery.panel = search.value;
                search.closest('.atmos-search-row')?.classList.toggle('is-searching', !!search.value.trim());
                applySceneFilter(panel, search.value, true);
                return;
            }
            const split = e.target.closest('[data-atmos-split]');
            if (split) {
                api.patch('overlaySplit', Number(split.value));
                return;
            }
            const look = e.target.closest('[data-atmos-look]');
            if (look) {
                api.patchLook(look.dataset.atmosLook, Number(look.value));
                return;
            }
            const key = e.target.dataset.atmos;
            if (!key) return;
            if (e.target.type === 'checkbox') api.patch(key, e.target.checked);
            else api.patch(key, e.target.value);
        });

        refresh();
    }

    /* ---------- плавающая кнопка ---------- */

    function mountFab() {
        if (nodes.fab) return;

        /* Отдельный бокс под интерфейс: в узком окне ST ломает fixed-позиционирование
           (html с transform и нулевой высотой), поэтому кнопка и поповер живут
           внутри контейнера, которому размер выставляется в пикселях. */
        const box = document.createElement('div');
        box.id = 'atmos-ui';
        box.className = 'atmos-ui';
        document.body.appendChild(box);
        nodes.ui = box;

        const sync = () => {
            const vv = window.visualViewport;
            box.style.width = Math.round(vv?.width || window.innerWidth || 360) + 'px';
            box.style.height = Math.round(vv?.height || window.innerHeight || 640) + 'px';
        };
        sync();
        window.addEventListener('resize', sync, { passive: true });
        window.visualViewport?.addEventListener('resize', sync, { passive: true });

        const fab = document.createElement('button');
        fab.type = 'button';
        fab.id = 'atmos-fab';
        fab.className = 'atmos-fab';
        fab.title = 'MAGIC AURA';
        fab.setAttribute('aria-label', 'MAGIC AURA');
        fab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4.5 15.5A4.5 4.5 0 0 1 9 11a5.2 5.2 0 0 1 10-1.2A3.9 3.9 0 0 1 19.5 18H6.6a2.1 2.1 0 0 1-2.1-2.5z"/>
            <path class="atmos-spark" d="M17.6 4.2l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z"/>
        </svg>`;
        box.appendChild(fab);
        nodes.fab = fab;

        const pop = document.createElement('div');
        pop.id = 'atmos-pop';
        /* по умолчанию закрыт: открывается только кликом по кнопке */
        pop.className = 'atmos-pop hidden';
        pop.innerHTML = popHtml();
        box.appendChild(pop);
        nodes.pop = pop;

        const mixTab = document.createElement('button');
        mixTab.type = 'button';
        mixTab.id = 'atmos-mix-tab';
        mixTab.className = 'atmos-mix-tab hidden';
        mixTab.title = t('mix_tab_title');
        mixTab.setAttribute('aria-label', t('mix_tab_title'));
        box.appendChild(mixTab);
        nodes.mixTab = mixTab;

        const mixer = document.createElement('div');
        mixer.id = 'atmos-mixer';
        mixer.className = 'atmos-mixer hidden';
        mixer.setAttribute('role', 'dialog');
        mixer.setAttribute('aria-label', t('mix_tab_title'));
        mixer.setAttribute('aria-hidden', 'true');
        box.appendChild(mixer);
        nodes.mixer = mixer;

        const dayPill = document.createElement('button');
        dayPill.type = 'button';
        dayPill.id = 'atmos-daylight';
        dayPill.className = 'atmos-daylight hidden';
        dayPill.title = t('day_pill_unset');
        dayPill.setAttribute('aria-label', t('day_pill_unset'));
        box.appendChild(dayPill);
        nodes.dayPill = dayPill;

        const dayPop = document.createElement('div');
        dayPop.id = 'atmos-daylight-pop';
        dayPop.className = 'atmos-daylight-pop hidden';
        dayPop.setAttribute('role', 'dialog');
        dayPop.setAttribute('aria-label', t('day_pill_unset'));
        box.appendChild(dayPop);
        nodes.dayPop = dayPop;

        fab.addEventListener('click', () => {
            const wasHidden = !!nodes.pop?.classList.contains('hidden');
            togglePop();
            api.playUiSound?.(wasHidden ? 'open' : 'close');
        });
        mixTab.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMixer();
        });
        mixer.addEventListener('click', (e) => { onMixerClick(e); });
        mixer.addEventListener('input', (e) => { onMixerInput(e); });
        dayPill.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleDayPop();
        });
        dayPop.addEventListener('click', (e) => { onDayClick(e); });
        document.addEventListener('pointerdown', (e) => {
            if (!nodes.dayPop || nodes.dayPop.classList.contains('hidden')) return;
            if (e.target.closest('#atmos-daylight-pop') || e.target.closest('#atmos-daylight')) return;
            toggleDayPop(false);
        });
        const scheduleOffset = () => {
            if (spOffsetRaf) return;
            spOffsetRaf = requestAnimationFrame(() => {
                spOffsetRaf = 0;
                syncScenePanelOffset();
            });
        };
        window.addEventListener('resize', scheduleOffset, { passive: true });
        window.addEventListener('scene-panel:update', scheduleOffset);
        // Следим за плавающей карточкой Scene Panel событиями, а не 400-мс таймером.
        const spFloat = document.getElementById('scene_panel_float');
        if (spFloat && typeof ResizeObserver !== 'undefined') {
            try {
                const ro = new ResizeObserver(scheduleOffset);
                ro.observe(spFloat);
                nodes.spFloatObserver = ro;
            } catch { /* нет ResizeObserver — остаётся resize */ }
        } else {
            setInterval(scheduleOffset, 2000);
        }
        pop.addEventListener('input', (e) => {
            const search = e.target.closest?.('[data-atmos-search]');
            if (search) {
                sceneQuery.pop = search.value;
                search.closest('.atmos-pop-search-row')?.classList.toggle('is-searching', !!search.value.trim());
                applySceneFilter(pop, search.value, true);
            }
        });
        pop.addEventListener('click', (e) => {
            const chip = e.target.closest('[data-atmos-scene]');
            if (chip) {
                api.playUiSound?.('select');
                api.setScene(chip.dataset.atmosScene);
                return;
            }
            const edit = e.target.closest('[data-atmos-edit]');
            if (edit) {
                togglePop(false);
                api.openMaker?.({ edit: edit.dataset.atmosEdit });
                return;
            }
            if (e.target.closest('[data-atmos="maker-new"]')) {
                togglePop(false);
                api.openMaker?.({});
                return;
            }
            if (e.target.closest('[data-atmos="maker-current"]')) {
                const s = api.getSettings();
                const cur = (api.scenes || []).find((x) => x.id === s.scene);
                togglePop(false);
                if (cur?.custom) api.openMaker?.({ edit: cur.id });
                else if (cur) api.openMaker?.({ from: cur.id });
                else api.openMaker?.({});
                return;
            }
            if (e.target.closest('[data-atmos="open-settings"]')) {
                togglePop(false);
                nodes.openModal?.('scenes');
                return;
            }
            if (e.target.closest('[data-atmos="off"]')) api.setScene(null);
        });

        document.addEventListener('pointerdown', (e) => {
            if (!nodes.pop || nodes.pop.classList.contains('hidden')) return;
            if (e.target.closest('#atmos-pop') || e.target.closest('#atmos-fab') || e.target.closest('#atmos-mixer') || e.target.closest('#atmos-mix-tab')) return;
            nodes.pop.classList.add('hidden');
            nodes.mixTab?.classList.add('hidden');
            toggleMixer(false);
        });

        refresh();
    }

    function togglePop(force) {
        if (!nodes.pop) return;
        const show = force ?? nodes.pop.classList.contains('hidden');
        nodes.pop.classList.toggle('hidden', !show);
        toggleInert(nodes.pop, !show);
        nodes.fab?.classList.toggle('open', show);
        nodes.mixTab?.classList.toggle('hidden', !show);
        if (!show) toggleMixer(false);
        else renderMixers(true);
    }

    /* ---------- смена языка: перестраиваем наши надписи ---------- */

    function rebuildLang() {
        listSig = '';
        mixSig = '';
        daySig = '';
        dayPillSig = '';
        const wasOpen = !!nodes.panel?.open;
        const tab = activeTab;
        if (panelHost) {
            nodes.teaser?.remove();
            nodes.panel?.remove();
            nodes.teaser = null;
            nodes.panel = null;
            mountPanel(panelHost);
            if (wasOpen) nodes.openModal?.(tab);
        }
        if (nodes.pop) {
            nodes.pop.innerHTML = popHtml();
            const inp = nodes.pop.querySelector('[data-atmos-search="pop"]');
            if (inp && sceneQuery.pop) {
                inp.value = sceneQuery.pop;
                inp.closest('.atmos-pop-search-row')?.classList.add('is-searching');
            }
            if (nodes.mixTab) nodes.mixTab.dataset.atmosSig = '';
        }
        if (nodes.mixTab) {
            nodes.mixTab.title = t('mix_tab_title');
            nodes.mixTab.setAttribute('aria-label', t('mix_tab_title'));
        }
        if (nodes.dayPill) {
            nodes.dayPill.setAttribute('aria-label', t('day_time_of_day'));
        }
        if (nodes.mixer) nodes.mixer.setAttribute('aria-label', t('mix_tab_title'));
        if (nodes.dayPop) nodes.dayPop.setAttribute('aria-label', t('day_title'));
        applySceneFilter(nodes.panel, sceneQuery.panel);
        applySceneFilter(nodes.pop, sceneQuery.pop);
    }

    /* ---------- перерисовка ---------- */

    function refresh() {
        const s = api.getSettings();
        const lang = getLang();
        if (lang !== curLang) {
            const first = curLang === null;
            curLang = lang;
            if (!first) rebuildLang();
        }
        document.documentElement.classList.toggle('atmos-lite', !!s.lite);

        /* список сцен изменился (сохранили/удалили/импортировали свою) — перерисовываем сетки */
        const sig = scenesSignature();
        if (sig !== listSig) {
            listSig = sig;
            const pg = nodes.panel?.querySelector('[data-atmos-grid="panel"]');
            if (pg) pg.innerHTML = scenesHtml('panel');
            const popg = nodes.pop?.querySelector('[data-atmos-grid="pop"]');
            if (popg) popg.innerHTML = scenesHtml('pop', 'all');
            const cl = nodes.panel?.querySelector('[data-atmos-custom-list]');
            if (cl) cl.innerHTML = customListHtml();
            applySceneFilter(nodes.panel, sceneQuery.panel);
            applySceneFilter(nodes.pop, sceneQuery.pop);
        }

        if (nodes.teaser) {
            nodes.teaser.classList.toggle('off', !s.enabled);
            const ten = nodes.teaser.querySelector('[data-atmos="enabled"]');
            if (ten) ten.checked = !!s.enabled;
            const curSc = (api.scenes || []).find((x) => x.id === s.scene);
            const now = curSc ? `${curSc.icon || '🌌'} ${curSc.name}` : t('scene_unset');
            const tnow = nodes.teaser.querySelector('[data-atmos-now]');
            if (tnow) tnow.textContent = s.enabled ? now : t('off_now', { now });
            const openBtn = nodes.teaser.querySelector('[data-atmos-open]');
            if (openBtn) openBtn.textContent = t('settings_btn');
        }
        if (nodes.panel) {
            const p = nodes.panel;
            const curSc = (api.scenes || []).find((x) => x.id === s.scene);
            const now = curSc ? `${curSc.icon || '🌌'} ${curSc.name}` : t('scene_unset');
            p.querySelectorAll('.atmos-modal-now').forEach((n) => { n.textContent = s.enabled ? now : t('off_now_lower', { now }); });
            p.classList.toggle('off', !s.enabled);
            const en = p.querySelector('[data-atmos="enabled"]');
            if (en) en.checked = !!s.enabled;
            if (activeTab) setTab(activeTab);

            p.querySelectorAll('[data-atmos-scene]').forEach((chip) => {
                chip.classList.toggle('on', s.enabled && s.scene === chip.dataset.atmosScene);
            });
            p.querySelectorAll('.atmos-custom-row').forEach((row) => {
                row.classList.toggle('on', s.enabled && s.scene === row.dataset.atmosCid);
            });

            for (const sl of SLIDERS) {
                const input = p.querySelector(`[data-atmos-look="${sl.key}"]`);
                const out = p.querySelector(`[data-atmos-out="${sl.key}"]`);
                const v = Number(s.look[sl.key] ?? 0);
                if (input) input.value = String(v);
                if (out) out.textContent = sl.fmt(v);
            }

            for (const key of ['lite', 'autoMood', 'perChat', 'showFab', 'showDayBadge', 'uiSounds', 'debug', 'syncPanel', 'autoCompose', 'parallax', 'interactive', 'dayCycle']) {
                const el = p.querySelector(`[data-atmos="${key}"]`);
                if (el) el.checked = !!s[key];
            }
            const src = p.querySelector('[data-atmos-src]');
            if (src) src.textContent = api.panelNote ? api.panelNote() : '';
            const pos = p.querySelector('[data-atmos="fabPos"]');
            if (pos) pos.value = s.fabPos || 'right';
            const q = p.querySelector('[data-atmos="quality"]');
            if (q) q.value = s.quality || 'auto';

            p.querySelectorAll('[data-atmos-layer]').forEach((b) => {
                b.classList.toggle('on', (s.layer || 'behind') === b.dataset.atmosLayer);
            });
            p.querySelectorAll('[data-atmos-olayer]').forEach((b) => {
                b.classList.toggle('on', (s.overlayLayer || 'above') === b.dataset.atmosOlayer);
            });
            const splitRow = p.querySelector('[data-atmos-split-row]');
            const splitInput = p.querySelector('[data-atmos-split]');
            const splitOut = p.querySelector('[data-atmos-split-out]');
            const splitVal = Math.round(Number(s.overlaySplit ?? 86));
            if (splitInput) splitInput.value = String(splitVal);
            if (splitOut) splitOut.textContent = splitVal + '%';
            if (splitRow) splitRow.classList.toggle('is-dim', s.overlayLayer !== 'split');
        }

        if (nodes.fab) {
            nodes.fab.classList.toggle('hidden', !s.showFab);
            nodes.fab.classList.toggle('on', !!s.enabled && !!s.scene);
            nodes.fab.classList.toggle('left', s.fabPos === 'left');
        }
        if (nodes.pop) {
            nodes.pop.classList.toggle('left', s.fabPos === 'left');
            nodes.mixTab?.classList.toggle('left', s.fabPos === 'left');
            nodes.mixer?.classList.toggle('left', s.fabPos === 'left');
            nodes.pop.querySelectorAll('[data-atmos-scene]').forEach((chip) => {
                chip.classList.toggle('on', s.enabled && s.scene === chip.dataset.atmosScene);
            });
            const cur = (api.scenes || []).find((x) => x.id === s.scene);
            const curBtn = nodes.pop.querySelector('[data-atmos="maker-current"]');
            if (curBtn) {
                if (cur?.custom) {
                    curBtn.disabled = false;
                    curBtn.textContent = t('edit_btn');
                    curBtn.title = t('edit_scene_named', { name: cur.name });
                } else if (cur) {
                    curBtn.disabled = false;
                    curBtn.textContent = t('from_cur_btn');
                    curBtn.title = t('from_cur_title', { name: cur.name });
                } else {
                    curBtn.disabled = true;
                    curBtn.textContent = t('edit_btn');
                    curBtn.title = t('pick_first');
                }
            }
        }
        renderMixers();
        renderDaylight();
        syncScenePanelOffset();
    }

    function refreshScenes() {
        listSig = '';
        refresh();
    }

    return { mountPanel, mountFab, refresh, refreshScenes, togglePop, refreshDaylight: renderDaylight };
}
