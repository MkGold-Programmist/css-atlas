import { byName, db } from "../data/catalog.js";
import {
  familyOf,
  partners,
  layoutKind,
  demoValues,
  companionHelp,
} from "../data/companions.js";
import { cssKey, canUse, optionsFor } from "./lessonOptions.js";
import { describe } from "../data/lessonHelp.js";
import { articleURL } from "./routes.js";
import { cascade } from "../data/lessonValues.js";

export const lessonLink = (a, v) =>
  articleURL(a) + "?value=" + encodeURIComponent(v);
export const trainingId = (a, v, step = 1) =>
  "lesson:" + a.n + ":" + step + ":" + v;
const item = ".box > :nth-child(2)";
const words = "Длинный заголовок на карточке товара";
const letters = ["A", "B", "C"];
const basic = `* { box-sizing: border-box; }
body {
  margin: 0; min-height: 100vh; padding: 20px;
  display: grid; grid-template-columns: minmax(0,1fr); place-items: center;
  font: 600 16px/1.5 system-ui; color: #231941;
  background: radial-gradient(#afa5eb44 1px, transparent 1px) center / 16px 16px, #f4f2ff;
}
.stage { width: min(100%, 460px); position: relative; }
.box { background: #dfd8ff; padding: 16px; border-radius: 14px; }
.tile { display: inline-grid; place-items: center; padding: 12px 18px;
  border-radius: 10px; background: #a783ff; font: 700 18px system-ui; }
.tile:nth-child(2) { background: #68dbc1; padding-block: 21px; }
.tile:nth-child(3) { background: #ffbd7c; }
`;
const keyframes =
  "@keyframes wave {\n  to { transform: translateY(-18px) rotate(6deg); }\n}";
