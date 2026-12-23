/*
 * Объектный пул для частиц.
 *
 * Вместо Array.from({length: n}, () => make()) при каждом ресайзе и
 * Object.assign(d, make(false)) при респавне — переиспользуем заранее
 * созданные объекты. Меньше мусора для GC, стабильнее FPS.
 *
 * Пример:
 *   const pool = createPool(n, make, reset);
 *   // в кадре:
 *   pool.forEachActive(d => { update(d); draw(d); });
 *   // когда частица улетела за экран:
 *   pool.deactivate(d);
 *   // или рестарт на месте:
 *   pool.activate(d, false);
 */
export function createPool(count, make, reset) {
    const items = [];
    let activeCount = 0;

    for (let i = 0; i < count; i++) {
        const item = make(true);
        item.active = true;
        items.push(item);
        activeCount++;
    }

    return {
        items,
        get count() {
            return activeCount;
        },

        /* Подогнать размер пула под текущий бюджет (изменяется при ресайте). */
        resize(newCount) {
            if (newCount > items.length) {
                for (let i = items.length; i < newCount; i++) {
                    const item = make(true);
                    item.active = true;
                    items.push(item);
                    activeCount++;
                }
            } else if (newCount < items.length) {
                for (let i = newCount; i < items.length; i++) {
                    items[i].active = false;
                }
                activeCount = newCount;
            }
        },

        /* Переинициализировать все активные частицы (например, после ресайза). */
        resetAll(init) {
            for (const item of items) {
                if (item.active) reset(item, init);
            }
        },

        forEachActive(fn) {
            for (const item of items) {
                if (item.active) fn(item);
            }
        },

        deactivate(item) {
            if (item.active) {
                item.active = false;
                activeCount--;
            }
        },

        activate(item, init) {
            if (!item.active) {
                item.active = true;
                reset(item, init);
                activeCount++;
            }
        },
    };
}
