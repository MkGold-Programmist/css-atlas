export const presets = [
  [
    "Меню",
    ["Главная", "Блог", "Контакты"],
    {
      "justify-content": "space-between",
      "align-items": "center",
      gap: "12px",
    },
  ],
  [
    "Форма входа",
    ["Почта", "Пароль", "Войти"],
    {
      "flex-direction": "column",
      "align-items": "stretch",
      "justify-content": "center",
      gap: "8px",
    },
  ],
  [
    "Товары",
    ["Чай", "Кофе", "Какао", "Сок", "Вода", "Мёд"],
    { "flex-wrap": "wrap", gap: "12px", "justify-content": "center" },
  ],
  [
    "Навигация",
    ["Назад", "Глава 2", "Далее"],
    { "align-items": "center", "justify-content": "space-around", gap: "8px" },
  ],
  [
    "Профиль",
    ["Д", "Дилшод", "Читатель"],
    { "align-items": "center", "justify-content": "flex-start", gap: "12px" },
  ],
  [
    "Теги",
    ["CSS", "UI", "React", "Grid", "Flex", "HTML", "Vite"],
    { "flex-wrap": "wrap", gap: "8px", "align-content": "center" },
  ],
  [
    "Действия",
    ["Отмена", "Сохранить"],
    { "align-items": "flex-end", "justify-content": "flex-end", gap: "12px" },
  ],
];
export function dress(example, index) {
  const preset = presets[index];
  if (!preset || example.a.n !== "display" || example.kind !== "flex")
    return example;
  let i = 0;
  return {
    ...example,
    html: example.html.replace(
      /(<span class="tile">)([A-H])(<\/span>)/g,
      (_, start, text, end) => start + (preset[1][i++] || text) + end,
    ),
    base:
      example.base +
      "\n@layer exampleBase {.box .tile{width:auto;height:auto;font:600 14px system-ui;min-width:0;overflow-wrap:anywhere}" +
      [
        ".box .tile:first-child{font-weight:800}",
        ".box{max-width:240px;margin:auto}.box .tile{text-align:left}.box .tile:last-child{text-align:center}",
        ".box .tile{width:28%;min-height:54px}",
        ".box .tile{border-radius:30px}",
        ".box .tile:first-child{border-radius:50%;width:44px;height:44px}.box .tile:last-child{margin-inline-start:auto}",
        ".box .tile{border-radius:30px;padding-inline:16px}",
        ".box .tile:last-child{background:#7ce6ce}",
      ][index] +
      "}",
  };
}
export const tips = {
  "z-index": [
    "Уровни сравниваются внутри одного контекста наложения. Если сосед перекрывает весь родительский слой, изменение индекса ребёнка не поможет.",
    "Проверьте позиционирование и transform предков. Сравните уровни самих родителей.",
  ],
  sticky: [
    "Липкий элемент ограничен родителем и ближайшей областью прокрутки.",
    "Прокрутите пример и отключите top. Если обе границы по вертикали равны auto, прилипания по этой оси нет.",
  ],
  absolute: [
    "Элемент освобождает своё место в потоке.",
    "Поменяйте top и left. Проверьте, какой предок задаёт систему координат.",
  ],
  "text-overflow": [
    "Многоточие видно, только когда строка действительно выходит за границу.",
    "Сузьте строку, включите nowrap и hidden. Затем увеличивайте ширину до исчезновения многоточия.",
  ],
  height: [
    "Для высоты в процентах важна определённая высота содержащего блока.",
    "Сравните результат при фиксированной высоте родителя и auto.",
  ],
  width: [
    "Процент ширины вычисляется от ширины содержащего блока.",
    "Смените ширину просмотра. Сравните размеры родителя и элемента по линейке.",
  ],
  "object-fit": [
    "Изображение и его рамка могут иметь разные пропорции.",
    "Сравните cover и contain при неизменном размере рамки. Сдвиньте видимую область через object-position.",
  ],
  transform: [
    "Преобразование меняет отрисовку, но сохраняет исходное место в потоке.",
    "Отключите свойство и проследите за соседними блоками.",
  ],
  "align-content": [
    "Для Flexbox нужно разрешить перенос строк и оставить свободное место по поперечной оси.",
    "Включите wrap, добавьте элементы и увеличьте высоту контейнера.",
  ],
  flex: [
    "Главная ось задаётся flex-direction. justify-content распределяет по ней оставшееся место.",
    "Смените row на column и следите за направлением осей. Для настройки второго элемента нажмите на него.",
  ],
  grid: [
    "Колонки и строки задаются отдельно. Номер линии обозначает границу дорожки.",
    "Включите разметку и измените grid-template-columns. Нажмите на вторую плитку, чтобы настроить её положение.",
  ],
  "box-sizing": [
    "При border-box рамка и внутренние отступы входят в заданную ширину.",
    "Сравните измеренную ширину с content-box, сохранив padding и border.",
  ],
  gap: [
    "Зазор разделяет соседей. Выравнивание может увеличить расстояние сверх gap.",
    "Сравните flex-start и space-between в одинаковом контейнере.",
  ],
  "line-height": [
    "Высота строки управляет вертикальным ритмом текста.",
    "Сравните две строки при значениях 1 и 1.5 с одинаковым размером шрифта.",
  ],
};