function context(a, v) {
  const n = a.n,
    [, family, , items = []] = familyOf(a);
  let kind = n === "display" ? layoutKind(v) : family;
  const child = n !== "display" && items.includes(n);
  let target = child ? item : ".box";
  let base = basic,
    html = '<div class="box">CSS Atlas</div>',
    tail = "",
    note = "";
  const tiles = (count = 3) =>
    '<div class="box">\n' +
    Array.from(
      { length: count },
      (_, i) =>
        '  <span class="tile">' + String.fromCharCode(65 + i) + "</span>",
    ).join("\n") +
    "\n</div>";
  if (n === "display" || kind === "flex" || kind === "grid") {
    html = tiles(kind === "grid" ? 6 : 3);
    if (n !== "display") base += ".box { display: " + kind + "; }";
    if (kind === "flex" || kind === "grid") {
      base += ".box { min-height: 145px; }";
      if (
        kind === "grid" &&
        n !== "display" &&
        ![
          "grid",
          "grid-template",
          "grid-template-columns",
          "grid-template-areas",
          "grid-auto-columns",
        ].includes(n)
      )
        base += ".box{grid-template-columns:repeat(3,1fr)}";
      if (n === "grid-template-areas") {
        html = tiles();
        base +=
          ".tile:nth-child(1){grid-area:a}.tile:nth-child(2){grid-area:b}.tile:nth-child(3){grid-area:c}";
      }
      if (["flex-wrap", "align-content", "row-gap", "flex-flow"].includes(n)) {
        html = tiles(5);
        base += ".tile{min-width:31%}.box{height:235px;gap:6px}";
        if (n !== "flex-wrap" && n !== "flex-flow")
          base += ".box{flex-wrap:wrap}";
      }
      if (n === "flex-shrink") base += ".tile{flex-basis:45%}";
      if (n === "flex-grow") base += ".tile{flex-grow:1}";
      if (n === "flex-direction") base += ".box{gap:8px}";
      if (n === "align-self" || n === "align-items")
        base += ".box{gap:8px;min-height:175px}";
      if (n === "display" && v.startsWith("inline"))
        html = "До " + html + " После";
    } else if (n === "display") {
      html = 'До <div class="box">CSS Atlas</div> После';
      base +=
        ".box{width:145px;min-height:74px;padding:8px}.stage{line-height:2.2}";
      if (v === "none")
        note =
          "Между словами «До» и «После» находится скрытый блок. Выключите объявление, чтобы вернуть его.";
      if (v === "flow-root") {
        html = '<div class="box"><span class="tile">A</span></div>';
        base += ".tile{float:left}";
      }
      if (v === "list-item") {
        html = '<div class="box">CSS Atlas</div>';
        base += ".stage{padding-left:24px}";
      }
      if (v.includes("table")) {
        html = tiles();
        base += ".tile{display:table-cell}";
      }
    }
  } else if (kind === "position") {
    html =
      '<div class="box">CSS Atlas</div>\n<div class="neighbor">Соседний блок</div>';
    base +=
      ".stage{min-height:200px;outline:2px dashed #b3a6eb}.box{width:145px;background:#b59bff}.neighbor{padding:16px;background:#7ee4cb;border-radius:10px}";
    if (n !== "position") base += ".box{position:absolute}";
    if (n === "z-index")
      base += ".neighbor{position:relative;top:26px;left:25px;width:75%}";
    if (v === "sticky" || v === "fixed") {
      base +=
        ".stage{height:212px;overflow:auto}.neighbor{height:430px;background:linear-gradient(#61d5c0,#f8cd86)}";
      html = "Прокрутите вниз ↓<br><br>" + html;
    }
  } else if (kind === "text" || kind === "columns" || kind === "scroll") {
    html =
      '<div class="box">' +
      words +
      ". Здесь видно, как меняются строки и расстояния между словами.</div>";
    if (n === "white-space")
      html =
        '<div class="box">Первая    строка\nВторая    строка с длинным продолжением</div>';
    if (n === "text-overflow") base += ".box{max-width:240px}";
    if (kind === "scroll" || n === "line-clamp" || n === "-webkit-line-clamp") {
      html = '<div class="box">' + (words + ". ").repeat(6) + "</div>";
      base += ".box{max-width:260px;height:112px}";
      if (!n.startsWith("overflow")) base += ".box{overflow:auto}";
      if (n.includes("clamp"))
        base +=
          ".box{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;height:auto}";
      if (n === "overflow-x") base += ".box{white-space:nowrap}";
    }
    if (kind === "columns") base += ".box{column-count:2}";
    if (n === "color" || n.startsWith("text-") || n.startsWith("font-"))
      base += ".box{font-size:20px}";
  } else if (kind === "media") {
    html = '<img class="box" src="./stack.svg" alt="CSS Atlas">';
    base +=
      ".box{display:block;width:85%;height:132px;padding:0;object-fit:contain}";
  } else if (
    kind === "background" ||
    kind === "fx" ||
    kind === "transform" ||
    kind === "transition" ||
    kind === "animation" ||
    kind === "edge"
  ) {
    base +=
      ".box{margin:auto;width:72%;min-height:100px;text-align:center;line-height:4}";
    if (kind === "background" && n !== "background" && n !== "background-color")
      base +=
        ".box{background-image:linear-gradient(125deg,#b79cff,#63e1ca);background-size:60% 75%;background-repeat:no-repeat}";
    if (n === "backdrop-filter")
      base +=
        ".stage{background:repeating-linear-gradient(45deg,#65d4c1 0 14px,#af85fc 14px 28px);padding:24px}.box{background:#ffffff55}";
    if (n.startsWith("border") && n !== "border" && !n.includes("radius"))
      base += ".box{border:4px solid #8257e6}";
    if (n.startsWith("outline")) base += ".box{outline:3px solid #8257e6}";
    if (kind === "transition") {
      tail =
        ".box:hover {\n  transform: rotate(-8deg);\n  background-color: #79dec8;\n}";
      note = "Наведите курсор на блок и уберите его, чтобы сравнить переходы.";
      base += ".box{transition:transform .5s ease}";
    }
    if (kind === "animation") {
      tail = keyframes;
      base += ".box{animation:wave 1.2s infinite alternate}";
    }
    if (n === "transform-origin") base += ".box{transform:rotate(-14deg)}";
    if (n === "perspective") {
      html = tiles(1);
      base += ".tile{transform:rotateY(55deg)}";
    }
  } else if (kind === "form") {
    html =
      n === "accent-color"
        ? '<input type="checkbox" class="box" checked>'
        : n === "user-select"
          ? '<div class="box">Попробуйте выделить этот текст</div>'
          : '<input class="box" value="CSS Atlas">';
    base +=
      ".box{max-width:100%;font:inherit}input[type=checkbox]{width:40px;height:40px}";
  } else if (kind === "svg") {
    html =
      '<svg viewBox="0 0 240 130" width="100%">\n  <circle class="box" cx="120" cy="65" r="48"/>\n</svg>';
    if (["x", "y", "rx", "ry"].includes(n))
      html =
        '<svg viewBox="0 0 240 130" width="100%"><rect class="box" width="92" height="60" x="40" y="30" /></svg>';
    base += ".box{fill:#af91ff;stroke:#5834b1;stroke-width:4px}";
  } else if (n === "content") {
    target = ".box::before";
    html = '<div class="box" data-label="Atlas"> Пример</div>';
  } else if (kind === "list")
    html = '<ul class="box"><li>HTML</li><li>CSS</li></ul>';
  else if (kind === "table")
    html = '<table class="box"><tr><td>A</td><td>B</td></tr></table>';
  else if (kind === "size") {
    base +=
      ".stage{min-height:166px;outline:2px dashed #b6ade0}.box{width:65%;border:3px solid #9d7bed}";
  }
  if (n === "--*") base += ".box{background:var(--accent,#d8ceff)}";
  if (n === "display" && v === "contents")
    base += ".stage{background:#b5ebda;padding:18px}";
  return {
    html:
      '<div class="stage">\n' +
      html
        .split("\n")
        .map((s) => "  " + s)
        .join("\n") +
      "\n</div>",
    base,
    target,
    kind,
    tail,
    note,
  };
}
const defaultExtras = {
  flex: ["gap", "justify-content", "align-items"],
  grid: ["grid-template-columns", "gap"],
  position: ["top", "left"],
  block: ["width", "margin"],
  text: ["line-height"],
  edge: ["background-color"],
  size: ["width"],
  media: ["width", "height"],
  scroll: ["height"],
  svg: ["stroke"],
  background: ["background-size"],
  columns: ["column-count"],
  table: ["border-spacing"],
  list: ["list-style-type"],
};
export function buildLesson(a, v) {
  const ctx = context(a, v),
    n = a.n,
    key = cssKey(a);
  const primary = { sel: ctx.target, key, val: v, help: describe(a, v) };
  let chosen = defaultExtras[ctx.kind] || [];
  if (n !== "display" && ["flex", "grid"].includes(ctx.kind))
    chosen = ["display", ...(n === "gap" ? ["align-items"] : ["gap"])];
  if (
    (n === "display" && v === "none") ||
    (n === "position" && v === "static") ||
    cascade.includes(v)
  )
    chosen = [];
  if (n === "font") chosen = ["color"];
  if (n === "columns") chosen = ["column-gap"];
  if (n === "position" && v === "sticky") chosen = ["top", "background-color"];
  if (n === "text-overflow") chosen = ["overflow", "white-space"];
  if (n === "display" && v === "inline-block")
    chosen = ["width", "vertical-align"];
  const [outer = [], inner = []] = partners(a, v);
  const extras = [];
  for (const prop of [...outer, ...inner]) {
    if (prop === n || extras.some((c) => c.key === prop) || !byName(prop))
      continue;
    let val =
      prop === "display"
        ? ctx.kind
        : demoValues[prop] || optionsFor(byName(prop)).main[0];
    if (!val || !canUse(prop, val)) continue;
    const sel = inner.includes(prop) ? item : ".box";
    const help =
      (ctx.kind === "grid" && prop === "align-items"
        ? "Выравнивает элементы внутри ячеек по блочной оси."
        : companionHelp[prop]) || byName(prop).desc;
    extras.push({ sel, key: prop, val, help });
  }
  const active = extras.filter(
    (e) =>
      chosen.includes(e.key) &&
      !e.key.startsWith(key + "-") &&
      !key.startsWith(e.key + "-"),
  );
  const prepare = extras.filter(
    (e) =>
      !active.includes(e) &&
      e.sel === ".box" &&
      !e.key.startsWith(key + "-") &&
      !key.startsWith(e.key + "-"),
  );
  const challenge = active.length ? active : prepare.slice(0, 1);
  const stepTwo =
    challenge.length &&
    !cascade.includes(v) &&
    !(n === "display" && ["none", "contents"].includes(v)) &&
    !(n === "position" && v === "static") &&
    n !== "all";
  return {
    ...ctx,
    a,
    v,
    primary,
    extras,
    active,
    challenge: stepTwo ? challenge : [],
    supported: canUse(key, v),
  };
}
export function codeFor(lesson, extras, skip = false) {
  const rules = new Map();
  for (const e of [lesson.primary, ...extras]) {
    if (!rules.has(e.sel)) rules.set(e.sel, []);
    if (!skip || e !== lesson.primary)
      rules.get(e.sel).push("  " + e.key + ": " + e.val + ";");
  }
  return [...rules]
    .map(([sel, lines]) => sel + " {\n" + lines.join("\n") + "\n}")
    .concat(lesson.tail || [])
    .join("\n\n");
}
export function training(lesson, step = 1) {
  const { a, v, primary, challenge, supported } = lesson;
  const id = trainingId(a, v, step);
  const meta = {
    id,
    article: a,
    requested: v,
    lessonStep: step,
    lessonLink: lessonLink(a, v),
    tier: a.level,
    xp: 10,
    topics: [a.n],
    title: primary.key + ": " + v,
  };
  if (!supported) {
    const answer = primary.key + ": " + v + ";";
    const options = [
      primary.key + " = " + v + ";",
      v + ": " + primary.key + ";",
    ];
    options.splice((primary.key.length + v.length) % 3, 0, answer);
    return {
      ...meta,
      options,
      answer,
      brief:
        "Браузер не поддерживает эту декларацию. Выберите правильную запись свойства и значения.",
    };
  }
  const extra = step === 2 ? challenge : [];
  const clauses = [primary, ...extra];
  const solution = codeFor(lesson, extra);
  const starter = [...new Set(clauses.map((c) => c.sel))]
    .map((sel) => sel + " {\n  \n}")
    .concat(lesson.tail || [])
    .join("\n\n");
  return {
    ...meta,
    title: step === 2 ? "Комбинация · " + primary.key + ": " + v : meta.title,
    html: lesson.html,
    base: lesson.base,
    topics: clauses.map((c) => (c.key === "--accent" ? "--*" : c.key)),
    brief:
      "Для " +
      primary.sel +
      " задайте " +
      primary.key +
      ": " +
      v +
      ". " +
      (extra.length
        ? "Добавьте " +
          extra.map((c) => c.key + ": " + c.val + " для " + c.sel).join(", ") +
          "."
        : ""),
    hint:
      primary.help +
      " " +
      (extra[0]?.help ||
        "Внутри фигурных скобок отделите значение от свойства двоеточием."),
    checks: clauses.map((c) => ({ sel: c.sel, key: c.key, requested: c.val })),
    starter,
    solution,
    continuation: step === 1 && challenge.length ? training(lesson, 2) : null,
  };
}
export function findTraining(id) {
  const [, name, level, ...rest] = id.split(":");
  const a = db.find((entry) => entry.id === "properties~" + name),
    v = rest.join(":");
  if (
    !a ||
    a.type !== "properties" ||
    !["1", "2"].includes(level) ||
    !optionsFor(a).all.includes(v)
  )
    return null;
  const lesson = buildLesson(a, v);
  if (level === "2" && (!lesson.supported || !lesson.challenge.length))
    return null;
  return training(lesson, Number(level));
}
