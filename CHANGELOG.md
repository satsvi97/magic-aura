# Changelog

## 0.20.0 — оверлей «разделить»: верх над интерфейсом, низ под ним

- **Новый режим оверлея «разделить».** Раньше рамка сцены (ветки, листья, иней) была либо целиком поверх интерфейса, либо целиком под чатом. Теперь третий вариант: выше линии раздела она остаётся над UI, ниже — уходит под него, поэтому плашка ввода больше не перекрыта, а декор по краям экрана виден.
- **Как сделано:** тот же набор слоёв строится в двух контейнерах — `#atmos-overlay` (z-index 2400) и `#atmos-overlay-under` (z-index 26); оба режутся по `--atmos-split`, поэтому на стыке картинка выглядит цельной.
- **Ползунок «линия раздела оверлея»** (20–98%, по умолчанию 86%) в настройках: двигается на лету, значение хранится в `overlaySplit`. В режимах «поверх всего» / «под чатом» ползунок приглушён.
- Прозрачность, blend-режим и маски слоёв синхронизированы между половинками; мобильная портретная раскладка рамки тоже работает.
- **Проверено в браузере:** режимы above / behind / split, клипы `inset(… 30%)` и `inset(70% …)`, сохранение линии после перезагрузки, 1440 и 375 px.

## 0.19.2 — UI-звуки на грани слышимости

- Все четыре UI-звука стали заметно тише: открытие `0.6 → 0.28`, закрытие `0.55 → 0.22`, выбор сцены `0.4 → 0.2`, смена фазы `0.55 → 0.25`. Теперь это лёгкое послевкусие, а не уведомления; порядок звуков и общий выключатель/мастер-громкость не менялись.
- **Проверено:** 28/28 PASS, ошибок нет.

## 0.19.1 — тише и мягче звук выбора сцены

- **Звук выбора сцены** заменён с калимбы (`kalimba-notification.ogg`) на **Soft Notification** — два мягких приглушённых тона с тёплым хвостом; громкость снижена (gain 0.4 вместо 0.65). Открытие поповера остаётся Soft Notification (0.6), закрытие — Message Pop, смена фазы — Glass Ping.
- Неиспользуемый `sounds/ui-kalimba.ogg` удалён, список в `CREDITS.md` обновлён.
- **Проверено в headless ST 1.20.1:** 28/28 PASS, 14 аудиофайлов с HTTP 200, ошибок нет.

## 0.19.0 — живые звуки: лес, дождь, очаг, таверна, колокольчики и UI

- **11 новых сэмплов в библиотеке (всего 24 звука):** 13 синтезированных + 11 CC0-файлов в `sounds/` (3,4 МБ).
  - Долгие атмосферы: **Лесные птицы** (лесной эмбиенс, 44,7 с, бесшовный), **Мягкий дождь** (88,6 с), **Треск очага** (7,7 с), **Тавернная мелодия** (61,9 с).
  - Перезвоны: **Ветряные колокольчики**, **Музыкальная шкатулка (сэмпл)**, **Челеста**, **Сияющие колокольчики**, **Поющая чаша**, **Колокольчик двери**, **Светлый колокол** — короткие вставки с случайными паузами (9–56 с), а не назойливые циклы.
- **Звуки сцен:** в первую очередь **Магнолия** (лесные птицы, ветряные колокольчики, дверной колокольчик, челеста, гомон и хрустальные нотки) и **Лесная романтика** (лесные птицы, ветряные колокольчики, ветер, сверчки, челеста); также обновлены «Искусство», «Музыка», «Воздушная гимнастика», «Фигурное катание», «Просто таверна» (очаг + тавернная мелодия) и «БДСМ». Живые сэмплы добавлены и старым сценам: лес, сад, камин, дождь, сакура, романтика, воспоминания, северное сияние, день рождения, красные фонарики, театр, луна-парк, маскарад, цирк.
- **UI-звуки:** 4 мягких колокольчика Qvantor на открытие/закрытие поповера, выбор сцены и смену фазы. Новая галочка **«Звуки интерфейса — мягкие колокольчики»** (по умолчанию вкл), общий выключатель звука и мастер-громкость на них действуют; API `MagicAura.playUiSound(name)` и `getSoundState().uiSounds`.
- **Движок:** рядом с `SYNTHS` появились `SAMPLE_SOUNDS`/`UI_SAMPLES`: загрузка и кэш `AudioBuffer`, `loop` и `interval`, плавный fade, учёт громкости из микшера, `sampleLayers` в состоянии.
- **Лицензии:** источники и авторы CC0 перечислены в `CREDITS.md`.
- **Проверено в headless ST 1.20.1:** 28/28 PASS — 24 звука в каталоге, 22 сцены с новыми sample-слоями (все декодированы и активны), 15 аудиофайлов с HTTP 200, 4 UI-звука по реальным кликам, переключатель `uiSounds`, ошибок консоли/HTTP нет.

## 0.18.0 — Магнолия, лесная романтика, искусство, музыка, гимнастика, лёд, таверна и БДСМ

- **Восемь новых сцен с рамками-оверлеями** (у каждой пара `pc` / `phone`, всего 58 сцен):
  - `magnolia` — «Городок Магнолия»: цветущий городок, гирлянды и флажки, лепестки магнолии, бабочки, тёплые блики.
  - `forest_romance` — «Лесная романтика»: солнечная лесная поляна, ветви и трава, светлячки, листья, бабочки, пыль в лучах.
  - `draw` — «Искусство»: деревянная рамка с кистями, тёплая мастерская, лучи и пыль в свете.
  - `music` — «Музыка»: скрипка, арфа и клавиши, бархатный сумрак, боке и мерцание.
  - `up` — «Воздушная гимнастика»: красные и белые полотна, софиты, боке и пыль в лучах.
  - `ice` — «Фигурное катание»: морозная рамка, снег, ледяное боке, сияние и холодная дымка.
  - `taverna` — «Просто таверна»: деревянная рамка с фонарями, угольки, дымок, тёплые искры.
  - `bdsm` — «БДСМ»: тёмная винно-чёрная рамка с цепями, дым, багровый пульс, угольки и сердцебиение (18+).
