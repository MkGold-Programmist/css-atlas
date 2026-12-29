// Рецепты показывают, на каком уровне работает каждое объявление.
const flexContainer = [
  "gap",
  "justify-content",
  "align-items",
  "flex-direction",
  "flex-wrap",
  "align-content",
  "row-gap",
  "column-gap",
  "flex-flow",
];
const flexItem = [
  "flex",
  "align-self",
  "order",
  "flex-grow",
  "flex-shrink",
  "flex-basis",
];
const gridContainer = [
  "grid",
  "grid-template",
  "justify-content",
  "align-content",
  "row-gap",
  "column-gap",
  "grid-template-columns",
  "gap",
  "grid-template-rows",
  "place-items",
  "grid-auto-flow",
  "align-items",
  "justify-items",
  "grid-auto-rows",
  "grid-auto-columns",
  "grid-template-areas",
  "place-content",
];
const gridItem = [
  "grid-column-start",
  "grid-column-end",
  "grid-row-start",
  "grid-row-end",
  "grid-column",
  "grid-row",
  "grid-area",
  "align-self",
  "justify-self",
  "place-self",
  "order",
];
const display = {
  flex: [flexContainer, flexItem],
  grid: [gridContainer, gridItem],
  block: [
    ["width", "margin", "padding", "max-width", "box-sizing", "border-radius"],
  ],
  inline: [
    [
      "color",
      "line-height",
      "font-size",
      "vertical-align",
      "text-decoration",
      "white-space",
    ],
  ],
  "inline-block": [
    ["width", "padding", "vertical-align", "margin", "border-radius"],
  ],
  none: [["visibility", "opacity", "pointer-events"]],
  contents: [["color", "font-weight", "line-height"]],
  "flow-root": [
    ["padding", "background-color"],
    ["float", "margin"],
  ],
  "list-item": [["list-style-type", "list-style-position", "padding", "color"]],
  table: [["border-spacing", "border-collapse", "table-layout", "width"]],
};
export const families = [
  [/^grid|^place-|^justify-(self|items)/, "grid", gridContainer, gridItem],
  [
    /^flex|^(align-|gap|row-gap|column-gap|justify-content|order)/,
    "flex",
    flexContainer,
    flexItem,
  ],
  [
    /^(position|inset|z-index|top$|bottom$|left$|right$)/,
    "position",
    ["position", "top", "left", "right", "bottom", "z-index", "transform"],
  ],
  [
    /^(font|letter|line-|text|word|white|hyphen|direction|writing|color$)/,
    "text",
    [
      "font-size",
      "line-height",
      "font-weight",
      "letter-spacing",
      "color",
      "text-align",
      "text-transform",
      "text-decoration",
    ],
  ],
  [
    /^(margin|padding|width|height|box-sizing|aspect-ratio|inline-size|block-size|min-|max-)/,
    "size",
    [
      "width",
      "padding",
      "box-sizing",
      "margin",
      "max-width",
      "aspect-ratio",
      "border",
    ],
  ],
  [
    /^(border|outline|corner|box-shadow)/,
    "edge",
    [
      "border",
      "border-radius",
      "background-color",
      "padding",
      "box-shadow",
      "outline",
      "outline-offset",
    ],
  ],
  [
    /^(background|mix-blend)/,
    "background",
    [
      "background-image",
      "background-size",
      "background-position",
      "background-repeat",
      "background-blend-mode",
      "background-color",
    ],
  ],
  [
    /^(transform|rotate|scale|translate|perspective|backface)/,
    "transform",
    [
      "transform",
      "transform-origin",
      "translate",
      "rotate",
      "scale",
      "transition",
    ],
  ],
  [
    /^transition/,
    "transition",
    [
      "transition-property",
      "transition-duration",
      "transition-timing-function",
      "transition-delay",
      "transform",
    ],
  ],
  [
    /^animation/,
    "animation",
    [
      "animation-name",
      "animation-duration",
      "animation-timing-function",
      "animation-iteration-count",
      "animation-direction",
      "animation-delay",
      "animation-fill-mode",
    ],
  ],
  [
    /^(overflow|scroll|overscroll|resize)/,
    "scroll",
    [
      "overflow",
      "height",
      "width",
      "scroll-snap-type",
      "scroll-behavior",
      "scrollbar-color",
      "resize",
    ],
  ],
  [
    /^(object-|image-)/,
    "media",
    ["object-fit", "object-position", "width", "height", "border-radius"],
  ],
  [
    /^(clip|mask|filter|backdrop|opacity|visibility|isolation)/,
    "fx",
    ["border-radius", "filter", "opacity", "box-shadow", "transform"],
  ],
  [
    /^(cursor|user-select|pointer|touch|appearance|caret|accent|field)/,
    "form",
    ["cursor", "color", "accent-color", "outline", "user-select"],
  ],
  [
    /^(column|break-|page|orphans|widows)/,
    "columns",
    [
      "column-count",
      "column-gap",
      "column-rule",
      "column-width",
      "break-inside",
    ],
  ],
  [
    /^(list-|counter|content$|quotes)/,
    "list",
    ["list-style-type", "list-style-position", "color", "padding"],
  ],
  [
    /^(stroke|fill|paint|vector|cx|cy|r$|rx|ry|x$|y$|d$)/,
    "svg",
    ["fill", "stroke", "stroke-width", "stroke-dasharray", "fill-opacity"],
  ],
  [
    /^(container|contain)/,
    "container",
    ["container-type", "container-name", "width", "contain", "padding"],
  ],
  [
    /^(float|clear|shape-)/,
    "float",
    ["float", "width", "margin", "shape-outside", "shape-margin"],
  ],
  [
    /^(table|caption|empty-cells)/,
    "table",
    ["table-layout", "border-collapse", "border-spacing", "width"],
  ],
];
export const demoValues = {
  gap: "12px",
  "justify-content": "space-between",
  "align-items": "center",
  "flex-direction": "column",
  "flex-wrap": "wrap",
  "align-content": "space-around",
  "row-gap": "16px",
  "column-gap": "18px",
  "flex-flow": "row wrap",
  "align-self": "flex-end",
  order: "-1",
  flex: "1 1 80px",
  "flex-grow": "1",
  "flex-shrink": "0",
  "flex-basis": "100px",
  "grid-template-columns": "1fr 2fr 1fr",
  "grid-template-rows": "repeat(2, 60px)",
  "grid-template-areas": '"a a" "b c"',
  "grid-auto-flow": "column",
  "grid-column": "span 2",
  "grid-row": "span 2",
  "grid-area": "1 / 1 / 2 / 3",
  "place-items": "center",
  "justify-items": "end",
  "justify-self": "end",
  "place-self": "center",
  "place-content": "center",
  "grid-auto-rows": "56px",
  "grid-auto-columns": "80px",
  position: "relative",
  top: "14px",
  left: "24px",
  right: "10px",
  bottom: "12px",
  "z-index": "2",
  width: "72%",
  height: "116px",
  "max-width": "240px",
  margin: "12px auto",
  padding: "18px",
  "box-sizing": "border-box",
  "aspect-ratio": "2 / 1",
  border: "3px solid #603aca",
  "border-radius": "18px",
  "box-shadow": "5px 6px 0 #9568fa",
  "background-color": "#c9b2ff",
  color: "#5128a5",
  "line-height": "1.6",
  "font-size": "22px",
  "font-weight": "700",
  "letter-spacing": "2px",
  "text-align": "center",
  "vertical-align": "middle",
  "text-decoration": "underline",
  "text-transform": "uppercase",
  "white-space": "nowrap",
  "text-overflow": "ellipsis",
  overflow: "hidden",
  outline: "2px solid #8450ef",
  "outline-offset": "5px",
  "background-image": "linear-gradient(125deg, #a490fc, #70e6da)",
  "background-repeat": "no-repeat",
  "background-size": "60% 80%",
  "background-position": "center",
  "background-blend-mode": "multiply",
  transform: "rotate(-8deg)",
  "transform-origin": "top left",
  rotate: "12deg",
  scale: ".85",
  translate: "18px",
  transition: "transform .5s ease",
  "transition-property": "transform",
  "transition-duration": ".8s",
  "transition-delay": ".15s",
  "transition-timing-function": "ease-in-out",
  "animation-name": "wave",
  "animation-duration": "1.5s",
  "animation-iteration-count": "infinite",
  "animation-direction": "alternate",
  "animation-timing-function": "ease-in-out",
  "animation-delay": ".5s",
  "object-fit": "cover",
  "object-position": "top left",
  opacity: ".65",
  filter: "grayscale(1)",
  visibility: "hidden",
  "pointer-events": "none",
  cursor: "pointer",
  "user-select": "none",
  "column-count": "2",
  "column-rule": "2px solid #9061ff",
  "list-style-type": "square",
  "list-style-position": "inside",
  float: "left",
  "border-spacing": "8px",
  "border-collapse": "collapse",
  "table-layout": "fixed",
  "container-type": "inline-size",
  "container-name": "card",
  fill: "#9e7dfc",
  stroke: "#ff895c",
  "stroke-width": "5px",
  "stroke-dasharray": "6 4",
};
export const companionHelp = {
  gap: "Расстояние между соседними элементами. По внешним краям контейнера зазора нет.",
  "align-items":
    "Выравнивает все элементы по поперечной оси. В обычной строке это вертикаль.",
  "justify-content":
    "Распределяет свободное место вдоль главной оси. При column она идёт сверху вниз.",
  "flex-direction":
    "Задаёт главную ось. При смене row на column меняется и направление выравнивания.",
  "flex-wrap":
    "Разрешает перенос на новую линию. Сузьте контейнер, чтобы увидеть перенос.",
  "align-content":
    "Распределяет сами линии при переносе. Нужны wrap, несколько линий и свободное место.",
  "align-self": "Переопределяет align-items только для выбранного потомка.",
  "flex-grow":
    "Задаёт долю свободного пространства, которую получит этот элемент.",
  "flex-shrink":
    "Определяет, насколько элемент может сжаться при нехватке места.",
  "flex-basis":
    "Устанавливает исходный размер до распределения свободного места.",
  order:
    "Меняет визуальный порядок, сохраняя порядок в HTML. Меньшие числа идут раньше.",
  flex: "Объединяет рост, сжатие и базовый размер в одном объявлении.",
  "grid-template-columns":
    "Описывает колонки. В записи 1fr 2fr 1fr средняя получает вдвое больше свободного места.",
  "grid-template-rows":
    "Перечисляет размеры строк сетки. repeat() повторяет один шаблон.",
  "grid-column":
    "Определяет положение элемента по колонкам. span 2 занимает две соседние дорожки.",
  "grid-row":
    "Определяет положение элемента по строкам. span 2 растягивает его на две строки.",
  "place-items":
    "Объединяет align-items и justify-items для содержимого всех ячеек.",
  "grid-auto-flow": "Задаёт порядок заполнения свободных ячеек.",
};
export function familyOf(a) {
  return (
    families.find(([pattern]) => pattern.test(a.n)) || [
      null,
      "base",
      ["width", "padding", "background-color", "border-radius"],
    ]
  );
}
export function layoutKind(v) {
  if (v === "inline-flex" || v.endsWith(" flex")) return "flex";
  if (v === "inline-grid" || v.endsWith(" grid")) return "grid";
  if (v.includes("table")) return "table";
  return v;
}
export function partners(a, v) {
  const n = a.n;
  if (n === "display") return display[layoutKind(v)] || display.block;
  if (n === "position") {
    if (v === "static") return [["margin", "padding", "width", "display"]];
    if (v === "sticky")
      return [["top", "z-index", "background-color", "padding"]];
    return [["top", "left", "z-index", "right", "bottom", "transform"]];
  }
  if (n === "text-overflow")
    return [["overflow", "white-space", "width", "font-size"]];
  if (n === "background")
    return [
      [
        "background-size",
        "background-position",
        "background-repeat",
        "border-radius",
      ],
    ];
  if (n === "object-fit")
    return [["width", "height", "object-position", "border-radius"]];
  if (n === "gap")
    return [
      [
        "display",
        "justify-content",
        "align-items",
        "flex-wrap",
        "grid-template-columns",
      ],
    ];
  if (n === "--*") return [["background-color", "color", "border-radius"]];
  if (n === "content")
    return [["color", "font-size", "font-weight", "background-color"]];
  const [, kind, container, items = []] = familyOf(a);
  if (["flex", "grid"].includes(kind))
    return [["display", ...container], items];
  return [container, items];
}
