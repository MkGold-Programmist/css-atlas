// «Собери селектор»: ответ уже разбит на плитки, extra — лишние плитки.
const level = (title, html, parts, extra, why) => ({
  title,
  html,
  parts,
  extra,
  why,
  answer: parts.join(""),
});
const tea = `<ul>
  <li>Чай</li>
  <li class="new">Кофе</li>
  <li>Сок</li>
</ul>`;
const page = `<h2>Меню</h2>
<p>Готовим с утра</p>
<div class="card">
  <p>Плов</p>
  <p class="price">35 с.</p>
</div>`;
const shop = `<div class="card">
  <p>Плов</p>
  <p class="price">35 с.</p>
</div>
<div class="card">
  <p>Скоро в меню</p>
</div>`;
const nest = `<div class="menu">
  <b>Чай</b>
  <p><b>Плов</b> с зирой</p>
  <b>Сок</b>
</div>
<b>Адрес</b>`;
const form = `<input type="text" value="Алия">
<input type="email" value="a@b.tj">
<button>Отправить</button>
<button disabled>Ждите</button>`;
const row = `<div class="row">
  <i>1</i> <i>2</i> <i>3</i> <i>4</i> <i>5</i> <i>6</i>
</div>`;
export const selectorLevels = [
  level(
    "Все пункты",
    tea,
    ["li"],
    ["ul", ".li", "#li"],
    "Имя тега выбирает все такие теги.",
  ),
  level(
    "Только новинка",
    tea,
    [".new"],
    ["new", "#new", "ul"],
    "Точка означает класс.",
  ),
  level(
    "Цена в карточке",
    page,
    [".price"],
    ["p", "#price", "price"],
    "Класс точнее тега: других абзацев он не заденет.",
  ),
  level(
    "Абзацы внутри карточки",
    page,
    [".card", " ", "p"],
    [">", ".p", "h2"],
    "Пробел значит «где-то внутри».",
  ),
  level(
    "Абзац после заголовка",
    page,
    ["h2", " + ", "p"],
    [" ", " > ", ".card"],
    "Плюс выбирает соседа, который стоит сразу следом.",
  ),
  level(
    "Только прямые дети",
    nest,
    [".menu", " > ", "b"],
    [" ", "p", "div"],
    "Знак > не пускает глубже одного уровня.",
  ),
  level(
    "Слово внутри абзаца",
    nest,
    ["p", " ", "b"],
    [".menu", " + ", "b b"],
    "Ищем b, но только внутри p.",
  ),
  level(
    "Первый пункт",
    tea,
    ["li", ":first-child"],
    [":last-child", ".first", "ul"],
    "Первый ребёнок своего родителя.",
  ),
  level(
    "Последний пункт",
    tea,
    ["li", ":last-child"],
    [":first-child", ":end", ".new"],
    "Последний ребёнок своего родителя.",
  ),
  level(
    "Всё, кроме новинки",
    tea,
    ["li", ":not(.new)"],
    [".new", ":first-child", "ul"],
    ":not() убирает лишнее из выбора.",
  ),
  level(
    "Поле почты",
    form,
    ["input", '[type="email"]'],
    ["#email", ".email", "button"],
    "Квадратные скобки проверяют атрибут.",
  ),
  level(
    "Выключенная кнопка",
    form,
    ["button", ":disabled"],
    [":hover", ".disabled", "input"],
    "Состояние поля и кнопки тоже можно выбрать.",
  ),
  level(
    "Каждый второй",
    row,
    ["i", ":nth-child(2n)"],
    [":nth-child(2)", ":first-child", ".row"],
    "2n — это 2, 4, 6 и дальше.",
  ),
  level(
    "Первые три",
    row,
    ["i", ":nth-child(-n + 3)"],
    [":nth-child(3)", ":nth-child(3n)", ".row"],
    "-n + 3 даёт 3, 2 и 1.",
  ),
  level(
    "Всё после новинки",
    tea,
    [".new", " ~ ", "li"],
    [" + ", " > ", "ul"],
    "Тильда выбирает всех следующих соседей, а не только ближайшего.",
  ),
  level(
    "Карточка с ценой",
    shop,
    ["div", ":has(.price)"],
    [":not(.price)", ".price", " "],
    ":has() смотрит, что лежит внутри.",
  ),
];