- **Рамки**: новые `overlay-{magnolia,forest,draw,music,up,ice,taverna,bdsm}-{pc,phone}.webp` (1920×1080 / 1080×1920) через общий механизм `ORIENT_OVERLAYS`, CSS-переменные и поворот портретных версий; подписи добавлены в `getCatalog().overlays`.
- **Автодетект по Scene Panel**: русские, украинские, английские и шведские ключевые слова; «таверна»/«трактир» теперь ведут в `taverna` (раньше — в `candle`), при этом «лес» и «романтика» остаются у старых `forest`/`romance`, а «лесная романтика» / «романтический лес» — у новой сцены.
- **Звуки**: у сцен свои наборы из существующей библиотеки — музыкальная шкатулка, колокольчики, сверчки, ветер, огонь, гул толпы, часы, сердцебиение.
- **Исправлено**: `VERSION` в `index.js` синхронизирован с `manifest.json` (0.18.0); до этого после 0.17.2 внутри оставалось 0.17.1.
- **Проверено в headless ST 1.20.1:** 58 сцен в каталоге, 8 новых сцен + подписи/звуки, загрузка pc/phone-рамок (включая 390×844), автодетект новых тем и регрессии старых сцен (`лес`, `романтика`, `кабинет`), ошибок 0.

## 0.17.2 — исправления времени суток

- **Ручная фаза при выключенных «сутках по часам» теперь реально освещает сцену.** Раньше состояние и плашка считали свет активным, а движок выходил по `!dayCycle` и не включал слой/свечение. Теперь `engine.setHour(hour, force)` получает признак ручного выбора и применяет фазу независимо от `dayCycle`.
- **Распознаются украинские и шведские текстовые фазы из чипов Scene Panel:** `світанок`, `захід`, `gryning`, `dag`, `solnedgång` (и `skymning` для сумерек).

## 0.17.1 — совместимость со Scene Panel

- **Плавающая карточка Scene Panel больше не перекрывает Magic Aura.** В правом нижнем углу у Scene Panel `z-index: 4000` и она закрывала облачко, плашку времени, меню, микшер и панель фаз Aura (`z-index: 3002`). Теперь при видимой плавающей карточке Scene Panel правые элементы Magic Aura автоматически сдвигаются левее на её ширину + зазор (CSS-переменная `--atmos-sp-shift`, пересчёт при движении/ресайзе), а когда карточка скрыта или находится в стороне — возвращаются на место. При позиции кнопки «слева» сдвиг не нужен и не применяется.
- **Проверена связка со Scene Panel 0.14.1 / 0.15.0 в ST 1.20.1:** галочка «✨ фон сцены (Magic Aura)» включает синхронизацию, поля сцены → сцена и слои Aura, «утро» в тексте → рассвет, `+час` в Scene Panel (18:00) → закат и часы Aura, сброс сцены → возврат прежней сцены, ошибок 0.

## 0.17.0 — Время суток и освещение

- **Плашка времени суток у кнопки в углу**: `🌅 Рассвет`, `☀️ День`, `🌇 Закат`, `🌆 Сумерки`, `🌙 Ночь` + время (`06:10`) или «вручную». Плашка подсвечивается цветом фазы, а при отсутствии данных показывает «Время суток · не задано» и всё равно открывает панель выбора.
- **Панель фаз по клику на плашку**: пять кнопок с диапазонами (Рассвет 04:30–08:00, День 08:00–17:00, Закат 17:00–19:30, Сумерки 19:30–22:00, Ночь 22:00–04:30), строка «сейчас» с источником (Scene Panel · часы сессии / по описанию сцены / выбрано вручную) и кнопка **«🔄 Авто — по Scene Panel»**. Ручной выбор сохраняется в `dayPhase` и возвращается к авто по кнопке.
- **Авто-отслеживание**: точные часы Scene Panel (`clockSet`, `sessionHour/sessionMinute`) или текст `timeOfDay` («утро», «вечер», «сумерки», «ночь»…). Время теперь обновляется даже при выключенной синхронизации сцен, чтобы плашка и свет не застывали.
- **Фазовое освещение**: пять градиентных слоёв внутри `.atmos-day` — тёплый розово-золотой рассвет у горизонта, золотистый день, оранжево-малиновый закат, фиолетово-синие сумерки и холодная ночь с лунной дымкой; плавный переход 2.8 с. Старый часовой тинт оставлен для плавности между часами.
- **В настройках расширения** — блок «🌗 Время суток и освещение» (доступен на телефоне, где плашка скрыта) и чекбокс «Плашка времени суток на экране» (`showDayBadge`).
- **API и каталог**: `MagicAura.getTimeState()`, `MagicAura.setDayPhase(id)`, поля `time`/`dayPhase`/`showDayBadge` в `getState()`, список `daylight` в `getCatalog()`.
- **Проверено в headless (ST 1.20.1):** 5 фаз по часам (06:10, 12:30, 18:15, 20:45, 23:40), 5 текстовых источников, ручной выбор и возврат в авто, панель настроек, выключение суток, чекбокс плашки, скрытие на мобильном; ошибок 0, состояние Scene Panel восстановлено.

## 0.16.1 — сброс Scene Panel возвращает прежний фон

- Magic Aura запоминает сцену, которая была до того, как Scene Panel начала управлять фоном, и при сбросе/очистке панели возвращает её; если до панели сцены не было — фон мягко гаснет (`applyScene(null)`, CSS-переход 0.5 с).
- Ручной выбор сцены, `/aura`, смена чата и выключение синхронизации сбрасывают сохранённую «до-панельную» сцену.
- `panelNoteText()` показывает итоговую авто-композицию и учитывает `mood` в строке источника.

## 0.16.0 — каталог слоёв, авто-сборка и точный детект Scene Panel

- **Публичный каталог (`src/catalog.js`):** `MagicAura.getCatalog()`, `MagicAura.describeScene(id)`, `getState().composition` — сцена раскладывается на небо, оверлеи, эффекты (подписи/иконки/группы/`keywords`), грейд и звуки. `getCatalog()` отдаёт все сцены (включая пользовательские), 54 эффекта, оверлеи, звуки и группы.
- **Авто-сборка слоёв (`src/compose.js`):** настройка `autoCompose` (вкл. по умолчанию) и чекбокс «Авто-сборка слоёв по Scene Panel». Базовая сцена дополняется тематическими оверлеями/звуками/эффектами (`карнавал/цирк`, `луна-парк`, `театр`, `маскарад`, `адская девочка`) и отдельными эффектами по словам (фейерверк/салют, конфетти, дождь/гроза/снег/туман, сияние, фонарики, сердечки, бабочки, светлячки, вороны, метеоры, боке, дым, лепестки). Композиция эфемерна и не сохраняется в `customScenes`; явное `аура=…` остаётся ручным пресетом.
- **Точный детект (`src/scenes.js`, `src/scenepanel.js`):** токен-безопасный матчер ключевых слов с окончаниями и фразами-основами, скоринг всех сцен по полям с весами (место 1.25, тон 1.0, доп. поля 0.9, время 0.55), сильная погода (включая `шторм` и `море + шторм → seastorm`), fallback времени и нейтральной погоды, приоритеты специфичных сцен, `desert + ночь → desert_night`. Исправлены ложные срабатывания (`лестница`, `кровать`, `балкон`, `балет`, `вокзал`) и конфликты сцен (`луна-парк`, `театр + вечер`, `готический замок`, `тёмный дворецкий`, `античный храм`, `киберпанк-город`, `болото + ночь` и др.).
- **Звук:** `soundUiState()` учитывает активную авто-композицию; `panelNoteText()` показывает итоговую композицию.

