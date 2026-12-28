import { rareScene } from "./rareScenes.js";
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
const words = "Над тихим озером зажигаются первые звёзды";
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
  // Give each effect the surrounding layout it needs to become visible.
  if (n === "gap" && v.includes(" ")) {
    html = tiles(6);
    base += ".box{flex-wrap:wrap}.tile{flex-basis:24%}";
  }
  if (n.startsWith("grid-template-rows"))
    base += ".box{height:200px}.tile{padding:4px;min-height:0}";
  if (n === "grid-auto-flow")
    base +=
      ".box{grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr)}.tile:nth-child(-n+2){grid-column:span 2}";
  if (n === "grid-auto-columns")
    base += ".box{grid-auto-flow:column;grid-template-columns:none}";
  if (n === "grid-auto-rows") base += ".tile{padding:4px}";
  if (n === "grid-template-columns" && v === "subgrid")
    base +=
      ".stage{display:grid;grid-template-columns:1fr 2fr 1fr}.box{grid-column:1/-1}";
  if (n === "grid-template-rows" && v === "subgrid")
    base +=
      ".stage{display:grid;grid-template-rows:70px 110px}.box{grid-row:1/-1;height:auto}";
  if (n.startsWith("padding") || n.startsWith("margin")) {
    html = '<div class="box"><span>Содержимое</span></div>';
    base +=
      ".box span{display:block;background:#ffffffae;padding:5px;text-align:center;border-radius:5px}.stage{background:#e4deff88}";
  }
  if (n.includes("height") || n.endsWith("block-size"))
    base += ".stage{height:180px}";
  if (n.startsWith("min-")) base += ".box{width:75px;height:48px;padding:5px}";
  if (n.startsWith("max-")) base += ".box{width:100%;height:175px;padding:5px}";
  if (n === "aspect-ratio") base += ".stage{max-width:230px}";
  if (n === "text-align")
    html = '<div class="box">Тихий вечер<br>Луна над озером</div>';
  if (n === "text-transform")
    html = '<div class="box">Лунная ночь над озером</div>';
  if (n.startsWith("text-decoration-") || n.startsWith("text-underline"))
    base += ".box{text-decoration:underline 2px #8947cc}";
  if (n.startsWith("word-") || n === "overflow-wrap")
    html =
      '<div class="box">Строка со словом СверхдлинноеСловоБезЕдиногоПробела</div>';
  if (n === "font-variant-numeric")
    html = '<div class="box">0123456789 · 1/2 · 3/4<br>1111<br>8888</div>';
  if (n === "direction") html = '<div class="box">مرحبا — CSS Atlas</div>';
  if (n === "writing-mode") html = '<div class="box">CSS Atlas<br>春の月</div>';
  if (n === "background-clip" || n === "background-origin")
    base +=
      ".box{border:12px dashed #7e63ae77;background-size:100% 100%;font-size:24px;line-height:2}";
  if (n === "background-clip" && v === "text")
    base += ".box{color:transparent}";
  if (n === "background-blend-mode") base += ".box{background-color:#fc9acb}";
  if (n === "filter" || n === "mask-image")
    base +=
      ".box{background:linear-gradient(125deg,#fa9c7c,#e287fa,#5bd7c1);font-size:22px}";
  if (n === "backface-visibility") base += ".box{transform:rotateY(180deg)}";
  if (n.startsWith("corner-")) base += ".box{border-radius:34px}";
  if (n === "pointer-events") {
    html =
      '<div class="under">Нижний слой</div><div class="box">Верхний слой</div>';
    base +=
      ".under,.box{padding:24px}.under{background:#8bead0}.box{position:absolute;right:0;top:0;width:52%;opacity:.85}.under:hover,.box:hover{background:#ffab79}";
    note =
      "Наведите курсор на правую половину. Оранжевым станет слой, получивший наведение.";
  }
  if (n.startsWith("caret"))
    note = "Нажмите на поле и введите текст, чтобы увидеть курсор.";
  if (n === "appearance")
    html = '<select class="box"><option>Лунный свет</option></select>';
  if (kind === "float") {
    html =
      '<div class="box">Луна</div> Свет луны отражается в воде. Волны у берега медленно качают маленькую лодку.';
    base +=
      ".box{width:105px;height:88px;margin-right:14px}.stage{display:flow-root}";
    if (n !== "float") base += ".box{float:left}";
    if (n === "clear")
      html =
        '<div style="float:left;padding:28px;background:#7ae4c6">A</div><div class="box">B</div>';
  }
  if (kind === "container") {
    html = '<div class="box"><span>Узкий блок</span></div>';
    base +=
      ".box{width:100%;height:112px;container-type:inline-size}.box span{display:block;padding:10px}@container (min-width:240px){.box span{background:#6edac2;font-size:0}.box span:after{content:'Широкий блок';font-size:18px}}";
    if (n === "container-name")
      base += "@container card (min-width:1px){.box span{background:#ffbc84}}";
  }
  if (
    kind === "table" ||
    ["border-collapse", "border-spacing", "empty-cells"].includes(n)
  ) {
    html =
      '<table class="box"><caption>Вечер</caption><tr><td>Луна</td><td>Звёзды</td></tr><tr><td>Озеро</td><td></td></tr></table>';
    base +=
      "table.box{width:100%;padding:4px}td{border:3px solid #916ae1;padding:7px;background:#fff9}";
  }
  if (n.startsWith("counter-")) {
    html = '<ol><li class="box">Луна</li><li class="box">Звёзды</li></ol>';
    base +=
      "ol{counter-reset:item;list-style:none}li::before{content:counter(item) ' · '}";
  }
  if (
    n === "stroke-linejoin" ||
    n === "stroke-linecap" ||
    n === "stroke-dasharray" ||
    n === "stroke-dashoffset"
  ) {
    html =
      '<svg viewBox="0 0 240 120"><path class="box" d="M30 90 L110 24 L210 90"/></svg>';
    base +=
      ".box{stroke-width:14px;fill:none}" +
      (n === "stroke-dashoffset" ? ".box{stroke-dasharray:22 10}" : "");
  }
  if (
    n === "scroll-snap-type" ||
    n === "scroll-snap-align" ||
    n === "scroll-snap-stop"
  ) {
    const horizontal = v.startsWith("x");
    html = tiles(6);
    base +=
      ".box{display:flex;gap:16px;overflow:auto;height:165px;scroll-snap-type:both mandatory;flex-direction:" +
      (horizontal ? "row" : "column") +
      "}.tile{flex:0 0 80%;scroll-snap-align:start}";
    if (n !== "scroll-snap-type") target = item;
    note =
      "Прокрутите карточки и отпустите. Сравните, где остановится прокрутка.";
  }
  if (
    v === "none" &&
    [
      "transform",
      "box-shadow",
      "text-shadow",
      "filter",
      "clip-path",
      "text-decoration",
      "border",
      "outline",
    ].includes(n)
  ) {
    base +=
      ".box{" + n + ":" + optionsFor(a).main.find((x) => x !== "none") + "}";
  }
  if (v === "inherit" || v === "unset" || v === "initial") {
    const sample = optionsFor(a).main.find(
      (x) => x !== a.i && x !== "none" && x !== "auto",
    );
    if (sample && n !== "display")
      base +=
        (target === item ? ".box" : ".stage") +
        "{" +
        cssKey(a) +
        ":" +
        sample +
        "}";
  }
  if (n === "--*") base += ".box{background:var(--accent,#d8ceff)}";
  if (n.includes("radius")) {
    base +=
      ".box{border-radius:0;width:150px;height:150px;display:grid;place-items:center;background-image:linear-gradient(140deg,#ffd0e8,#ae88ff);box-shadow:0 10px 24px #7153e62b}";
  }
  if (n === "cursor") note = "Наведите указатель на элемент внутри примера.";
  if (n === "opacity" || n === "visibility") {
    base +=
      ".stage{outline:2px dashed #9676d8;padding:12px;background:repeating-linear-gradient(45deg,#fcdfeb 0 14px,#f0e8ff 14px 28px)}";
    note =
      "Пунктир отмечает границы контейнера. Отключите свойство, чтобы увидеть исходную карточку.";
  }
  if (n === "box-shadow" || n === "text-shadow") base += ".box{font-size:24px}";
  if (n === "mix-blend-mode")
    base +=
      ".stage{background:linear-gradient(110deg,#f797ca,#5b66f2);padding:25px}";
  if (n === "resize") base += ".box{overflow:auto;max-width:100%}";
  if (n === "display" && v === "contents")
    base += ".stage{background:#b5ebda;padding:18px}";
  const scene = rareScene(n, v);
  if (scene) {
    html = scene.html;
    target = scene.target;
    note = scene.note;
    base = basic + scene.css;
    tail = "";
    kind = "example";
  }
  const alternate = optionsFor(a).main.find(
    (x) => x !== a.i && x !== v && !["auto", "none", "normal"].includes(x),
  );
  if (
    alternate &&
    v !== "revert-layer" &&
    (cascade.includes(v) ||
      v === a.i ||
      ["none", "normal", "auto"].includes(v)) &&
    n !== "all" &&
    n !== "display" &&
    !["position", "animation", "transition"].includes(kind)
  ) {
    base += "\n" + target + "{" + cssKey(a) + ":" + alternate + "}";
  }
  // Keep the control declaration in the same cascade layer as revert-layer.
  // This makes the earlier layer visible when the declaration is enabled.
  const control =
    v === "revert-layer" && alternate
      ? "\n" + target + "{" + cssKey(a) + ":" + alternate + "}"
      : "";
  if (n === "position" && v === "static")
    base += ".box{position:relative;top:22px;left:40px}";
  if (n === "z-index" && v === "auto") base += ".box{z-index:3}";
  if (n === "position-anchor" && v === "--card")
    base += ".stage>div>span:last-child{position-anchor:none}";
  if (n === "position-area" && v === "bottom")
    base += ".stage>div>span:last-child{position-area:top}";
  if (n === "object-fit" && v === "contain") base += ".box{object-fit:cover}";
  if (n === "object-position")
    base += ".box{object-fit:none;object-position:15% 10%}";
  if (n === "container" && v.includes("/"))
    base += ".box{container:other / normal}";
  if (n === "animation" || n === "transition") base += ".box{" + n + ":none}";
  if (n === "animation-iteration-count")
    base += ".box{animation-iteration-count:2}";
  if (n === "animation-play-state" && v === "running")
    base += ".box{animation-play-state:paused}";
  if (n === "animation-direction" && v === "alternate")
    base += ".box{animation-direction:reverse}";
  if (n === "animation-delay" && v === "0s") base += ".box{animation-delay:1s}";
  if (n === "animation-fill-mode")
    base +=
      ".box{animation:wave 1.3s .6s 1 normal " +
      (v === "none" ? "forwards" : "none") +
      "}";
  if (n === "animation-trigger" && v === "--card play reset")
    base += ".scroll span{animation-trigger:none}";
  if (n === "animation-timing-function" && v === "ease")
    base += ".box{animation-timing-function:steps(3,end)}";
  if (n === "transition-property" && v === "transform")
    base += ".box{transition-property:background-color}";
  if (n === "transition-timing-function" && v === "ease")
    base += ".box{transition-timing-function:steps(3,end)}";
  if (n === "transition-duration" && v === "500ms")
    base += ".box{transition-duration:0s}";
  if (n === "transition-delay" && v === "0s")
    base += ".box{transition-delay:.8s}";
  if (n === "view-transition-name" && v === "card")
    base += ".box{view-transition-name:none}";
  if (n === "text-align" && v === "start") base += ".box{text-align:center}";
  if (n === "color" && v === "currentColor")
    base += ".stage{color:#ac2277}.box{color:#077860}";
  if (n === "cursor" && v === "text") base += ".box{cursor:pointer}";
  if (n === "stroke-width" && v === "4px") base += ".box{stroke-width:1px}";
  if (n === "scroll-snap-align" && v === "start")
    base += ".box>.tile:nth-child(2){scroll-snap-align:end}";
  if (n === "initial-letter" && v === "normal")
    base += ".box::first-letter{initial-letter:3}";
  if (n === "border" && ["thin", "medium", "thick"].includes(v))
    base += ".box{border:4px solid #7849bc}";
  if (v === "solid" && /border|outline|column-rule/.test(n))
    base += ".box{" + cssKey(a) + ":dashed}";
  if (n === "text-decoration-line" && v === "underline")
    base += ".box{text-decoration:none}";
  if (n === "text-emphasis-position" && v === "over")
    base += ".box{text-emphasis-position:under}";
  if (n === "flex-grow" && v === "1") base += ".tile:nth-child(2){flex-grow:0}";
  if (n === "flex" && v === "0 1 auto")
    base += ".tile:nth-child(2){flex:1 1 auto}";
  if (n === "mask-repeat" && v === "no-repeat")
    base += ".box{mask-repeat:repeat}";
  if (n === "mask-position" && ["center", "50% 50%"].includes(v))
    base += ".box{mask-position:0% 0%}";
  if (n === "row-gap") base += ".box{column-gap:6px}";
  if (n === "inline-size") base += ".box{width:45%}";
  if (n === "border" && ["thin", "medium", "thick"].includes(v))
    note =
      "Толщина задана, но сокращённая запись сбрасывает стиль линии в none. В редакторе добавьте solid после толщины.";
  if (
    n === "text-decoration" &&
    ["auto", "dotted", "solid", "double", "dashed", "wavy"].includes(v)
  )
    note =
      "Рисунок линии сам по себе не включает подчёркивание. В редакторе допишите underline перед значением.";
  if (n === "text-decoration-skip-ink")
    html = '<div class="box">Прогулка у пруда · happy glyphs</div>';
  if (n === "column-rule-color" || n === "column-rule-width")
    base += ".box{column-rule:3px solid coral}";
  if (n === "border-collapse") base += "table.box{border-spacing:10px}";
  if (n === "animation-name" && v === "wave")
    base += ".box{animation-name:none}";
  if (n === "font-size") base += ".box{font-size:18px}";
  if (n === "width") base += ".box{width:44%}";
  if (n === "padding" && v === "16px") base += ".box{padding:0}";
  if (n === "margin" && v === "0") base += ".box{margin:20px}";
  if (n === "display" && v === "block") base += ".box{display:inline}";
  if (n === "font-weight" && v === "600") base += ".box{font-weight:300}";
  if (n === "font-family" && v === "system-ui")
    base += ".box{font-family:Georgia,serif}";
  if (n === "box-sizing" && v === "border-box")
    base += ".box{box-sizing:content-box}";
  if (n === "line-height" && v === "1.5") base += ".box{line-height:1}";
  if (n === "container-type" && v === "inline-size")
    base += ".box{container-type:normal}";
  if (n === "container-name" && v === "card")
    base += ".box{container-name:none}";
  if (n === "anchor-name" && v === "--card")
    base += ".stage>div>span:first-child{anchor-name:none}";
  if (n === "offset-path" && v.startsWith("path("))
    base += ".box{offset-path:none}";
  if (n === "column-count" && v === "2") base += ".box{column-count:1}";
  if (n === "border-radius" && v === "0") base += ".box{border-radius:36px}";
  if (n === "background-repeat" && v === "no-repeat")
    base += ".box{background-repeat:repeat}";
  return {
    html:
      '<div class="stage">\n' +
      html
        .split("\n")
        .map((s) => "  " + s)
        .join("\n") +
      "\n</div>",
    base: "@layer exampleBase {\n" + base + "\n}" + control,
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
  if (
    n === "inline-size" ||
    n.endsWith("inline-size") ||
    n.startsWith("inset") ||
    n === "row-gap" ||
    n === "column-gap"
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
    if (prop === "gap" && /gap$/.test(n)) continue;
    if (prop === n || extras.some((c) => c.key === prop) || !byName(prop))
      continue;
    let val =
      prop === "display"
        ? ctx.kind
        : demoValues[prop] || optionsFor(byName(prop)).main[0];
    if (!val || !canUse(prop, val)) continue;
    const sel = inner.includes(prop) ? item : ".box";
    if (ctx.kind === "example" && sel !== ".box") continue;
    const help =
      (ctx.kind === "grid" && prop === "align-items"
        ? "Выравнивает элементы внутри ячеек по блочной оси."
        : companionHelp[prop]) || byName(prop).desc;
    extras.push({ sel, key: prop, val, help });
  }
  const active = extras.filter(
    (e) =>
      ctx.kind !== "example" &&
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
