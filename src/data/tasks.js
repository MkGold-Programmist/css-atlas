export const tiers = ["Основы", "Лёгкий", "Средний", "Сложный", "Эксперт"];
export const scene =
  '<div class="box"><span>A</span><span>B</span><span>C</span></div>';
export const foundation = `*{box-sizing:border-box}
html{font-size:16px}
body{margin:0;min-height:100vh;display:grid;place-items:center;color:#241946;font:600 18px Arial}
.box{background:#c3acff;padding:16px;border-radius:6px;width:80%;min-height:84px}
span{display:inline-grid;place-items:center;min-width:36px;min-height:36px;border-radius:6px;background:#fff8;margin:0}
span:nth-child(2){background:#ffe1ab}
span:nth-child(3){background:#a9efdf}`;
const child = ".box span:nth-child(2)";
const tasks = [];
// Each check is scoped to a DOM element and one or more computed CSS properties.
function add(id, tier, title, brief, hint, rules, options = {}) {
  const checks = [],
    topics = new Set(options.topics || []);
  const solution = Object.entries(rules)
    .map(([sel, styles]) => {
      const lines = Object.entries(styles).map(([key, val]) => {
        topics.add(key);
        checks.push({ sel, key });
        return "  " + key + ": " + val + ";";
      });
      return sel + " {\n" + lines.join("\n") + "\n}";
    })
    .join("\n\n");
  tasks.push({
    id,
    tier,
    title,
    brief,
    hint,
    checks,
    topics: [...topics],
    solution,
    starter: Object.keys(rules)
      .map((s) => s + " {\n  \n}")
      .join("\n\n"),
    xp: (tier + 1) * 20,
    ...options,
  });
}
function box(id, tier, title, brief, hint, styles, options) {
  add(id, tier, title, brief, hint, { ".box": styles }, options);
}
box(
  "ink",
  0,
  "Цвет букв",
  "Задайте тексту блока .box цвет #572dcc.",
  "Свойство color наследуется вложенными элементами.",
  { color: "#572dcc" },
);
box(
  "sunrise",
  0,
  "Абрикосовый фон",
  "Залейте .box цветом #ffb86b.",
  "Используйте background-color.",
  { "background-color": "#ffb86b" },
);
box(
  "round",
  0,
  "Мягкие углы",
  "Скруглите каждый угол блока на 24px.",
  "Для четырёх одинаковых углов достаточно одного значения.",
  { "border-radius": "24px" },
);
box(
  "type",
  0,
  "Крупный шрифт",
  "Увеличьте размер текста до 28px.",
  "После числа без пробела укажите px.",
  { "font-size": "28px" },
);
box(
  "ghost",
  0,
  "Полупрозрачность",
  "Сделайте блок непрозрачным на 60%.",
  "Шкала opacity идёт от 0 до 1.",
  { opacity: "0.6" },
);
box(
  "inset",
  0,
  "Свободное место",
  "Добавьте по 32px внутреннего отступа со всех сторон.",
  "Внутренний отступ задаётся через padding.",
  { padding: "32px" },
);
box(
  "center",
  0,
  "По центру",
  "Отцентрируйте строчное содержимое блока по горизонтали.",
  "Попробуйте text-align.",
  { "text-align": "center" },
);
box(
  "bold",
  0,
  "Жирный текст",
  "Установите насыщенность 900.",
  "Свойство font-weight принимает числа.",
  { "font-weight": "900" },
);
box(
  "frame",
  1,
  "Пунктирная рамка",
  "Создайте пунктирную рамку dashed толщиной 3px цвета #6534cb. Скруглите углы на 16px.",
  "В border объедините ширину, стиль и цвет.",
  { border: "3px dashed #6534cb", "border-radius": "16px" },
);
box(
  "label",
  1,
  "Бирка",
  "Задайте блоку ширину 160px, внутренние отступы 12px сверху и снизу и 20px по бокам.",
  "У padding первое значение отвечает за вертикаль.",
  { width: "160px", padding: "12px 20px" },
);
box(
  "sticker",
  1,
  "Стикер",
  "Поверните блок на −8 градусов через transform. Добавьте тень цвета #633bcc со сдвигом 6px вправо и 8px вниз без размытия.",
  "Используйте rotate() и box-shadow.",
  { transform: "rotate(-8deg)", "box-shadow": "6px 8px 0 #633bcc" },
  { topics: ["rotate()"] },
);
box(
  "stripe",
  1,
  "Градиент",
  "Сделайте линейный градиент слева направо от #a78bfa к #67e8f9.",
  "Задайте background-image через linear-gradient(90deg, …).",
  { "background-image": "linear-gradient(90deg, #a78bfa, #67e8f9)" },
  { topics: ["background", "linear-gradient()"] },
);
box(
  "glow",
  1,
  "Сияние",
  "Добавьте фиолетовую тень #895cff без сдвига с размытием 22px. Сделайте радиус углов 20px.",
  "Укажите нулевые смещения до радиуса размытия.",
  { "box-shadow": "0 0 22px #895cff", "border-radius": "20px" },
);
box(
  "space",
  1,
  "Первая строка Flexbox",
  "Превратите .box во flex-контейнер и расположите элементы с промежутком 12px.",
  "Нужны display и gap.",
  { display: "flex", gap: "12px" },
);
box(
  "focus",
  1,
  "Внешний контур",
  "Задайте сплошной контур толщиной 2px цвета #804df0 с отступом 5px.",
  "Контур рисуется через outline, расстояние — через outline-offset.",
  { outline: "2px solid #804df0", "outline-offset": "5px" },
);
box(
  "poster",
  1,
  "Заголовок постера",
  "Преобразуйте текст в прописные буквы, увеличьте расстояние между буквами до 4px и размер шрифта до 22px.",
  "Используйте text-transform и letter-spacing.",
  {
    "text-transform": "uppercase",
    "letter-spacing": "4px",
    "font-size": "22px",
  },
  { html: '<div class="box">Atlas</div>' },
);
box(
  "flex",
  2,
  "Центр тяжести",
  "Соберите flex-ряд с центрированием по обеим осям, зазором 10px и высотой 160px.",
  "Главная ось управляется justify-content, поперечная — align-items.",
  {
    display: "flex",
    "justify-content": "center",
    "align-items": "center",
    gap: "10px",
    height: "160px",
  },
);
box(
  "column",
  2,
  "Обратный отсчёт",
  "Соберите вертикальный flex-контейнер с обратным порядком и промежутком 8px. Растяните элементы по поперечной оси.",
  "У flex-direction есть вариант column-reverse.",
  {
    display: "flex",
    "flex-direction": "column-reverse",
    "align-items": "stretch",
    gap: "8px",
  },
);
box(
  "tracks",
  2,
  "Ритм сетки",
  "Используйте Grid с колонками 1:2:1 и зазором 8px.",
  "Используйте единицы fr.",
  { display: "grid", "grid-template-columns": "1fr 2fr 1fr", gap: "8px" },
  { topics: ["fr"] },
);
add(
  "order",
  2,
  "Первым будет B",
  "Сделайте .box flex-контейнером с промежутком 8px. Второму элементу присвойте порядок −1 и фон #ff95c4.",
  "Выберите второй span через :nth-child(2).",
  {
    ".box": { display: "flex", gap: "8px" },
    [child]: { order: "-1", "background-color": "#ff95c4" },
  },
  { topics: [":nth-child()"] },
);
box(
  "shape",
  2,
  "Восьмиугольник",
  "Срежьте каждый угол на 12px с помощью clip-path и polygon(). Начните с верхней левой точки на верхней стороне, обходите по часовой стрелке.",
  "Используйте calc(100% - 12px) у правого и нижнего края.",
  {
    "clip-path":
      "polygon(12px 0,calc(100% - 12px) 0,100% 12px,100% calc(100% - 12px),calc(100% - 12px) 100%,12px 100%,0 calc(100% - 12px),0 12px)",
  },
  { topics: ["polygon()", "calc()"] },
);
box(
  "motion",
  2,
  "Плавный переход",
  "Настройте переход transform длительностью 400ms с функцией ease-in-out и задержкой 100ms.",
  "В transition время длительности указывается до задержки.",
  { transition: "transform 400ms ease-in-out 100ms" },
  { extra: ".box:hover{transform:rotate(6deg)}" },
);
box(
  "responsive-type",
  3,
  "Гибкий кегль",
  "Масштабируйте текст по ширине окна. Размер равен 5vw, минимум 16px, максимум 30px.",
  "В clamp() сначала идёт минимум, затем гибкое значение и максимум.",
  { "font-size": "clamp(16px,5vw,30px)" },
  { widths: [280, 440, 760], topics: ["clamp()", "vw"] },
);
box(
  "fluid",
  3,
  "Резиновая панель",
  "Ширина блока равна ширине родителя минус 48px, но не более 420px.",
  "Воспользуйтесь calc() и max-width.",
  { width: "calc(100% - 48px)", "max-width": "420px" },
  { widths: [320, 640], topics: ["calc()"] },
);
add(
  "mosaic",
  3,
  "Мозаика",
  "Задайте сетку из двух равных колонок, строки по 56px, зазоры 8px. Первую плитку растяните от первой до последней линии по горизонтали.",
  "Используйте grid-auto-rows и grid-column: 1 / -1.",
  {
    ".box": {
      display: "grid",
      "grid-template-columns": "1fr 1fr",
      "grid-auto-rows": "56px",
      gap: "8px",
    },
    ".box span:first-child": { "grid-column": "1 / -1" },
  },
  { topics: [":first-child"] },
);
add(
  "absolute",
  3,
  "Плавающий бейдж",
  "Создайте относительное позиционирование у .box. Абсолютно расположите B на 10px выше и на 8px правее внешнего края контейнера, поверните на 12 градусов через rotate.",
  "При выходе за границу нужны отрицательные top и right.",
  {
    ".box": { position: "relative" },
    [child]: {
      position: "absolute",
      top: "-10px",
      right: "-8px",
      rotate: "12deg",
    },
  },
);
add(
  "token",
  3,
  "Цветовой токен",
  "Объявите на .box переменную --ink со значением #5631cc. Примените её как цвет текста и как цвет сплошной рамки толщиной 3px.",
  "Два раза используйте var(--ink).",
  {
    ".box": {
      "--ink": "#5631cc",
      color: "var(--ink)",
      border: "3px solid var(--ink)",
    },
  },
  { topics: ["--*", "var()"], token: true },
);
box(
  "checker",
  3,
  "Шахматный фон",
  "Сделайте фон из conic-gradient с началом 90deg. Цвета #c4b5fd от 0 до 25%, #a78bfa до 50%, затем повторите обе четверти. Размер плитки 32px на 32px.",
  "В conic-gradient начальный угол записывается через from.",
  {
    "background-image":
      "conic-gradient(from 90deg,#c4b5fd 0 25%,#a78bfa 25% 50%,#c4b5fd 50% 75%,#a78bfa 75% 100%)",
    "background-size": "32px 32px",
  },
  { topics: ["conic-gradient()"] },
);
function adaptive(
  id,
  title,
  brief,
  hint,
  topics,
  solution,
  keys,
  extra = "",
  widths = [320, 480, 720],
) {
  tasks.push({
    id,
    title,
    brief,
    hint,
    topics,
    solution,
    checks: keys.map((key) => ({ sel: ".box", key })),
    starter: ".box {\n  \n}\n",
    tier: 4,
    xp: 100,
    widths,
    extra,
  });
}
adaptive(
  "breakpoints",
  "Три экрана",
  "Создайте Grid с равными колонками и зазором 8px. До 420px нужна одна колонка, от 420px две, от 640px три.",
  "Начните с узкого экрана и добавьте два @media с min-width.",
  ["display", "grid-template-columns", "gap", "@media"],
  `.box { display:grid; grid-template-columns:1fr; gap:8px; }
@media(min-width:420px){.box{grid-template-columns:repeat(2,1fr)}}
@media(min-width:640px){.box{grid-template-columns:repeat(3,1fr)}}`,
  ["display", "grid-template-columns", "gap"],
  "",
  [320, 419, 420, 639, 640, 720],
);
adaptive(
  "container",
  "Компонент без привязки к окну",
  "Родитель body уже является контейнером. Сделайте .box flex-колонкой с зазором 6px. При ширине контейнера от 450px переключите на ряд и увеличьте зазор до 18px.",
  "Используйте @container (min-width: 450px).",
  ["@container", "container-type", "display", "flex-direction", "gap"],
  `.box { display:flex; flex-direction:column; gap:6px }
@container (min-width:450px){.box{ flex-direction:row; gap:18px }}`,
  ["display", "flex-direction", "gap"],
  "body{container-type:inline-size;width:80%}",
  [340, 480, 580, 740],
);
adaptive(
  "elastic",
  "Автосетка",
  "Создайте Grid с зазором 12px и автоматически заполняйте ширину колонками минимум 110px, максимум 1fr. Пустые дорожки оставьте в сетке.",
  "Сочетайте repeat(auto-fill, …) и minmax().",
  ["grid-template-columns", "minmax()", "display", "gap"],
  ".box { display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:12px }",
  ["display", "grid-template-columns", "gap"],
);
adaptive(
  "final",
  "Мастер адаптива",
  "Сделайте сетку из трёх равных колонок. Зазор равен 3vw в пределах 8–24px, внутренние отступы 4vw в пределах 10–32px. На ширине меньше 500px перейдите к единственной колонке и центрируйте все элементы по обеим осям. На широком экране задайте растяжение по обеим осям.",
  "Скомбинируйте две функции clamp(), place-items и медиазапрос.",
  [
    "@media",
    "clamp()",
    "place-items",
    "padding",
    "gap",
    "display",
    "grid-template-columns",
  ],
  `.box {display:grid; grid-template-columns:repeat(3,1fr); place-items:stretch; gap:clamp(8px,3vw,24px); padding:clamp(10px,4vw,32px)}
@media(width < 500px){.box{grid-template-columns:1fr;place-items:center}}`,
  [
    "display",
    "grid-template-columns",
    "justify-items",
    "align-items",
    "gap",
    "padding",
  ],
  "",
  [240, 360, 499, 500, 720, 960],
);
// Each track starts from an example, then asks for a repair and an independent build.
export const tracks = [
  [
    "Основы",
    0,
    "padding",
    "Внутренние отступы отделяют содержимое от границы. Внешние сдвигают весь блок.",
    [
      [
        "Дайте буквам место",
        "Установите внутренний отступ 24px со всех сторон.",
        "Одно значение padding действует на все стороны.",
        { padding: "24px" },
      ],
      [
        "Верните ширину",
        "При ширине 220px отступы раздвигают блок. Включите их в общую ширину.",
        "Сравните content-box и border-box.",
        { width: "220px", "box-sizing": "border-box" },
        "width:220px;box-sizing:content-box",
      ],
      [
        "Бирка",
        "Соберите блок шириной 210px с отступами 12px по вертикали и 20px по горизонтали.",
        "В паре значений padding сначала идёт вертикаль.",
        { width: "210px", padding: "12px 20px" },
      ],
    ],
  ],
  [
    "Текст",
    0,
    "text-overflow",
    "Проверьте не только шрифт, но и поведение длинного имени в тесной строке.",
    [
      [
        "Заголовок",
        "Задайте размер текста 24px и насыщенность 700.",
        "Используйте font-size и font-weight.",
        { "font-size": "24px", "font-weight": "700" },
      ],
      [
        "Верните пробелы",
        "Текст слипся. Уберите отрицательное расстояние между буквами и задайте 2px.",
        "Измените letter-spacing.",
        { "letter-spacing": "2px" },
        "letter-spacing:-3px",
      ],
      [
        "Имя файла",
        "В блоке шириной 180px оставьте одну строку и покажите многоточие в конце. Скройте лишнее.",
        "Вместе работают overflow, white-space и text-overflow.",
        {
          width: "180px",
          overflow: "hidden",
          "white-space": "nowrap",
          "text-overflow": "ellipsis",
        },
      ],
    ],
  ],
  [
    "Оформление",
    1,
    "border-radius",
    "Скругление меняет контур, тень добавляет глубину, не увеличивая ширину.",
    [
      [
        "Плавный край",
        "Скруглите углы на 20px.",
        "Все четыре угла задаются через border-radius.",
        { "border-radius": "20px" },
      ],
      [
        "Проявите рамку",
        "Сохраните ширину 3px и цвет #663399. Сделайте рамку сплошной.",
        "Без стиля граница не рисуется.",
        { border: "3px solid #663399" },
        "border:3px none #663399",
      ],
      [
        "Объём",
        "Скруглите углы на 18px. Добавьте тень без сдвига по X, вниз на 8px, с размытием 16px цвета #604090.",
        "В box-shadow сначала запишите два смещения.",
        { "border-radius": "18px", "box-shadow": "0 8px 16px #604090" },
      ],
    ],
  ],
  [
    "Позиционирование",
    1,
    "position",
    "Относительное позиционирование сохраняет место блока. Абсолютное выводит его из потока.",
    [
      [
        "Сдвиг вниз",
        "Задайте относительную позицию и сместите блок на 18px вниз через top.",
        "Для position используйте relative.",
        { position: "relative", top: "18px" },
      ],
      [
        "Оживите left",
        "Сдвиньте блок от исходного места на 14px вправо. Сохраните left.",
        "При static смещения не действуют.",
        { position: "relative", left: "14px" },
        "position:static;left:14px",
      ],
      [
        "Угол окна",
        "Закрепите блок относительно окна в 12px от правого и 20px от нижнего края.",
        "Понадобятся fixed, right и bottom.",
        { position: "fixed", right: "12px", bottom: "20px" },
      ],
    ],
  ],
  [
    "Flexbox",
    1,
    "justify-content",
    "По умолчанию главная ось идёт вдоль строки. justify-content распределяет свободное место.",
    [
      [
        "Центр ряда",
        "Включите Flexbox и поставьте элементы по центру главной оси.",
        "Добавьте justify-content к display: flex.",
        { display: "flex", "justify-content": "center" },
      ],
      [
        "Освободите место",
        "Прижмите элементы вправо через flex-end. Замените ширину по содержимому на 90%.",
        "При max-content для выравнивания не остаётся места.",
        { display: "flex", width: "90%", "justify-content": "flex-end" },
        "display:flex;width:max-content;justify-content:flex-end",
      ],
      [
        "Панель действий",
        "Разнесите крайние элементы по краям ряда Flexbox, по вертикали выровняйте все по центру.",
        "Сравните space-between и space-around.",
        {
          display: "flex",
          "justify-content": "space-between",
          "align-items": "center",
        },
      ],
    ],
  ],
  [
    "Grid",
    2,
    "grid-template-columns",
    "Доли fr делят свободное место после вычета зазоров.",
    [
      [
        "Две дорожки",
        "Создайте сетку из двух равных колонок по 1fr.",
        "Назначьте display: grid и задайте шаблон колонок.",
        { display: "grid", "grid-template-columns": "1fr 1fr" },
      ],
      [
        "Лишняя ширина",
        "Исправьте переполнение. Оставьте зазор 16px, ширину колонок задайте в равных долях.",
        "Две половины по 50% не учитывают зазор.",
        { display: "grid", gap: "16px", "grid-template-columns": "1fr 1fr" },
        "display:grid;grid-template-columns:50% 50%;gap:16px",
      ],
      [
        "Витрина",
        "Сделайте сетку из трёх колонок в пропорции 1 к 2 к 1 с зазором 8px.",
        "Для средней колонки возьмите 2fr.",
        { display: "grid", "grid-template-columns": "1fr 2fr 1fr", gap: "8px" },
      ],
    ],
  ],
  [
    "Адаптивность",
    2,
    "clamp()",
    "Ограничьте размеры снизу и сверху и проверьте поведение между границами.",
    [
      [
        "Резиновая ширина",
        "Дайте блоку ширину 75% от родителя.",
        "Процент зависит от ширины контейнера.",
        { width: "75%" },
      ],
      [
        "Ограничьте рост",
        "Сохраните ширину 90% и ограничьте её сверху 320px.",
        "Замените min-width на max-width.",
        { width: "90%", "max-width": "320px", "min-width": "0px" },
        "width:90%;min-width:320px",
      ],
      [
        "Гибкая подпись",
        "Задайте размер текста 5vw в пределах от 14px до 28px.",
        "Используйте clamp с тремя аргументами.",
        { "font-size": "clamp(14px,5vw,28px)" },
      ],
    ],
  ],
  [
    "Анимации",
    2,
    "animation",
    "Ключевые кадры определяют движение, а свойства animation задают время и повторы.",
    [
      [
        "Поворот",
        "Поверните карточку на 8 градусов по часовой стрелке.",
        "Используйте transform с rotate и единицей deg.",
        { transform: "rotate(8deg)" },
      ],
      [
        "Запустите движение",
        "Для готовых кадров drift сохраните бесконечное повторение и задайте длительность 2s.",
        "При нулевой длительности кадры не видны.",
        {
          "animation-name": "drift",
          "animation-duration": "2s",
          "animation-iteration-count": "infinite",
        },
        "animation:drift 0s infinite",
      ],
      [
        "Маятник",
        "Запустите drift на 1.5s с равномерной скоростью, бесконечным повтором и чередованием направлений.",
        "Используйте linear и alternate.",
        {
          "animation-name": "drift",
          "animation-duration": "1.5s",
          "animation-iteration-count": "infinite",
          "animation-timing-function": "linear",
          "animation-direction": "alternate",
        },
      ],
    ],
  ],
].map(([name, tier, topic, description, steps], i) => {
  const units = steps.map(([title, brief, hint, style, broken], j) => {
    const id = "path-" + i + "-" + j;
    const options = { track: i, step: j, topics: [topic] };
    if (i === 1)
      options.html = '<div class="box">Закат-на-берегу-тихого-озера.png</div>';
    if (i === 6) options.widths = [240, 410, 780];
    if (i === 7)
      options.extra =
        "@keyframes drift{from{transform:translateX(-15px)}to{transform:translateX(15px)}}";
    box(id, tier, title, brief, hint, style, options);
    const task = tasks.at(-1);
    if (j === 0) task.starter = "/* Повторите пример */\n.box {\n  \n}";
    if (broken)
      task.starter = ".box {\n  " + broken.split(";").join(";\n  ") + ";\n}";
    return task;
  });
  return { name, topic, description, units };
});
export { tasks };
export const related = (a) => tasks.filter((t) => t.topics.includes(a.n));