## 0.15.0 — Звук и микшер

- **13 встроенных атмосфер** на Web Audio API — без mp3 и лицензий, всё синтезируется в браузере:
  - *Погода*: Дождь, Гроза, Ветер, Вьюга;
  - *Природа*: Костёр, Прибой, Сверчки;
  - *Атмосфера*: Гул зала, Часы, Сердцебиение;
  - *Музыка*: Музыкальная шкатулка, Карусель, Колокольчики.
- **Вкладка «Звук» в мейкере**: плитки по группам, активные звуки сцены с индивидуальной громкостью (до 8 звуков), кнопка «↺ Сбросить звуки». Звук черновика сразу слышен в живом предпросмотре. `sounds` сохраняются в своих сценах, импорте/экспорте JSON и санитайзере.
- **Микшер в обычном меню**: слева от списка сцен — вкладка **«🎚 Звук»** с бейджем количества активных звуков. Открывает панель-микшер: активные звуки текущей сцены с ползунками громкости, общая громкость и кнопка 🔊/🔇. Тот же микшер есть в панели настроек расширения (доступен на телефоне, где поповер скрыт).
- **Звук у сцен:** «Театр» — гул зала и часы; «Луна-парк» — шкатулка, сверчки, колокольчики; «Венецианский маскарад» — колокольчики, гул зала, часы; «Цирк» — карусель и гул зала. Громкость, выставленная в микшере, запоминается отдельно для каждой сцены (`soundMix`).
- **Плавно и по-браузерному:** звук включается после первого клика/касания (autoplay policy), слои плавно появляются (1.6 с) и затухают, общий выключатель сохраняется в настройках. Задел под музыку уже есть: группа «Музыка» и формат `sounds` в сцене.
- **Проверено в headless:** реальный клик → `AudioContext: running`, у «Театра» звучат `crowd`+`clock` (level > 0); микшер 40%→80% и мастер 60%; mute/unmute; смена сцены сохраняет громкость; мейкер — 13 плиток в 4 группах, добавление `rain`+`fire`, сброс, round-trip `sounds`; ошибок 0, FPS 61.

## 0.14.0 — Театр, Луна-парк, Венецианский маскарад и Цирк

- **4 новые рамки-оверлея** — из PNG `teatr`, `lunapark`, `maskarad` и `circus` (`cirus_pc.png` / `circus_phone.png`): сохранены как WebP с альфа-каналом, 1920×1080 для ПК и 1080×1920 для телефона; в портрете берётся телефонный файл без поворота, размер 160–490 КБ.
  - **Театр** — красный бархатный занавес с золотой бахромой и софиты.
  - **Луна-парк** — ночное небо, гирлянды лампочек и праздничные флажки.
  - **Венецианский маскарад** — золотое барокко и павлиньи перья по углам.
  - **Цирк** — красно-белый полосатый шатёр с флажками.
- **4 новые сцены (всего 50):**
  - `teatr` «Театр» 🎭 — тёплые лучи софитов, пыль в свете, боке, золотые искры и лёгкий туман у сцены;
  - `lunapark` «Луна-парк» 🎡 — тёплые боке, светлячки, редкий салют и пылинки в ночном воздухе;
  - `maskarad` «Венецианский маскарад» 🦚 — изумрудно-золотые боке, пыль в свете, мерцание, павлиньи «глаза» в темноте и мягкий пульс света;
  - `circus` «Цирк» 🎪 — конфетти, тёплые боке, софиты, пульс света и дымок на арене.
- Мейкер: новые небеса и рамки добавлены в плитки (44 неба, 35 оверлеев-плиток включая «нет» и морозную рамку).
- **Проверено в headless:** 50 сцен, у всех четырёх новые рамки `overlay-*` (pc/phone) грузятся с альфа-каналом, 100% вьюпорта, без поворота; FPS 61 на десктопе и телефоне, ошибок 0.

## 0.13.0 — «Адская девочка»: ликорис и голубые огоньки

- **Новая сцена «Адская девочка» (`youkai`)** — японская демонология и ёкаи: тёмные деревянные врата с синтоистской верёвкой и бумажными сидэ, красные ликорисы (хиганбана) по углам, багровое свечение. Рамка `overlay-lyckoris` — из новых PNG `lyckoris_pc.png` / `lyckoris_phone.png`, сжата в WebP 1920×1080 / 1080×1920; в портрете берётся телефонный файл (без поворота).
- **Новый эффект `onibi` («Огоньки ёкаев»)** — на авторском GIF `overlays/onibi.gif` (640×360, 30 кадров × 100 мс = 3 с, зациклен): призрачные голубые огоньки-спирали (ониби / хито-дама). Кадры декодируются через `ImageDecoder` и заранее очищаются: тёмно-синий фон GIF отсекается по яркости (levels) и режимом `screen`, поэтому прямоугольника/чёрного фона не видно; края, включая обрезанный верх, растворяются мягкой эллиптической маской. Огоньки уменьшены (0.14 от меньшей стороны экрана), непрозрачность по умолчанию 80%. Одновременно видны до 3 разных огоньков — разного размера, развёрнутые в разные стороны, с разной скоростью анимации и фазой; не летают: плавно появляются (24% жизни), анимируются и мерцают на месте, плавно тают, затем возникают в других случайных местах. Прокрутка GIF ускорена в 1.35 раза (цикл ~2.2 с), появление чаще и короче: пауза 1.2 с, жизнь огонька 4.6 с. Параметры: размер, количество одновременно, скорость анимации, пауза между появлениями, длительность огонька, непрозрачность; есть в группе «Магия» в мейкере. Исходный `onibi.png` лежит рядом как исходник (в git не тянем).
- **Состав сцены:** несколько GIF-огоньков ёкая, сине-фиолетовый туман и дымка у земли, тёмный дым, падающие алые лепестки (ликорис), голубые искры и пылинки, редкие красные глаза в темноте; грейд с багровым налётом.
- **Проверено:** 46 сцен; desktop 1600×900 и mobile 390×844 — рамка `overlay-lyckoris` (pc/phone), 100% вьюпорта, огонёк появляется/исчезает в разных местах, кадры GIF меняются (анимация идёт), FPS 61 на десктопе и телефоне, ошибок 0.

