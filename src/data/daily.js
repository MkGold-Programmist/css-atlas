// One reproducible brief per local calendar day. Old links keep their original conditions.
const px = (n) => n + "px";
export function dailyTask(day) {
  const seed = Math.floor(day / 8);
  const pick = (items) => items[seed % items.length];
  const space = px(6 + 2 * (seed % 10)),
    radius = px(8 + 2 * (Math.floor(seed / 10) % 12));
  const ink = pick([
    "#5531af",
    "#125e63",
    "#983269",
    "#34427a",
    "#84391e",
    "#283139",
    "#224775",
  ]);
  const side = [
    "center",
    "flex-end",
    "space-around",
    "space-between",
    "space-evenly",
  ][Math.floor(seed / 10) % 5];
  const size = px(16 + (seed % 13));
  const cols = 2 + (Math.floor(seed / 10) % 3);
  const inset = px(8 + 2 * (Math.floor(seed / 30) % 5));
  const width = px(180 + (seed % 17) * 5);
  const [title, brief, hint, rules, text] = [
    [
      "Панель действий",
      "Расположите кнопки в строку Flexbox. По главной оси задайте " +
        side +
        ", по поперечной — center. Зазор " +
        space +
        ".",
      "Задайте display, justify-content, align-items и gap контейнеру.",
      {
        display: "flex",
        "justify-content": side,
        "align-items": "center",
        gap: space,
      },
    ],
    [
      "Мозаика",
      "Создайте Grid с равными колонками по 1fr. Количество колонок — " +
        cols +
        ", зазор — " +
        space +
        ", внутренний отступ — " +
        inset +
        ".",
      "Укажите число повторений в repeat().",
      {
        display: "grid",
        "grid-template-columns": "repeat(" + cols + ", 1fr)",
        gap: space,
        padding: inset,
      },
    ],
    [
      "Открытка",
      "Скруглите углы на " +
        radius +
        ", добавьте внутренний отступ " +
        space +
        " и сплошную рамку 2px цвета " +
        ink +
        ".",
      "В записи border укажите толщину, стиль и цвет.",
      { "border-radius": radius, padding: space, border: "2px solid " + ink },
      "До встречи у моря",
    ],
    [
      "Заголовок",
      "Задайте размер шрифта " +
        size +
        ", цвет " +
        ink +
        " и выровняйте текст по центру.",
      "Для строки текста используйте text-align.",
      { "font-size": size, color: ink, "text-align": "center" },
      "Утро в горах",
    ],
    [
      "Лента тегов",
      "Включите Flexbox с переносом строк. Ширина блока " +
        width +
        ", зазор между тегами " +
        space +
        ".",
      "flex-wrap разрешает элементам переходить на следующую строку.",
      { display: "flex", "flex-wrap": "wrap", width, gap: space },
    ],
    [
      "Строка файла",
      "Ограничьте блок шириной " +
        width +
        ", размер шрифта " +
        size +
        ". Оставьте текст в одну строку, скройте переполнение и покажите многоточие.",
      "Нужны white-space, overflow и text-overflow.",
      {
        width,
        "white-space": "nowrap",
        overflow: "hidden",
        "text-overflow": "ellipsis",
        "font-size": size,
      },
      "Фотографии-с-летней-прогулки-вдоль-озера.png",
    ],
    [
      "Объёмная кнопка",
      "Скруглите углы на " +
        radius +
        ". Добавьте сплошную тень без размытия, сдвинутую на " +
        space +
        " вниз и вправо, цвета " +
        ink +
        ".",
      "В box-shadow первые два числа задают смещение.",
      {
        "border-radius": radius,
        "box-shadow": space + " " + space + " 0 " + ink,
      },
      "Продолжить",
    ],
    [
      "Колонка ссылок",
      "Выстройте элементы во Flexbox сверху вниз, выровняйте по поперечной оси через " +
        pick(["center", "flex-end", "flex-start"]) +
        ". Зазор " +
        space +
        ", отступ внутри контейнера " +
        inset +
        ".",
      "Направление задаёт flex-direction, выравнивание — align-items.",
      {
        display: "flex",
        "flex-direction": "column",
        "align-items": pick(["center", "flex-end", "flex-start"]),
        gap: space,
        padding: inset,
      },
    ],
  ][day % 8];
  const topics = Object.keys(rules);
  return {
    id: "day-" + day,
    title,
    brief,
    hint,
    topics,
    tier: 1,
    xp: 10,
    html:
      '<div class="box">' +
      (text ||
        Array.from(
          { length: day % 8 === 7 ? 3 : 6 },
          (_, i) => "<span>" + String.fromCharCode(65 + i) + "</span>",
        ).join("")) +
      "</div>",
    starter: ".box {\n  \n}",
    solution:
      ".box {\n" +
      topics.map((k) => "  " + k + ": " + rules[k] + ";").join("\n") +
      "\n}",
    checks: topics.map((key) => ({ sel: ".box", key })),
  };
}
