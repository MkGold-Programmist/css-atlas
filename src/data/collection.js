const motion = [
  [
    "fade",
    "Появление",
    "Fade In",
    "Прозрачность плавно меняется от нуля до единицы.",
    "from {opacity:0} to {opacity:1}",
  ],
  [
    "rise",
    "Подъём",
    "Slide Up",
    "Карточка поднимается снизу и постепенно становится видимой.",
    "from {transform:translateY(var(--amount));opacity:0}",
  ],
  [
    "zoom",
    "Приближение",
    "Zoom In",
    "Элемент вырастает из центра, не сдвигая соседей.",
    "from {transform:scale(.4);opacity:.2}",
  ],
  [
    "bounce",
    "Отскок",
    "Bounce",
    "После первого прыжка второй вдвое ниже.",
    "35% {transform:translateY(calc(-1 * var(--amount)))} 65% {transform:none} 82% {transform:translateY(calc(-.5 * var(--amount)))}",
  ],
  [
    "pulse",
    "Пульс",
    "Pulse",
    "В середине цикла кнопка увеличивается и отбрасывает ореол.",
    "50% {transform:scale(1.12);box-shadow:0 0 var(--amount) var(--tone)}",
  ],
  [
    "spin",
    "Вращение",
    "Rotate",
    "Один цикл поворачивает элемент на полный оборот.",
    "to {transform:rotate(1turn)}",
  ],
  [
    "float",
    "Парение",
    "Float",
    "Карточка плавно поднимается и возвращается к началу.",
    "50% {transform:translateY(calc(-1 * var(--amount)))}",
  ],
  [
    "shake",
    "Встряхивание",
    "Shake",
    "Короткие сдвиги влево и вправо привлекают внимание к ошибке.",
    "20%,60% {transform:translateX(calc(-.5 * var(--amount)))} 40%,80% {transform:translateX(calc(.5 * var(--amount)))}",
  ],
  [
    "shimmer",
    "Блик загрузки",
    "Shimmer",
    "Светлая полоса проходит по фону, пока загружаются данные.",
    "from {background-position:100% 0} to {background-position:0 0}",
  ],
  [
    "flip",
    "Переворот",
    "Flip",
    "Перспектива делает поворот вокруг вертикальной оси объёмным.",
    "from {transform:perspective(500px) rotateY(-180deg);opacity:0} to {transform:perspective(500px) rotateY(0)}",
  ],
];
const recipes = [
  [
    "sticky",
    "Липкая шапка",
    "Прокрутите список. Заголовок остаётся у верхней границы своего контейнера.",
    "position top overflow",
    "<b>Планы на лето</b><p>01 · Рассвет</p><p>02 · Озеро</p><p>03 · Лес</p><p>04 · Звёзды</p><p>05 · Море</p>",
    "height:136px;overflow:auto;display:block;}\n.demo b {display:block;position:sticky;top:0;background:var(--tone);padding:8px;",
  ],
  [
    "gallery",
    "Галерея с подписями",
    "Градиент затемняет низ миниатюры для контраста с подписью.",
    "display background align-items",
    "<span>Заря</span><span>Сумерки</span>",
    "display:grid;grid-template-columns:1fr 1fr;gap:8px;}\n.demo span {display:grid;align-items:end;height:100px;padding:8px;border-radius:12px;background:linear-gradient(transparent,#221536),radial-gradient(circle at 60% 30%,#fff4cb 12%,transparent 13%),linear-gradient(45deg,var(--tone),#ffbeb4); } .demo span+span {filter:hue-rotate(55deg);",
  ],
  [
    "price",
    "Карточка цены",
    "Выделите стоимость крупным шрифтом, а период оставьте на второй строке.",
    "display font-size gap",
    "<small>Подписка</small><strong>390 ₽</strong><small>в месяц</small>",
    "display:grid;gap:6px;background:var(--tone);text-align:center;} .demo strong{font-size:36px;",
  ],
  [
    "tooltip",
    "Всплывающая подсказка",
    "Наведите указатель на кнопку или перейдите к ней клавишей Tab. Позиция подсказки зависит от кнопки.",
    "position visibility transform",
    '<button aria-describedby="tip">Что это?<span role="tooltip" id="tip">Подсказка</span></button>',
    "text-align:center;} .demo button{position:relative;border:0;border-radius:10px;background:var(--tone);color:white;padding:10px;} .demo span{position:absolute;bottom:110%;left:50%;transform:translateX(-50%);visibility:hidden;background:#151426;color:white;padding:8px;border-radius:8px;} .demo button:is(:hover,:focus) span{visibility:visible;",
  ],
  [
    "lines",
    "Обрезка двух строк",
    "Браузер оставит две строки и добавит многоточие при переполнении. Измените ширину, чтобы сравнить окончания.",
    "overflow -webkit-line-clamp display",
    "<div>Вечером за холмами загораются первые звёзды, а в воде отражаются огни далёкого города. На берегу уже собираются встречать луну.</div>",
    "border-left:4px solid var(--tone);} .demo div{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;",
  ],
  [
    "focus",
    "Форма с фокусом",
    "Нажмите Tab или выберите поле. Рамка охватывает всю группу благодаря :focus-within.",
    "outline :focus-within",
    "<label>Имя <input placeholder='Анна'></label>",
    "outline:2px solid transparent;} .demo:focus-within{outline-color:var(--tone);} .demo input{box-sizing:border-box;width:100%;margin-top:8px;padding:10px;border-radius:8px;border:none;",
  ],
  [
    "lift",
    "Парящая кнопка",
    "При наведении или фокусе кнопка поднимается. Переход смягчает изменение тени и положения.",
    "transform transition box-shadow",
    "<button>Поднять</button>",
    "text-align:center;} .demo button{padding:14px;background:var(--tone);border:none;border-radius:12px;color:white;transition:transform .25s,box-shadow .25s;} .demo button:is(:hover,:focus-visible){transform:translateY(-6px);box-shadow:0 10px 22px #06042077;",
  ],
  [
    "press",
    "Нажатие",
    "Удерживайте кнопку. Смещение вниз уменьшает видимую высоту тени.",
    "transform :active box-shadow",
    "<button>Нажать</button>",
    "text-align:center;} .demo button{padding:14px;background:var(--tone);color:white;border:none;border-radius:12px;box-shadow:0 5px #322257;} .demo button:active{transform:translateY(5px);box-shadow:none;",
  ],
  [
    "prism",
    "Градиентная рамка",
    "Два слоя фона закрашивают внутреннюю область и прозрачную рамку отдельно.",
    "border background background-clip",
    "Северное сияние",
    "border:4px solid transparent;background:linear-gradient(#241f3b,#241f3b) padding-box,linear-gradient(120deg,var(--tone),#ffbdcf,#93ffea) border-box;",
  ],
  [
    "glint",
    "Переливающийся текст",
    "Градиент движется только внутри контуров букв.",
    "background-clip animation",
    "Сияние",
    "font:bold 32px system-ui;background:linear-gradient(100deg,var(--tone),white,var(--tone)) 0 0/200% 100% text;color:transparent;animation:glint 3s linear infinite;} @keyframes glint {to {background-position:200% 0;}} @media(prefers-reduced-motion:reduce){.demo {animation:none;}",
  ],
  [
    "aurora",
    "Анимированный фон",
    "Увеличенный фон плавно перемещается между двумя краями карточки.",
    "background-position animation",
    "Аврора",
    "background:linear-gradient(120deg,var(--tone),#a33070,#265493) 0 0/300% 100%;animation:sky 4s ease infinite alternate;} @keyframes sky {to {background-position:100% 0;}} @media(prefers-reduced-motion:reduce){.demo {animation:none;}",
  ],
  [
    "depth",
    "Объёмная карточка",
    "Наведите указатель на карточку. Перспектива создаёт разницу между ближним и дальним краем.",
    "transform perspective",
    "CSS Atlas",
    "background:var(--tone);transition:transform .3s;} .demo:hover{transform:perspective(400px) rotateY(-24deg) rotateX(12deg);",
  ],
];
const snippets = [
  [
    "variables",
    "Переменные",
    "var()",
    "Задайте цвет в одном месте. Второй аргумент var() подставляется, если переменная не определена.",
    "--accent:var(--tone);border:3px solid var(--accent, pink);",
    "var(--accent, pink)",
  ],
  [
    "clamp",
    "Гибкий размер",
    "clamp()",
    "Шрифт растёт вместе с окном. Нижний предел 16px, верхний 32px.",
    "font-size:clamp(16px,6vw,32px);",
    "clamp(16px, 6vw, 32px)",
  ],
  [
    "minmax",
    "Гибкие колонки",
    "minmax()",
    "Сузьте сцену. Если места меньше чем на две колонки по 100px и зазор, элементы встанут друг под другом.",
    "display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;",
    "repeat(auto-fit, minmax(100px, 1fr))",
  ],
  [
    "media",
    "Условие окна",
    "@media",
    "На ширине окна до 400px фон станет фиолетовым.",
    "} @media(max-width:400px){.demo{background:var(--tone);}",
    "@media (max-width: 400px) { .demo { padding: 8px; } }",
  ],
  [
    "container",
    "Условие контейнера",
    "@container",
    "Когда внутри карточки меньше 200px, подпись становится жирной и розовой.",
    "container-type:inline-size;} @container (width < 200px){.demo span{font-weight:bold;color:pink;}",
    "@container (width < 200px) { span { color: pink; } }",
  ],
  [
    "supports",
    "Поддержка браузером",
    "@supports",
    "Если браузер поддерживает Grid, вторая строка будет выровнена по правому краю.",
    "} @supports(display:grid){.demo{display:grid;}.demo span:last-child{justify-self:end;}",
    "@supports (display: grid) { .demo { display: grid; } }",
  ],
  [
    "frames",
    "Ключевые кадры",
    "@keyframes",
    "На середине цикла карточка слегка наклоняется.",
    "animation:tilt 2s infinite;} @keyframes tilt{50%{transform:rotate(5deg);}} @media(prefers-reduced-motion:reduce){.demo{animation:none;}",
    "@keyframes tilt { 50% { transform: rotate(5deg); } }",
  ],
  [
    "has",
    "Состояние потомка",
    ":has()",
    "Отметьте флажок. Контейнер меняет фон, когда внутри есть отмеченное поле.",
    "} .demo:has(:checked){background:var(--tone);",
    ".demo:has(:checked) { background: purple; }",
  ],
];
const range = (label, min, max, initial, unit = "px", step = 1) => ({
  label,
  min,
  max,
  initial,
  unit,
  step,
});
export const collection = [
  ...motion.map(([id, name, en, text, frames]) => ({
    id,
    name,
    en,
    text,
    category: "Анимации",
    topics: [
      "animation",
      "@keyframes",
      "animation-duration",
      "animation-direction",
    ],
    color: "#7952d6",
    controls: {
      duration: range("Длительность", 0.2, 5, 1.4, "s", 0.1),
      delay: range("Задержка", 0, 3, 0, "s", 0.1),
      ...(frames.includes("amount")
        ? { amount: range("Амплитуда", 4, 48, 24) }
        : {}),
    },
    html: '<button class="demo">' + en + "</button>",
    css:
      ".demo {\n  padding:22px 32px; border:none; border-radius:20px;\n  font:bold 22px system-ui; color:white;\n  background:" +
      (id === "shimmer"
        ? "linear-gradient(100deg,var(--tone) 30%,#ffe4ff,var(--tone) 70%) 0 0/300% 100%"
        : "var(--tone)") +
      ";\n}\n.demo{{trigger}} {\n  animation:" +
      id +
      " var(--duration) {{ease}} var(--delay) {{repeat}} {{direction}} both;\n}\n@keyframes " +
      id +
      " {\n  " +
      frames +
      "\n}\n@media (prefers-reduced-motion: reduce) {\n  .demo {animation:none!important}\n}",
  })),
  ...[
    ...recipes,
    ...snippets.map(([id, name, topic, text, css, short]) => [
      id,
      name,
      text,
      topic,
      id === "has"
        ? '<label><input type="checkbox"> Выбрать</label>'
        : "<span>CSS </span><span>Atlas</span>",
      css,
      short,
    ]),
  ].map(([id, name, text, topics, body, css, short]) => ({
    id,
    name,
    text,
    topics: topics.split(" "),
    short,
    category: short ? "Синтаксис" : "Интерфейс",
    color: "#7550c7",
    controls: {
      size: range("Ширина блока", 130, 450, 270),
      space: range("Отступ", 4, 36, 18),
    },
    html: '<div class="demo">' + body + "</div>",
    css:
      ".demo {\n box-sizing:border-box; width:min(94%,var(--size)); padding:var(--space);\n border-radius:16px; background:color-mix(in srgb,var(--tone) 32%,#19172d);color:white;\n " +
      css +
      "\n}",
  })),
];