## 0.12.0 — Мейкер 2.0: вкладки, плитки и частицы

- **Мейкер сцены переделан:** окно стало шире (до 840 px на ПК, справа от чата, живой предпросмотр сохраняется) и получило три вкладки — **«Сцена»**, **«Эффекты»**, **«Свои»**.
- **«Сцена»:** название, иконка и ключевые слова; небо — 40 кликабельных карточек с готовым градиентом; доп. слой — 5 плиток-иконок; оверлей-рамка — галерея из 30 миниатюр реальных рамок; грейд и ползунки на месте. Вместо длинных `<select>` — визуальные карточки.
- **«Эффекты»:** слева — колонка **«В сцене (N/14)»** с карточками эффектов: иконка, название, ↑↓✕, интенсивность и параметры; справа — библиотека из 53 плиток по 9 группам с аккордеонами и счётчиками. Группы с активными эффектами открываются сами.
- **Счётчик количества на плитках:** после первого клика под названием эффекта появляется **«− N +»** — плюс добавляет ещё одну копию, минус убирает одну; при нуле счётчик исчезает.
- **«Свои»:** список сохранённых сцен с иконками и кнопками «✎ Редактировать» / «⧉ Взять за основу».
- **Перетаскивание окна:** на ПК окно можно тянуть за шапку (курсор-«лапка»), позиция ограничивается пределами экрана и сохраняется на время сессии; на телефоне шторка остаётся на месте.
- **Сбросы по вкладкам:** «↺ Сбросить сцену» — сбрасывает название, иконку, ключи, небо, доп. слой, рамку и грейд, эффекты не трогает; «↺ Сбросить эффекты» — убирает все слои, настройки сцены остаются. Результат пишется в строку статуса.
- **16 режимов наложения рамки:** normal, multiply, screen, overlay, soft-light, hard-light, lighten, darken, color-dodge, color-burn, difference, exclusion, hue, saturation, color, luminosity. Выбираются во вкладке «Сцена», сохраняются в своих сценах и проходят валидацию.
- **Пояснение «Доп. слой»:** в интерфейсе добавлена подсказка, что это статичный свет поверх неба (луна, свечение горизонта, тёплый ореол), а не частицы и не эффекты.
- **Фон и футер как в Scene Panel:** на карточке мейкера — анимированная звёздная пыль (30 с, отключается при prefers-reduced-motion); внизу — подпись `by ✦ Selena's Tavern ✦` по центру и версия `v0.12.0` справа.
- **Телефон:** нижняя шторка до 92dvh, плитки в 3 колонки, библиотека под «В сцене».
- **Проверено в headless:** 3 вкладки, 40 небес, 30 рамок, 53 плитки, счётчик 1→2→1→0, сбросы вкладок не задевают друг друга, `multiply` реально применяется к оверлею (16 режимов), окно перетаскивается за шапку, «Свои», подпись/версия, частицы, ноль ошибок в консоли.

## 0.11.0 — 9 новых рамок, 7 сцен и 4 эффекта

- **9 новых рамок-оверлеев** (у каждой своя пара файлов `pc` / `phone`, сжаты в WebP 1920×1080 / 1080×1920): `fog` (туман), `intim` (отпечаток ладони в стиле старого кино), `bloodmoon` (кровавая луна), `boloto` (ведьминское болото), `death` (белая дымка), `psycho` (тёмная виньетка), `ruine` (паутина и пыль), `postapocalipse` (постапокалипсис), `rococo` (бал-рококо). В портрете показывается телефонный файл, без поворота на 90°.
- **Рамки к существующим сценам:** `fog` — `overlay-fog` (normal, 0.8); `cloudy` — `overlay-fog` (normal, 0.65); `passion` («Интим») — `overlay-intim` (normal, 0.85).
- **7 новых сцен-пресетов:**
  - «Кровавая луна» (`bloodmoon`) — багровая луна, мёртвые ветви, вороны и кровавый дождь;
  - «Ведьмино болото» (`boloto`) — туман, светлячки, болотные огни, дым;
  - «Смерть» (`death`) — белая дымка, восходящая пыльца, искры и тонкие трещинки по краям;
  - «Безумие» (`psycho`) — тёмная виньетка, редкие быстрые каракули и царапины, плывущий дым, пульс;
  - «Руины» (`ruine`) — паутина, пыль, пепел, вороны;
  - «Постапокалипсис» (`postapocalipse`) — пепел, дым, пыльная буря, угли;
  - «Бал · Рококо» (`rococo`) — золотые портьеры, боке, свечение, пылинки и лучи.
- **6 новых эффектов (доступны и в мейкере):** `bloodrain` — Кровавый дождь; `ascend` — Восходящие искры (медленная полупрозрачная пыльца + редкие искры); `scrawl` — Каракули 2.0 (быстрые вспышки ~0.14–0.42 с, теперь чаще и с перекосом к краям/углам, иногда сразу пара; шесть типов: спираль, пучок царапин, зигзаг, клубок, зачёркивание, длинный росчерк); `cracks` — Трещинки (тонкие ветвящиеся трещины от кромки); `coldgrade` — Холодный монохром (полноэкранный `backdrop-filter`: чат, картинки и интерфейс под рамкой становятся чёрно-белыми с синеватым подтоном; z-index следует за слоем эффектов — на «поверх чата» это 2399 под оверлеем, на «только фон» — 26 за чатом); `tunnel` — Туннельное зрение (тёмные края медленно сжимаются/разжимаются в ритме сердцебиения «луб-дуб», центр остаётся читаемым). Все с параметрами в `EFFECT_META`; новые небеса, рамки и эффекты добавлены в списки мейкера.
- **«Безумие»:** каракули 2.0 (чаще ~раз в 2–3.5 с, с перекосом к краям, иногда парой), пульсирующее туннельное зрение, глаза, тёмный дым, пульс, пылинки и виньетка. `glitch` и CRT-развёртка убраны как слишком «технологичные». **В «Смерти»** включён `coldgrade`: на слое «поверх чата» вся картинка становится холодным монохромом, белая дымка-оверлей остаётся сверху.
- **Проверено:** 45 сцен в панели; все 9 новых рамок на десктопе 1600×900 и телефоне 390×844 (правильные pc/phone файлы, совпадение с вьюпортом), ноль ошибок в консоли; `scrawl` (6 типов) и `tunnel` работают, `cracks` / `ascend` / `bloodrain` рисуются; `coldgrade` на «поверх чата» (z 2399 под оверлеем 2400) и «только фон» (z 26), исчезает при уходе со сцены, FPS 61 на десктопе.

