const names = Object.fromEntries(
  `-ms-accelerator Подчёркивание клавиши быстрого доступа
-ms-block-progression Направление размещения строк
-ms-content-zoom-chaining Передача жеста масштабирования родителю
-ms-content-zoom-limit Допустимый диапазон масштаба
-ms-content-zoom-limit-min Нижний предел масштабирования
-ms-content-zoom-limit-max Верхний предел масштабирования
-ms-content-zoom-snap Шаг и строгость привязки при масштабировании
-ms-content-zoom-snap-points Уровни масштаба для привязки жеста
-ms-content-zoom-snap-type Строгость привязки масштаба
-ms-content-zooming Масштабирование области пальцами
-ms-filter Графический фильтр Internet Explorer
-ms-flow-from Имя потока текста, который заполняет область
-ms-flow-into Имя потока, в который передаётся содержимое
-ms-grid-columns Размеры колонок в ранней реализации Grid
-ms-grid-rows Размеры рядов в ранней реализации Grid
-ms-high-contrast-adjust Замена авторских цветов при высокой контрастности
-ms-hyphenate-limit-chars Минимум букв для переноса слова
-ms-hyphenate-limit-lines Максимум соседних строк с переносами
-ms-hyphenate-limit-zone Зона переноса у правого края строки
-ms-ime-align Положение окна подсказок метода ввода
-ms-overflow-style Вид полос прокрутки
-ms-scroll-chaining Передача прокрутки родительскому блоку
-ms-scroll-limit Границы прокрутки по двум осям
-ms-scroll-limit-x-min Начальная горизонтальная позиция прокрутки
-ms-scroll-limit-x-max Крайняя горизонтальная позиция прокрутки
-ms-scroll-limit-y-min Начальная вертикальная позиция прокрутки
-ms-scroll-limit-y-max Крайняя вертикальная позиция прокрутки
-ms-scroll-rails Удержание одного направления при прокрутке
-ms-scroll-snap-points-x Интервал остановок горизонтальной прокрутки
-ms-scroll-snap-points-y Интервал остановок вертикальной прокрутки
-ms-scroll-snap-type Обязательность привязки при прокрутке
-ms-scroll-snap-x Горизонтальная привязка при прокрутке
-ms-scroll-snap-y Вертикальная привязка при прокрутке
-ms-scroll-translation Преобразование вертикальной прокрутки в горизонтальную
-ms-text-autospace Интервалы между иероглифами и другими знаками
-ms-touch-select Маркеры выделения текста касанием
-ms-user-select Выделение текста в Internet Explorer
-ms-wrap-flow Обтекание области с разных сторон
-ms-wrap-margin Зазор между областью обтекания и текстом
-ms-wrap-through Наследование ограничений обтекания
-moz-appearance Системный вид элементов интерфейса Gecko
-moz-binding Связь элемента с описанием поведения XBL
-moz-context-properties Передача свойств во встроенное изображение SVG
-moz-float-edge Край блока для расчёта обтекания
-moz-force-broken-image-icon Показ значка незагруженного изображения
-moz-orient Направление индикатора выполнения
-moz-outline-radius Скругление углов внешнего контура
-moz-stack-sizing Участие элемента в расчёте размеров стопки XUL
-moz-text-blink Мигание текста
-moz-user-focus Правила получения фокуса в XUL
-moz-user-input Разрешение пользовательского ввода
-moz-user-modify Разрешение редактировать содержимое
-moz-window-dragging Перетаскивание окна за выбранную область
-moz-window-shadow Вид системной тени окна
-webkit-tap-highlight-color Цвет подсветки при касании ссылки
-webkit-appearance Системное оформление поля WebKit
-webkit-box-reflect Зеркальное отражение блока
-webkit-line-clamp Максимум строк текста до обрезки
-webkit-overflow-scrolling Инерция прокрутки касанием
-webkit-text-fill-color Цвет заливки букв
-webkit-text-stroke Цвет и толщина обводки букв
-webkit-text-stroke-color Цвет обводки букв
-webkit-text-stroke-width Толщина обводки букв
-webkit-touch-callout Контекстное меню при долгом касании
-webkit-user-modify Возможность редактировать текст в WebKit
-webkit-user-select Выделение текста в WebKit`
    .split("\n")
    .map((row) => [row.split(" ")[0], row.slice(row.indexOf(" ") + 1)]),
);
export function legacyName(n) {
  if (names[n]) return names[n];
  if (n.startsWith("-ms-scrollbar-"))
    return (
      "Цвет " +
      {
        "3dlight": "светлого ребра",
        arrow: "стрелки",
        base: "основной поверхности",
        darkshadow: "тёмного ребра",
        face: "ползунка",
        highlight: "подсветки",
        shadow: "тени",
        track: "дорожки",
      }[n.split("-")[3]] +
      " полосы прокрутки"
    );
  if (n.startsWith("-moz-outline-radius-"))
    return (
      "Радиус угла внешнего контура " +
      {
        bottomleft: "снизу слева",
        bottomright: "снизу справа",
        topleft: "сверху слева",
        topright: "сверху справа",
      }[n.split("-").at(-1)]
    );
  if (n.startsWith("-moz-border-"))
    return (
      "Несколько цветов рамки " +
      { top: "сверху", right: "справа", bottom: "снизу", left: "слева" }[
        n.split("-")[3]
      ]
    );
  if (n.startsWith("-webkit-border-")) {
    const [, , , edge, part] = n.split("-");
    return (
      ({ style: "Стиль рамки", color: "Цвет рамки", width: "Толщина рамки" }[
        part
      ] || "Рамка") +
      " " +
      {
        before: "у начала блока",
        after: "у конца блока",
        start: "в начале строки",
        end: "в конце строки",
      }[edge]
    );
  }
  if (n.startsWith("-webkit-mask"))
    return (
      "Маска WebKit — " +
      {
        mask: "все слои",
        "mask-image": "изображение",
        "mask-attachment": "привязка к прокрутке",
        "mask-clip": "граница обрезки",
        "mask-origin": "область отсчёта",
        "mask-composite": "наложение слоёв",
        "mask-position": "положение",
        "mask-position-x": "смещение по горизонтали",
        "mask-position-y": "смещение по вертикали",
        "mask-repeat": "повторение",
        "mask-repeat-x": "повтор по горизонтали",
        "mask-repeat-y": "повтор по вертикали",
        "mask-size": "размер",
      }[n.slice(8)]
    );
}
const legacyOff = {
  "-ms-content-zoom-chaining":
    "Масштабирование не передавалось родителю при достижении предела.",
  "-ms-content-zoom-snap-type":
    "Уровень увеличения не притягивался к заданным точкам.",
  "-ms-content-zooming": "Пользователь не мог масштабировать область жестом.",
  "-ms-flow-from": "Область не получала текст из именованного потока.",
  "-ms-flow-into": "Содержимое оставалось в обычном потоке документа.",
  "-ms-grid-columns": "Явные колонки старой сетки не задавались.",
  "-ms-grid-rows": "Явные строки старой сетки не задавались.",
  "-ms-scroll-chaining":
    "Прокрутка останавливалась на границе внутреннего контейнера.",
  "-ms-scroll-rails": "Жест мог одновременно перемещать область по двум осям.",
  "-ms-scroll-translation":
    "Колесо сохраняло вертикальное направление прокрутки.",
  "-ms-text-autospace":
    "Браузер не вставлял дополнительные пробелы у иероглифов.",
  "-ms-touch-select": "Маркеры выделения касанием не показывались.",
  "-ms-user-select": "Текст нельзя было выделить обычным жестом.",
  "-ms-wrap-through": "Потомки игнорировали области обтекания предка.",
  "-moz-binding": "Отключает привязанное описание поведения XBL.",
  "-moz-context-properties":
    "SVG не получает дополнительные стили от окружающего элемента.",
  "-moz-text-blink": "Мигание надписи отключено.",
  "-moz-window-shadow": "Системная тень окна не рисуется.",
  "-webkit-touch-callout":
    "Долгое касание ссылки не вызывает стандартную панель действий.",
};
const controls = Object.fromEntries(
  `button кнопки
button-arrow-down стрелки вниз на кнопке
button-arrow-next кнопки перехода вперёд
button-arrow-previous кнопки возврата
button-arrow-up стрелки вверх на кнопке
button-bevel объёмной кнопки
button-focus рамки фокуса кнопки
caret курсора ввода
checkbox флажка
checkbox-container области флажка
checkbox-label подписи флажка
checkmenuitem пункта меню с галочкой
dualbutton составной кнопки
groupbox рамки группы
listbox списка выбора
listitem пункта списка
menuarrow стрелки подменю
menubar строки меню
menucheckbox флажка в меню
menuimage значка в меню
menuitem пункта меню
menuitemtext подписи пункта меню
menulist раскрывающегося списка
menulist-button кнопки раскрытия списка
menulist-text подписи выбранного варианта
menulist-textfield редактируемого поля списка
menupopup выпадающего меню
menuradio переключателя в меню
menuseparator разделителя меню
meterbar измерительной шкалы
meterchunk заполненной части шкалы
progressbar индикатора выполнения
progressbar-vertical вертикального индикатора
progresschunk заполненной части индикатора
progresschunk-vertical заполнения вертикального индикатора
radio переключателя
radio-container области переключателя
radio-label подписи переключателя
radiomenuitem переключаемого пункта меню
range ползунка выбора значения
range-thumb бегунка ползунка
resizer ручки изменения размера
resizerpanel панели изменения размера
scale-horizontal горизонтальной шкалы
scalethumbend конца бегунка
scalethumb-horizontal горизонтального бегунка
scalethumbstart начала бегунка
scalethumbtick отметки шкалы
scalethumb-vertical вертикального бегунка
scale-vertical вертикальной шкалы
scrollbarbutton-down стрелки прокрутки вниз
scrollbarbutton-left стрелки прокрутки влево
scrollbarbutton-right стрелки прокрутки вправо
scrollbarbutton-up стрелки прокрутки вверх
scrollbarthumb-horizontal бегунка горизонтальной прокрутки
scrollbarthumb-vertical бегунка вертикальной прокрутки
scrollbartrack-horizontal горизонтальной дорожки прокрутки
scrollbartrack-vertical вертикальной дорожки прокрутки
searchfield строки поиска
separator разделителя
sheet прикреплённого диалога
spinner числового поля со стрелками
spinner-downbutton кнопки уменьшения числа
spinner-textfield области ввода числа
spinner-upbutton кнопки увеличения числа
splitter подвижной перегородки
statusbar строки состояния
statusbarpanel панели строки состояния
tab вкладки
tabpanel содержимого вкладки
tabpanels области панелей вкладок
tab-scroll-arrow-back кнопки прокрутки вкладок назад
tab-scroll-arrow-forward кнопки прокрутки вкладок вперёд
textfield однострочного поля
textfield-multiline многострочного поля
textarea области ввода текста
toolbar панели инструментов
toolbarbutton кнопки на панели инструментов
toolbarbutton-dropdown выпадающей кнопки панели
toolbargripper ручки перемещения панели
toolbox группы панелей инструментов
tooltip всплывающей подсказки
treeheader заголовка дерева
treeheadercell ячейки заголовка дерева
treeheadersortarrow стрелки сортировки
treeitem элемента дерева
treeline соединительной линии дерева
treetwisty значка закрытой ветви
treetwistyopen значка раскрытой ветви
treeview древовидного списка
-moz-mac-unified-toolbar объединённой панели macOS
-moz-win-borderless-glass прозрачного окна без рамки
-moz-win-browsertabbar-toolbox панели вкладок браузера
-moz-win-communicationstext текста панели связи
-moz-win-communications-toolbox панели связи
-moz-win-exclude-glass непрозрачной области окна
-moz-win-glass стеклянного фона Windows
-moz-win-mediatext текста медиапанели
-moz-win-media-toolbox панели воспроизведения
-moz-window-button-box группы кнопок окна
-moz-window-button-box-maximized кнопок развёрнутого окна
-moz-window-button-close кнопки закрытия окна
-moz-window-button-maximize кнопки разворачивания окна
-moz-window-button-minimize кнопки сворачивания окна
-moz-window-button-restore кнопки возврата размера окна
-moz-window-frame-bottom нижней рамки окна
-moz-window-frame-left левой рамки окна
-moz-window-frame-right правой рамки окна
-moz-window-titlebar заголовка окна
-moz-window-titlebar-maximized заголовка развёрнутого окна`
    .split("\n")
    .map((line) => [line.split(" ")[0], line.slice(line.indexOf(" ") + 1)]),
);
export function legacyHelp(n, v) {
  if (n.endsWith("appearance") && controls[v])
    return (
      "Запрашивает системное оформление " +
      controls[v] +
      ". Внешний вид зависит от платформы. Сам элемент не получает новое поведение."
    );
  if (
    !n.startsWith("-") ||
    ["inherit", "unset", "initial", "revert", "revert-layer"].includes(v)
  )
    return;
  if (v === "none" && legacyOff[n]) return legacyOff[n];
  if (n === "-moz-user-focus" && ["normal", "none"].includes(v))
    return v === "none"
      ? "Элемент не получает фокус."
      : "Обычные правила фокуса без изменения выделения.";
  if (n === "-moz-user-input" && ["auto", "none"].includes(v))
    return v === "auto"
      ? "Доступность ввода зависит от типа элемента."
      : "Пользовательский ввод для элемента отключён.";
  if (n === "-ms-overflow-style" && ["auto", "none"].includes(v))
    return v === "none"
      ? "Полосы скрыты, но содержимое можно прокрутить."
      : "Браузер сам выбирал вид полос прокрутки.";
  if (n === "-ms-high-contrast-adjust")
    return v === "auto"
      ? "Разрешает замену цветов на системные контрастные."
      : "Оставляет авторские цвета при включении высокой контрастности.";
  if (n.startsWith("-ms-content-zoom-limit-"))
    return (
      legacyName(n) +
      " — " +
      v +
      ". Масштаб 100% соответствует исходному размеру."
    );
  if (n.startsWith("-ms-scroll-limit-"))
    return (
      legacyName(n) +
      (v === "auto"
        ? " определяется размером содержимого."
        : " задана как " + v + ".")
    );
  if (n === "-moz-force-broken-image-icon")
    return v === "0"
      ? "Значок ошибки загрузки не показывается принудительно."
      : "Запрашивает значок вместо недоступного изображения.";
  if (n.startsWith("-moz-outline-radius"))
    return (
      legacyName(n) +
      " — " +
      v +
      ". " +
      (v === "0"
        ? "Угол остаётся прямым."
        : "Чем больше радиус, тем плавнее изгиб.")
    );
  if (n === "-ms-wrap-margin")
    return "Отступ между текстом и областью обтекания равен " + v + ".";
  if (n === "-ms-hyphenate-limit-zone")
    return "Допустимая свободная зона у края строки — " + v + ".";
  if (n === "-webkit-user-select" && v === "none")
    return "Запрещает выделение текста пользователем.";
  if (v === "auto")
    return {
      "-ms-hyphenate-limit-chars":
        "Словарь языка определял допустимую длину слова при переносе.",
      "-ms-ime-align":
        "Система выбирала положение окна ввода относительно курсора.",
      "-ms-wrap-flow": "Элемент не создавал дополнительную область обтекания.",
      "-webkit-overflow-scrolling":
        "Действует стандартная прокрутка платформы без явного запроса инерции.",
      "-webkit-user-select":
        "Возможность выделения зависит от родителя и типа содержимого.",
    }[n];
}
