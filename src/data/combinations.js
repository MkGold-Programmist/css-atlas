import { collection } from "./collection.js";
// Each demo uses its own class names. Variables are rendered as real CSS in the playground.
const range = (label, min, max, initial, unit = "px", step = 1) => ({
  label,
  min,
  max,
  initial,
  unit,
  step,
});
const tiles = Array.from(
  { length: 6 },
  (_, i) => "<span>" + String.fromCharCode(65 + i) + "</span>",
).join("");
export const combinations = [
  {
    id: "glass",
    name: "Матовое стекло",
    category: "Эффекты",
    text: "Полупрозрачная поверхность пропускает цвет, а backdrop-filter размывает только то, что находится за ней. Уменьшите размытие до нуля и сравните края кругов.",
    topics: [
      "backdrop-filter",
      "background",
      "border-radius",
      "box-shadow",
      "radial-gradient()",
    ],
    color: "#855aff",
    controls: {
      blur: range("Размытие", 0, 32, 13),
      radius: range("Скругление", 0, 52, 20),
    },
    html: '<div class="glass-scene">\n  <div class="glass">CSS Atlas<small>GLASS  /  01</small></div>\n</div>',
    css: `.glass-scene {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 214px;
  background:
    radial-gradient(circle at 28% 32%, var(--tone) 0 57px, transparent 58px),
    radial-gradient(circle at 70% 74%, #ff7fbd 0 51px, transparent 52px),
    linear-gradient(120deg, #241941, #151e47);
}
.glass {
  width: min(56%, 215px);
  padding: 22px;
  box-sizing: border-box;
  color: white;
  font: 700 21px system-ui;
  background: #ffffff26;
  backdrop-filter: blur(var(--blur));
  border: 1px solid #ffffff73;
  border-radius: var(--radius);
  box-shadow: 0 14px 34px #0b082340;
}
.glass small {
  display: block;
  margin-top: 22px;
  font: 11px monospace;
  letter-spacing: 2px;
}`,
  },
  {
    id: "grid",
    name: "Сетка без медиазапросов",
    category: "Раскладка",
    text: "auto-fit подбирает число колонок по доступной ширине. minmax() ограничивает размер карточек, а min() позволяет уместить одну карточку даже на очень узком экране.",
    topics: [
      "display",
      "grid-template-columns",
      "gap",
      "repeat()",
      "minmax()",
      "min()",
      "fr",
    ],
    color: "#42ddc1",
    controls: {
      tile: range("Минимальная ширина", 48, 225, 96),
      space: range("Зазор", 0, 24, 9),
    },
    html: '<div class="tiles">' + tiles + "</div>",
    css: `.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--tile)), 1fr));
  gap: var(--space);
  width: min(90%, 380px);
}
.tiles span {
  display: grid;
  place-items: center;
  min-height: 48px;
  background: var(--tone);
  color: #191633;
  border-radius: 12px;
  font: 700 15px system-ui;
}
.tiles span:nth-child(3n + 2) { background: #c6aaff; }
.tiles span:nth-child(3n) { background: #ffcb88; }`,
  },
  {
    id: "type",
    name: "Градиентный заголовок",
    category: "Текст",
    text: "Фон обрезается по контуру букв. Прозрачная заливка применяется только при поддержке background-clip. Размер текста подстраивается под окно через clamp().",
    topics: [
      "background-clip",
      "linear-gradient()",
      "color",
      "font-size",
      "clamp()",
      "letter-spacing",
      "@supports",
    ],
    color: "#ff72a8",
    controls: {
      angle: range("Направление", 0, 360, 115, "deg"),
      tracking: range("Интервал", -6, 6, -3),
    },
    html: '<strong class="aurora">Aurora</strong>',
    css: `.aurora {
  font: 900 clamp(42px, 18vw, 96px)/1.2 system-ui;
  letter-spacing: var(--tracking);
  color: var(--tone);
}
@supports (background-clip: text) {
  .aurora {
    background-image: linear-gradient(var(--angle), #ffcf72, var(--tone), #825cff);
    background-clip: text;
    color: transparent;
  }
}`,
  },
  {
    id: "ring",
    name: "Круговой прогресс",
    category: "Интерфейс",
    text: "Конический градиент закрашивает часть окружности, а внутренний круг оставляет видимой полоску нужной толщины. Число в центре задаётся тем же параметром, что и угол.",
    topics: [
      "conic-gradient()",
      "aspect-ratio",
      "place-items",
      "border-radius",
      "padding",
    ],
    color: "#ac89ff",
    controls: {
      percent: range("Прогресс", 0, 100, 72, "%"),
      thickness: range("Толщина", 3, 32, 13),
    },
    html: '<div class="meter"><strong>{{percent}}</strong></div>',
    css: `.meter {
  width: 138px;
  aspect-ratio: 1;
  border-radius: 50%;
  box-sizing: border-box;
  padding: var(--thickness);
  background: conic-gradient(var(--tone) var(--percent), #373450 0);
}
.meter strong {
  display: grid;
  place-items: center;
  height: 100%;
  border-radius: 50%;
  background: #19162b;
  color: white;
  font: 700 28px system-ui;
}`,
  },
  {
    id: "neon",
    name: "Кнопка с подсветкой",
    category: "Интерфейс",
    text: "Наведите курсор или перейдите к кнопке клавишей Tab. Тень добавляет цветное свечение, а transform приподнимает кнопку без сдвига соседних элементов.",
    topics: [
      "box-shadow",
      "transition",
      "transform",
      ":hover",
      ":focus-visible",
      "color-mix()",
    ],
    color: "#75e0ff",
    controls: {
      glow: range("Свечение", 0, 50, 24),
      lift: range("Подъём", 0, 22, 7),
    },
    html: '<button class="neon" type="button">Попробовать</button>',
    css: `.neon {
  color: var(--tone);
  border: 2px solid currentColor;
  border-radius: 40px;
  padding: 15px 32px;
  background: #111527;
  font: 650 17px system-ui;
  cursor: pointer;
  box-shadow: 0 0 var(--glow) color-mix(in srgb, var(--tone) 48%, transparent);
  transition: transform .25s, background-color .25s;
}
.neon:is(:hover, :focus-visible) {
  transform: translateY(calc(-1 * var(--lift)));
  background-color: #292946;
}
@media (prefers-reduced-motion: reduce) {
  .neon { transition: none; }
}`,
  },
  {
    id: "paper",
    name: "Стопка карточек",
    category: "Эффекты",
    text: "Несколько теней с нулевым размытием создают цветные слои без дополнительной разметки. Первая тень в списке рисуется поверх остальных.",
    topics: ["box-shadow", "transform", "rotate()", "border-radius"],
    color: "#ffb760",
    controls: {
      offset: range("Смещение", 0, 16, 7),
      angle: range("Поворот", -20, 20, -7, "deg"),
    },
    html: '<div class="stack">Atlas.</div>',
    css: `.stack {
  width: 155px;
  padding: 25px 0;
  background: var(--tone);
  color: #201830;
  text-align: center;
  font: 900 32px system-ui;
  border-radius: 16px;
  transform: rotate(var(--angle));
  box-shadow:
    var(--offset) var(--offset) #fb729a,
    calc(2 * var(--offset)) calc(2 * var(--offset)) #9262ff;
}`,
  },
  {
    id: "tags",
    name: "Адаптивные теги",
    category: "Раскладка",
    text: "Flexbox переносит теги на следующую строку, когда места мало. Свойство gap меняет расстояния внутри и между рядами без отступа у внешних краёв.",
    topics: ["display", "flex-wrap", "justify-content", "gap", "padding"],
    color: "#c6a7ff",
    controls: {
      space: range("Зазор", 2, 22, 9),
      pad: range("Поля тега", 6, 30, 16),
    },
    html: '<div class="tags"><span>React</span><span>CSS</span><span>Grid</span><span>Vite</span><span>Flexbox</span><span>HTML</span></div>',
    css: `.tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space);
  width: min(94%, 360px);
}
.tags span {
  padding: 8px var(--pad);
  border-radius: 999px;
  background: var(--tone);
  color: #18152c;
  font: 600 15px system-ui;
}
.tags span:nth-child(even) {
  background: #a0ead4;
}`,
  },
  {
    id: "ellipsis",
    name: "Длинное имя файла",
    category: "Текст",
    text: "min-width: 0 разрешает подписи сжиматься внутри flex-строки. Три свойства обрезают длинный текст, сохраняя место для расширения файла.",
    topics: ["min-width", "flex", "text-overflow", "white-space", "overflow"],
    color: "#87d5ff",
    controls: {
      size: range("Ширина", 145, 470, 275),
      font: range("Кегль", 12, 24, 16),
    },
    html: '<div class="filename"><b>CSS</b><span>Адаптивная сетка для страницы каталога</span><strong>.css</strong></div>',
    css: `.filename {
  display: flex;
  align-items: center;
  width: min(92%, var(--size));
  padding: 14px;
  box-sizing: border-box;
  border-radius: 14px;
  background: #292642;
  color: white;
  font: 500 var(--font) system-ui;
}
.filename b {
  background: var(--tone);
  color: #221c37;
  border-radius: 8px;
  padding: 12px 8px;
  font-size: 12px;
  margin-right: 10px;
}
.filename span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.filename strong { color: var(--tone); }`,
  },
  {
    id: "loader",
    name: "Индикатор загрузки",
    category: "Движение",
    text: "Три точки используют одни ключевые кадры с разными задержками. При системном ограничении движения анимация отключается.",
    topics: [
      "animation",
      "animation-delay",
      "@keyframes",
      "transform",
      ":nth-child()",
      "@media",
    ],
    color: "#fb8eca",
    controls: {
      time: range("Период", 400, 2400, 950, "ms", 50),
      height: range("Высота волны", 4, 52, 24),
    },
    html: '<div class="loader" role="status" aria-label="Загрузка"><i></i><i></i><i></i></div>',
    css: `.loader { display: flex; gap: 12px; }
.loader i {
  width: 23px;
  height: 23px;
  border-radius: 50%;
  background: var(--tone);
  animation: atlas-wave var(--time) ease-in-out infinite;
}
.loader i:nth-child(2) { animation-delay: calc(var(--time) / 7); }
.loader i:nth-child(3) { animation-delay: calc(var(--time) * 2 / 7); }
@keyframes atlas-wave {
  0%, 100% { transform: translateY(0); opacity: .4; }
  50% { transform: translateY(calc(-1 * var(--height))); opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .loader i { animation: none; }
}`,
  },
  {
    id: "switch",
    name: "Переключатель без JS",
    category: "Интерфейс",
    text: "Нажмите переключатель. Флажок хранит состояние, а :checked управляет положением бегунка. Нативный input сохраняет поддержку клавиатуры.",
    topics: [
      "appearance",
      ":checked",
      "::before",
      "transition",
      "transform",
      ":focus-visible",
    ],
    color: "#67e6bf",
    controls: {
      size: range("Размер", 28, 78, 56),
      speed: range("Время перехода", 0, 900, 280, "ms", 20),
    },
    html: '<input class="switch" type="checkbox" checked aria-label="Уведомления">',
    css: `.switch {
  appearance: none;
  width: calc(var(--size) * 1.9);
  height: var(--size);
  padding: 5px;
  box-sizing: border-box;
  background: #77778d;
  border-radius: 99px;
  cursor: pointer;
  transition: background var(--speed);
}
.switch::before {
  content: "";
  display: block;
  height: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: white;
  box-shadow: 0 3px 8px #13142440;
  transition: transform var(--speed);
}
.switch:checked { background: var(--tone); }
.switch:checked::before { transform: translateX(calc(var(--size) * .9)); }
.switch:focus-visible { outline: 3px solid #8674f8; outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) {
  .switch, .switch::before { transition: none; }
}`,
  },
  {
    id: "orbit",
    name: "Орбитальная анимация",
    category: "Движение",
    text: "Вращается только орбита с маленькой точкой. Планета остаётся на месте, потому что её градиент нарисован на родительском элементе.",
    topics: [
      "animation",
      "@keyframes",
      "radial-gradient()",
      "position",
      "inset",
      "rotate",
    ],
    color: "#ff974d",
    controls: {
      radius: range("Радиус", 48, 86, 72),
      speed: range("Оборот", 2, 16, 6, "s"),
    },
    html: '<div class="planet"><i></i></div>',
    css: `.planet {
  width: 78px;
  aspect-ratio: 1;
  position: relative;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 24%, #fff8d0, var(--tone) 40%, #532361);
  box-shadow: 0 0 38px color-mix(in srgb, var(--tone) 35%, transparent);
}
.planet i {
  position: absolute;
  inset: calc(39px - var(--radius));
  border: 1px solid #a6a4d88c;
  border-radius: 50%;
  animation: orbit-turn var(--speed) linear infinite;
}
.planet i::before {
  content: "";
  position: absolute;
  top: -8px;
  left: calc(50% - 8px);
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #a5eafa;
}
@keyframes orbit-turn { to { rotate: 1turn; } }
@media (prefers-reduced-motion: reduce) {
  .planet i { animation: none; }
}`,
  },
  {
    id: "ticket",
    name: "Билет с перфорацией",
    category: "Эффекты",
    text: "Радиальная маска вырезает по полукругу на каждом краю. Через вырезы виден настоящий фон, поэтому под билет можно положить любой рисунок.",
    topics: [
      "mask-image",
      "mask-size",
      "radial-gradient()",
      "border-radius",
      "border-bottom",
    ],
    color: "#b4f178",
    controls: {
      cut: range("Вырез", 2, 26, 12),
      radius: range("Углы", 0, 32, 14),
    },
    html: '<div class="ticket"><b>CSS FEST</b><small>ADMIT ONE &nbsp; • &nbsp; A-24</small></div>',
    css: `.ticket {
  width: min(74%, 230px);
  border-radius: var(--radius);
  background: var(--tone);
  color: #211c33;
  text-align: center;
  mask-image: radial-gradient(circle var(--cut) at 0 50%, transparent 96%, black 100%), radial-gradient(circle var(--cut) at 100% 50%, transparent 96%, black 100%);
  mask-size: 100% 100%;
  mask-composite: intersect;
}
.ticket b {
  display: block;
  font: 900 24px/64px system-ui;
  border-bottom: 2px dashed #211c3355;
}
.ticket small {
  display: block;
  font: 600 14px/62px monospace;
}`,
  },
];

combinations.push(...collection);