## 0.10.0 — мейкер сцен, новые эффекты и пресеты

- **Лицензия:** проект переведён с MIT на **CC BY-NC-ND 4.0** (атрибуция, только некоммерческое использование, без производных — см. `LICENSE` и README). Код, графика и звук теперь под одной лицензией. Уже опубликованные версии (0.1.0–0.9.0) остаются под MIT: выданные права отозвать нельзя, новая лицензия действует с 0.10.0.

- **Мейкер сцен:** в панели появился блок «Мои сцены» с кнопками «＋ Собрать сцену», «⧉ из текущей» и «⤒ импорт».
  В диалоге собирается своя сцена по слоям: название, иконка, ключевые слова, небо (25 вариантов),
  доп. слой (луна / свечение горизонта / тёплый ореол), оверлей-рамка (13 вариантов + режим), затемнение и цветовой налёт,
  затем до 14 слоёв эффектов с интенсивностью и настройкой параметров каждого (цвет, диапазоны, списки, галочки).
- **Живой предпросмотр:** пока диалог открыт, черновик рисуется на фоне под id `custom_preview`; «Отмена» возвращает
  прежнюю сцену, настройки при этом не меняются.
- **Свои сцены** хранятся в `settings.customScenes`, регистрируются в общем списке `SCENES`/`SCENE_BY_ID` и работают
  как готовые: `/aura`, Scene Panel (`aura=…`), «Реагировать на текст», сцена на чат, чипы в панели и поповере.
  В «Моих сценах» — выбор, редактирование (✎), копирование JSON в буфер (⤓) и удаление (✕). Импорт принимает JSON сцены или массив.
- **Иконка из списка:** в мейкере вместо ручного ввода — кнопка с выпадающей палитрой из 125 эмодзи
  по категориям (погода, природа, уют, магия, настроение, праздник, знаки и звери) плюс поле «или свой символ».
- **Поповер у кнопки в углу:** показывает все сцены (встроенные и свои), у своих есть ✎ для редактирования,
  а внизу — кнопки «＋ Новая сцена» и «✎ Редактировать» / «⧉ Из текущей».
- **Окно не мешает предпросмотру:** мейкер закреплён справа (на телефоне — нижняя шторка), фон больше
  не затемняется и не размывается, сцена и чат видны полностью; клики мимо окна проходят в страницу.
  Кнопка «👁 Свернуть» в шапке (удобная и на телефоне) оставляет маленькую плашку «⤢ Развернуть»,
  чтобы целиком видеть результат.
- **Сброс настроек** больше не удаляет свои сцены.
- **7 новых эффектов в мейкере:** `fireworks` — Салют (ракеты снизу и цветные вспышки, `blend: lighter`), `butterflies` — Бабочки (порхают, крылья хлопают), `smoke` — Дым (мягкие клубы поднимаются и тают), `rune` — Магический круг (вращающиеся кольца, деления и знаки), `sparks` — Электроискры (быстрые разряды и дуги по краям кадра), `duststorm` — Песчаная буря (пыльные пелены и косые струи песка) и `lanterns` — Фонарики (качаются на ветру, светятся и роняют бахрому). Каждый со своими параметрами (цвет/цвета, количество, размер, скорость, непрозрачность и т.д.), считается через общий бюджет частиц и не грузит FPS. Подключены в `src/scenes.js`, описаны в `EFFECT_META` (`src/maker.js`).
- **Бабочки — из твоих гифок:** `butterflies` больше не рисует крылья кодом, а проигрывает кадры из `img/butterfly-a` (анфас, 10 кадров) и `img/butterfly-b` (в профиль, 31 кадр). Кадры нарезаны из `img/butterbly.gif` и `img/butterbly2.gif` с прозрачным фоном и общим кадром, чтобы анимация не дрожала; у каждой бабочки своя скорость и фаза, профиль разворачивается по курсу.
- **«Поленья» (`logs`) удалены** — по просьбе заказчицы эффект убран из `scenes.js` и из мейкера, файл `src/effects/logs.js` больше не нужен.
- **7 готовых пресетов со своими рамками-оверлеями:** «Красные фонарики» (`china`), «Космос» (`space`), «Киберпанк» (`cyber`), «Готика» (`gothic`), «Алиса» (`alice`), «Тёмный дворецкий» (`kuro`), «Античность» (`antiq`). У каждой рамки два файла — широкий и портретный; CSS выбирает нужный по ориентации и не разворачивает портретный на 90°. Картинки сжаты до 1920×1080 / 1080×1920.
- **Новые эффекты для пресетов:** `lanterns` — красные китайские фонарики (свечение, рёбра, бахрома), `roses` — тёмно-красные лепестки и целые розы, `cards` — игральные карты с мастями (♥ ♦ ♣ ♠), `nebula` — плывущие цветные туманности, `scanlines` — CRT-развёртка с ползущей полосой и редкими глюками.
- Окно мейкера: `src/maker.js` + стили `#atmos-maker` в `style.css`.

## 0.9.0 — рамки-оверлеи, оптимизация и совместимость с Selena's Hub

