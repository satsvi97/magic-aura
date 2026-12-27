/*
 * Время суток и освещение Magic Aura.
 *
 * Пять фаз: рассвет → день → закат → сумерки → ночь. Час берётся из Scene Panel
 * (часы сессии или текст «утро/вечер/сумерки/ночь»), либо выбирается вручную
 * в плашке времени суток. Движок подсвечивает сцену соответствующим градиентом,
 * а UI показывает фазу, время и источник.
 */

export const DAY_PHASES = [
    {
        id: 'dawn',
        label: 'Рассвет',
        icon: '🌅',
        range: [4.5, 8],
        from: '04:30',
        to: '08:00',
        accent: '#ffb38a',
        hint: 'тёплый розово-золотой свет у горизонта',
    },
    {
        id: 'day',
        label: 'День',
        icon: '☀️',
        range: [8, 17],
        from: '08:00',
        to: '17:00',
        accent: '#ffe2a0',
        hint: 'золотистый дневной свет',
    },
    {
        id: 'sunset',
        label: 'Закат',
        icon: '🌇',
        range: [17, 19.5],
        from: '17:00',
        to: '19:30',
        accent: '#ff9a72',
        hint: 'оранжево-малиновый свет сбоку',
    },
    {
        id: 'dusk',
        label: 'Сумерки',
        icon: '🌆',
        range: [19.5, 22],
        from: '19:30',
        to: '22:00',
        accent: '#b8a0ff',
        hint: 'фиолетово-синий сумрак',
    },
    {
        id: 'night',
        label: 'Ночь',
        icon: '🌙',
        range: [22, 4.5],
        from: '22:00',
        to: '04:30',
        accent: '#9db4ff',
        hint: 'глубокий синий ночной свет',
    },
];

export const DAY_PHASE_BY_ID = new Map(DAY_PHASES.map((p) => [p.id, p]));

/** Нормализует час в диапазон [0, 24). */
export function normHour(hour) {
    if (!Number.isFinite(Number(hour))) return null;
    return ((Number(hour) % 24) + 24) % 24;
}

/** Фаза суток по часу 0–24. */
export function phaseForHour(hour) {
    const h = normHour(hour);
    if (h === null) return null;
    for (const p of DAY_PHASES) {
        const [a, b] = p.range;
        if (a <= b ? h >= a && h < b : h >= a || h < b) return p.id;
    }
    return 'night';
}

/** Фаза по тексту Scene Panel («рассвет», «утро», «вечер», «сумерки», «ночь»…) */
export function phaseFromText(text) {
    const t = String(text ?? '').toLowerCase();
    if (!t) return null;
    if (/ноч|полноч|night|natt|ніч/.test(t)) return 'night';
    if (/рассвет|утр|dawn|morning|gryning|morgon|світанок|ранок/.test(t)) return 'dawn';
    if (/сумерк|dusk|twilight|skymning|сутін/.test(t)) return 'dusk';
    if (/закат|вечер|sunset|evening|solnedgång|kväll|захід|вечір/.test(t)) return 'sunset';
    if (/день|полдень|day|noon|dag/.test(t)) return 'day';
    return null;
}

/** Характерный час для фазы (для ручного выбора и текстовых описаний). */
export function hourForPhase(id) {
    switch (id) {
        case 'dawn': return 6;
        case 'day': return 12.5;
        case 'sunset': return 18.25;
        case 'dusk': return 20.5;
        case 'night': return 23.5;
        default: return null;
    }
}

/** 18.75 → «18:45» */
export function formatHour(hour) {
    const h = normHour(hour);
    if (h === null) return '';
    let hh = Math.floor(h);
    let mm = Math.round((h - hh) * 60);
    if (mm >= 60) {
        hh = (hh + 1) % 24;
        mm = 0;
    }
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}