- **Selena's Hub:** включены изменения 0.8.2–0.8.5 из upstream (hub.js, регистрация Magic Aura в хабе, настройки открываются в hub-панели).
- **Пул частиц:** дождь, снег, град, магические трассы и духи переиспользуют объекты вместо постоянного создания — меньше мусора для GC, стабильнее FPS.
- **Дросселинг ввода:** параллакс мыши обновляется не чаще одного раза за кадр (~60 Гц); ресайз имеет trailing debounce.
- **Новый эффект:** `confetti` (цветные бумажные квадратики).
- **Новые сцены:** `frost_night` (Морозная ночь), `birthday_party` (Праздник).
- **Конфетти:** падает медленно и плавно — малая гравитация, ограниченная скорость, покачивание, медленное вращение и переворот листочков.
- **Оверлей «Морозная ночь»:** морозная рамка из `overlays/frost-frame.webp` (WebP вместо 7.7 МБ PNG — 0.5 МБ), отдельный слой `#atmos-overlay` поверх чата (`pointer-events:none`), opacity 0.34 + `mix-blend-mode: screen` (мягкое свечение вместо белой пелены), не зависит от ползунка «Фон сцены», растягивается на весь экран (в т.ч. портрет телефона и маленькие экраны).
- **Ветки инея (эффект `frost`) удалены:** в сцене «Морозная ночь» осталась только мягкая рамка инея + снег, звёзды и пылинки. (Канва `scene.overlayFx` в движке осталась на будущее.)
- **Ресайз:** убраны жёсткие полы 360×640 — на экранах 320×568 и в ландшафте телефона слои совпадают с вьюпортом.
- **Пак рамок-оверлеев (13 сцен, 14 WebP):** PNG из `magic-aura/overlays/` сконвертированы в WebP 1920×1080 (32 КБ–1.1 МБ) — `overlay-*.webp` + `frost-frame.webp`. Подключены к сценам: `storm` (молния), `rainy` (дождь на стекле), `seastorm` (щупальца: отдельный десктопный `overlay-seastorm.webp` и телефонный портретный `overlay-seastorm-mobile.webp`, переключение по ориентации через CSS-переменную, портретный не разворачивается), `deep` (подводный), `desert` / `desert_night` (дюны), `autumn` (осенние листья), `sakura` (лепестки), `arcane` (рамка-вихрь `overlay-portal.webp`, вместо рун), `romance` (новая — пузырьки/боке), `memory` (сепия), `horror` (тёмная виньетка), `frost_night` (иней). У каждой рамки своя `opacity` и `blend`: `screen` для светящихся, `normal` для листьев, лепестков и «ужаса».
- **Отдельный переключатель слоя оверлея:** в настройках рядом с «Эффекты» появился блок «Оверлей» — «поверх всего» (по умолчанию) или «под чатом» (`settings.overlayLayer`, `engine.setOverlayLayer`; класс `#atmos-overlay.behind` с z-index 26). Не зависит от слоя эффектов — рамка может быть под чатом, даже если частицы поверх, и наоборот.
- **Настройка «Прозрачность оверлея»:** отдельный слайдер в панели расширения (`look.overlay`, 0–100%, по умолчанию 100%) — множитель к общей прозрачности, влияет только на рамки-оверлеи.
- **Оверлей на узких окнах:** при портретной ориентации (aspect-ratio ≤ 1, включая узкое окно браузера и телефон) слой рамки разворачивается на 90° (`--atmos-w/h` из движка) и заполняет вьюпорт — без сильного горизонтального сплющивания; в горизонтальной ориентации остаётся как было. Проверено: 520×900, 390×844 (иней, листья, сакура, магия, глубина) и 844×390.
- **Портал и сцена «Магический портал» удалены:** эффект `portal` и `arcane_portal` убраны по просьбе заказчицы; рамка-портал `overlay-portal.webp` переехала в сцену «Магия» (`arcane`) вместо рамки-рун `overlay-arcane.webp` (файл удалён).

## 0.8.1 — quieter water over the text

- **The front swell is more transparent over the chat:** opacity 0.55 → 0.42 and the crest light on its
  upper edge is softer, so a wave crossing long messages no longer washes the text out. It still reads
  as water and keeps fading out towards the input box.

## 0.8.0 — fallen tide

- **New scene «Падший прилив» (`seastorm`):** dark green-teal sea storm — layered swells at the
  bottom, broken foam on the crests, glints on the water, a glowing horizon, green rain and lightning,
  and three tentacles forever rising out of the corners with a pale teal rim.
- **New effects:** `sea` (waves, foam, glints) and `tentacles` — both can be used in your own scenes
  from `scenes.js`. They are path-based, not particle-based: cheaper than rain, so they stay on
  phones and in Lite.
- **The front swell goes over the chat:** the nearest wave is drawn on a separate canvas above the text,
  more transparent, and fades out downwards so both text and the input box stay readable; the two
  distant swells stay behind the chat. The canvas is only the bottom 42% of the screen, so the extra
  layer costs about 0.3 ms a frame.
- Tentacles are smaller (a bit smaller still on phones) and have tiny suckers along the axis.
- Waves travel the way the wind blows: downwind to the right, in the same direction as the rain —
  no more swell flowing against the storm. The two right-hand tentacles start further outside the
  frame and come in diagonally, so no straight canvas cut hangs in the corner.
- Waves are smoother: 44 points plus midpoint smoothing instead of 26 hard segments.
- Lite/coarse: no foam, fewer glints, dimmer rims — waves and tentacles stay, the scene keeps its look.

## 0.7.3 — fire kept where fire belongs

- **Campfire and Fireplace no longer wash out the screen:** the glow is much smaller, moved to the
  very bottom of the frame and dimmed (the “above chat” layer stays readable).
- The fire skies themselves are darker and deeper — no more orange haze over the whole UI.

## 0.7.2 — calmer fire, wetter glass, memories

- **Campfire:** much softer and darker — deeper red-orange, lower light, smaller core, lower on the
  screen. It no longer washes out the text when particles are above the chat.
- **Intimate:** condensation drops are visible now — bigger, brighter highlights, longer trails, more
  of them moving.
- **Horror:** cold gothic blue added to the sky and grade, scene darker, the cold light from above is
  bluer; the tiny red dots are a bit brighter.
- **New scene «Воспоминания» (Memory):** faded sepia light, soft film light leaks, slow dust and
  warm motes — for flashbacks and nostalgic moments.

## 0.7.1 — finishing touches by the fire

- **Fireplace:** the logs are gone — only the fire light, the flickering core and embers remain.
- **Candlelit Room:** the point light is smaller (it is a candle, not a bonfire) and moved to the
  lower left corner.
- **Romance:** the sakura petals are replaced with small glowing hearts rising slowly, plus fine dust —
  no season-specific look.
- **Intimate** (renamed from “Crimson Evening”): added very faint condensation droplets on the glass;
  the kind of steamed-up window from old films. Kept deliberately subtle so it never competes with text.
- **Horror:** the eyes are now two tiny dark-red dots that appear in random places, and the whole
  scene is a notch darker.

## 0.7.0 — quality profiles, fireplace, romance and horror

**Performance**
- **Quality profiles:** `auto` / high / medium / low / **only background**. Auto measures the real
  cost of a frame and steps down (or back up) by itself, so a weak Tauri webview or phone settles on
  something smooth without the user touching anything.
- `only background` draws exactly one frame and stops the loop — nearly free, just the sky and grade.
- Profiles change canvas DPR, pixel budget, particle density and FPS together (60 → 45 → 30).

**New scenes**
- **Камин (Fireplace):** stacked logs, warm fire light with a flickering core, embers.
- **Романтика (Romance):** soft bokeh, slow rose petals, warm point light, haze.
- **Красный вечер (Passion):** deep burgundy, red bokeh, dark petals, slow heartbeat pulse.
- **Хоррор (Horror):** cold rim-lit bare branches, crawling fog, falling ash, crows, red pulse and
  pairs of eyes blinking in the dark.

**New effects**
- `pointlight` — soft-edged translucent light source that breathes like a candle, not a strobe.
- `bokeh` — large out-of-focus light circles with parallax.
- `pulse` — extremely slow warm/red glow for intimate and horror scenes.
- `eyes` — rare blinking eyes at the edges of the dark.
- `logs` — static fireplace logs with glowing cracks.

**Updated existing scenes**
- **Candlelit Room** now has a real point light — a soft warm source instead of just sparks.
- **Campfire** got the same small top-corner branches as autumn/sakura, with a warm rim light from
  the fire so they read against the night sky.

## 0.6.1 — quiet sky, lighter engine

**Look**
- **No more glowing ball in «Северное сияние»** — the moon is gone, only the curtains and stars remain;
  the aurora itself drifts slower and smoother.
- **Night moon is now a soft light, not a disc:** no hard sphere, just a faint halo. It still follows
  the hour, just without the “lamp” glare.
- **Sending a message really does tear leaves across the screen now** (they spawn inside the frame,
  not off-screen), and on sky scenes it also sends a shooting star. `window.MagicAura.burst('send')`
  exists for testing.

**Performance**
- **Own frame limiter.** Before, the loop ran at the display rate — 165/240 Hz monitors meant
  165/240 redraws per second. Now 60 fps, 40 on touch screens, 30 in Lite, 20 when the window is not
  focused.
- **Pixel budget for the canvas:** max ~3.2 Mpx, touch DPR capped at 1.25, Lite at 1.0 — 4K screens
  no longer get an 8–18 Mpx buffer.
- **Batched drawing:** stars, snow, rain and dust now draw in 3–4 grouped paths instead of one
  `fill`/`stroke` per particle (200+ calls per frame → handful).
- **No gradients inside the frame:** mist, heat shimmer and ground fog use pre-built sprites;
  the fog veil gradient is cached.
- **Touch screens get Lite-level particle budgets automatically**; weak devices (≤4 cores / ≤3 GB)
  start in Lite on first run.
- **Layers merged.** Tint, shade, vignette and grain were four full-screen divs; now one
  `.atmos-paper` with four background layers. This is what removed most of the compositing cost.
- Layers are isolated with `contain: paint` so the changing canvas no longer repaints the static sky.
- The Shade slider now actually works (before, the overlay had no background and the value went nowhere).

Measured in headless Chrome (software raster, so real GPUs are cheaper). Desktop 1400×900, aurora:
**~5.8% of one core** (1.2% JS) after the changes, versus ~25% before the batching and ~56% before the
layer merge. A 4× CPU-throttled 390×844 session (a stand-in for a weak phone): **~30% of one core**
with aurora, ~27% with rain, ~23% in Lite — previously ~96%. Idle (aura off) is ~0%.

## 0.6.0 — living atmosphere

Everything below is optional and switchable: public extension, so the new effects must never tax a
phone that did not ask for them.

- **Toggle «Параллакс от мыши»** (`parallax`): mist, branches, aurora, crows and dust drift in
  layers with the cursor. Desktop only, off in Lite and on touch devices.
- **Toggle «Реакция на сообщения»** (`interactive`): sending a message throws a gust through leaves
  and snow and pushes rain sideways; receiving one gives a soft warm flash, a burst of embers and a
  flare of dust. Off = zero extra work.
- **Toggle «Сутки по часам сцены»** (`dayCycle`): the sky is tinted by the hour from Scene Panel
  (`sessionHour`, or the time-of-day text as a fallback). Changes slowly, cost is one CSS overlay.
- **New scene «Северное сияние»** with procedural aurora curtains (one offscreen sprite, three
  additive passes).
- **New effect `celestial`:** moon and sun discs on an arc that follows the hour, replacing the flat
  CSS moon in night scenes.
- **New effect `dustlight`:** glowing dust that brightens near the cursor and flashes on a received
  message — in candle rooms, halls, the forest, the garden and sunny days.
- **New effect `crows`:** rare flocks of silhouettes across the frame (forest, autumn, garden).
- Night and Starfall also get occasional shooting stars.

## 0.5.1 — Scene Panel actually reads the open chat

- **Fixed: with Scene Panel sync on, the scene was stuck on «Облачно».** SillyTavern replaces
  `chat_metadata` on every chat load/save, while the extension kept a reference taken at page load.
  It was reading the metadata of a long-gone chat (empty), and the empty state fell back to
  `cloudy`. The engine now reads the live `chat_metadata` binding and refreshes the ST context on
  every chat change.
- **Empty panel state no longer paints the tavern grey:** if nothing in the panel is recognised,
  the current scene stays as it is (no forced cloudy).
- **A manually picked scene is now locked for real:** it disables both Scene Panel sync and the
  “react to text” mode, so the scene no longer drifts away on the next message.
- Per-chat scene memory now saves into the live metadata object instead of a stale one.
- Settings hint explains the case: “Scene Panel: … → не распознано”.

## 0.5.0 - smooth scene changes, smarter Scene Panel picks

- **Scenes now dissolve into each other.** Particles live in two stacked canvases: the new scene is
  built in the second one, CSS fades the old out and the new in (~0.55 s), and the sky gradients
  cross-fade (~0.8 s). No flash, no mist jumping from full to zero.
- **Night no longer turns into a grey day.** Neutral weather (`cloudy`, `clear` / `sunny`) cannot
  override place and time of day any more: night → night sky, dawn → fog, sunset → warm light.
  Storms, rain, snow, hail and blizzard still take the whole picture. Interiors such as
  “башня”, “замок”, “дворец”, “храм”, “комната” now read as a candlelit room instead of falling
  through to overcast.
- **Text matching is scored**, not “first keyword wins”: the scene with the most matching words
  wins, and words near the start of a message weigh a little more. “Night in a tower” stops
  turning into a forest with fireflies just because “forest” was mentioned once.
- With the **Debug** setting on, the console prints the Scene Panel state and the scene chosen
  from it — enough to see why a particular sky won.

## 0.4.0 — two-way link with Scene Panel

- **Scene Panel now talks back.** The panel dispatches `scene-panel:update` after every scene change
  (tag, field edit, reset, chat switch), and Magic Aura applies it immediately instead of waiting for
  its two-second metadata poll. The poll stays as a fallback for older panel versions.
- **Public API `window.MagicAura`:** `getState()`, `sync(force?)`, `setSyncPanel(on)`, `setScene(id)`,
  `open()`, plus the `magic-aura:ready` and `magic-aura:state` events — so other extensions can read
  and drive the atmosphere without touching internals.
- Scene Panel has its own **"✨ scene background (Magic Aura)"** checkbox and a status line
  (“sync on / paused / not installed”); turning it off calls `setSyncPanel(false)`, turning it on
  pulls the current scene at once.
- **New scenes no longer need a mapping edit.** Anything the weather/place maps miss is matched
  against every scene's own `keywords`, so a scene added to `scenes.js` starts working from Scene
  Panel immediately. A scene can also be named outright with the custom field `аура=…` (id, name or
  word: `аура=сакура`, `аура=торт`); re-declaring it re-applies the scene, while a weather/place
  change afterwards takes over again.
- `matchScene` now prefers the longest keyword on a position tie (`звёздопад` beats `звёзд`) and
  treats `ё` and `е` as the same letter.
- Fixed: a place of just “море” (sea) was not recognised and fell through to the default sky.

## 0.3.5 — fewer, smaller branches

- Cut the branches down again: length is now capped at 10% of width / 7.5% of height, strokes are
  thinner, so only short twigs peek from the top corners.

## 0.3.4 — smaller branches

- **Branches are now small twigs in the top corners** instead of half-screen canopies: the length
  is capped against both width and height (13% / 10%) and the stroke is thinner, so they read as a
  hint and never crawl over the chat.
- Length is no longer based on the shorter side alone, so on phones the twigs stay visible while
  staying proportional.

## 0.3.3 — branches for autumn and sakura

- **New effect `branches`:** dark bare-branch silhouettes hanging from the top corners, generated
  procedurally (recursive tree drawn once into an offscreen canvas), so they scale to any screen
  without assets and cost nothing per frame.
- Added to `autumn` and `sakura` scenes; the effect is parameterised (`color`, `alpha`, `depth`,
  `scale`, `sides: left/right/top`) so it can be dropped into any scene.

## 0.3.2 — self-healing layer geometry

- **The layer now corrects its own position.** When SillyTavern moves its panels (mobile drawer,
  sidebar, moving UI) it can leave a `transform` on an ancestor, and a `position: fixed` overlay
  then drifts and gets clipped. The engine measures the layer's real position on every tap, once a
  second and every half second while animating, and compensates with an opposite translation.
- **New button «Починить слой»** in the settings panel — re-measures and redraws the layer instantly,
  without reloading the whole app.
- The compensation accumulates instead of re-measuring from scratch, so it no longer oscillates
  (apply → looks fine → remove → shift back).

## 0.3.1 — mobile compositing fixes

- **Light shafts rebuilt on canvas.** The `sunny` scene used a CSS `mask-image` over a
  `repeating-linear-gradient`; on mobile GPUs that combination produced big rectangular,
  hard-edged colour patches over the chat. Now the beams are drawn once into a canvas and
  composited as a single image — no masks, no repeating gradients.
- **Film grain no longer uses `mix-blend-mode: overlay`.** Blending over the chat's
  `backdrop-filter` was the second suspected source of the same rectangular artifacts.
- The `sunny` sky itself is darker, so it reads as light in the room instead of a bright blob.

## 0.3.0 — Scene Panel sync and new scenes

- **Scene Panel integration.** Magic Aura reads `chat_metadata.scene_panel` (weather, place,
  timeOfDay, mood) and picks the atmosphere itself: weather drives particles, place drives the look,
  time of day drives the sky, mood adjusts the shade. Read-only — nothing is written into Scene
  Panel. Manual scene choice turns the sync off; the “Sync with Scene Panel” checkbox turns it back on.
- **New scenes (22 total):** `cloudy`, `sunny` (light shafts through a mask), `hail`, `blizzard`,
  and `birthday` — candles and cake, added as a gift.
- **New effects:** `ash` (slow grey flakes), `groundm` (dense low mist along the bottom),
  `hail` (fast, with bounces and impact rings).
- **Wind gusts** for snow, leaves, ash and low mist — falling particles now move in waves instead of
  drifting in a straight line.
- Sky layers support an optional CSS mask — used for the light shafts fading downwards.

## 0.2.1 — mobile and resize fixes

- **Layer no longer stops above the message input on phones.** Mobile webviews under-report the
  viewport (after the keyboard opens `visualViewport`/`innerHeight` stay small); the layer now takes
  the maximum of all size sources, re-measures its own box and has a `100dvh` floor in CSS.
- **No floating button on phones/tablets.** Below 1000 px wide the corner button and its popover are
  hidden — it covered the send button. Scenes live in the extension settings drawer, like other
  extensions. Desktop keeps the button.
- **Magic trails can no longer streak across the screen** after a resize, rotation or address-bar
  collapse: trail particles are re-seeded instead of keeping points in the old coordinate space.
- Settings panel: mobile hint in the drawer, desktop-only controls hidden on phones.

## 0.2.0 — first public release

- **17 scenes**: night, storm, rainy, snow, fog, campfire, candle, deep, neon, starfall, forest, desert, desert_night, autumn, garden, sakura, arcane.
- Effects: rain, snow, mist, stars, meteors, lightning, embers, motes, fireflies, bubbles, plankton, dunes, blowing sand, heat shimmer, leaves, petals, magic trails with tails, swirling sparks.
- Scene = sky (CSS) + particles (one canvas) + grade (tint and shade).
- Layer switch: **background only** or **above the chat**.
- Settings drawer in SillyTavern style: collapsible `✦ MAGIC AURA ✦` block with version badge.
- Sliders: density, opacity, speed, particle size, scene background, shade.
- Lite mode, per-chat scene, reaction to message text (20 s cooldown).
- Slash commands: `/aura` (aliases `/atmos`, `/аура`, `/атмос`).
- Diagnostics: «Layer bounds» draws the layer frame and its size.
- Robust sizing through `visualViewport` — overlay always matches the window.
- `prefers-reduced-motion` support, pause on hidden tab, DPR cap 1.5.

## 0.1.0 — internal prototype

- Engine, 11 starting scenes, settings panel, floating button, `/atmos` command.
- Debug pass on headless Chrome: sky weights, ember sprites, panel layout.

## Planned — 0.3.0

- Overlay textures: frost, glass drops, film grain, paper (drawn by Selena's Tavern).
- Ambient sound loops (local files, no CDN).
- Extension icon and floating-button icon.
- More effects: falling ash, hail, petals in wind gusts.
