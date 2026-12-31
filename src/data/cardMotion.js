// Чем карточка каталога показывает свойство. Правило: [имена, сцена, кадры, настройки].
// Кадр — значение свойства либо [подпись, готовый CSS]. Первый кадр совпадает с покоем.
// on: "i" (фигура), "b" (первый ребёнок), "2" (второй), "all" (все дети), "shape" (svg).
// base / child — стиль фигуры и её детей в покое. prop — какое свойство менять на самом деле.
const A = "#8755f6",
  B = "#ff7aa8",
  C = "#28bfae",
  D = "#ffb648";
const sunset = `linear-gradient(120deg, ${D}, ${B})`,
  sea = `linear-gradient(120deg, ${C}, ${A})`,
  spot = `radial-gradient(circle, ${D}, ${B} 45%, ${A})`,
  wheel = `conic-gradient(${D}, ${B}, ${A}, ${C}, ${D})`;
const side =
  "top|right|bottom|left|block|inline|block-start|block-end|inline-start|inline-end";
const plain = "background:#a98af5;box-shadow:none";
const tile = "width:30px;height:30px;flex:0 0 auto";
const frame = "position:relative;width:170px;height:88px";
const strip = "display:flex;overflow:auto;width:150px;gap:8px;scrollbar-width:none";
const card = "width:92px;height:62px;flex:none";
const move = { move: true, base: "width:56px;height:56px" };
const colors = [A, B, C, D];
const photo = { on: "img" };
const svg = { on: "shape" };

const rules = [
  // Границы и углы
  ["border-radius", "box", ["0px", "20px", "50%", "60px 0px", "0px 60px 0px 60px"], { base: plain + ";width:104px;height:84px" }],
  ["(border-.*|r?)radius", "box", ["0px", "22px", "50%"], { base: plain }],
  ["corner-.*shape", "box", ["round", "scoop", "bevel", "notch", "squircle"], { base: plain + ";border-radius:30px" }],
  ["border", "box", [`0px solid ${A}`, `4px solid ${A}`, `7px dashed ${B}`, `9px dotted ${C}`, `12px double ${D}`], { base: "background:#a98af522;box-shadow:none" }],
  [`border-(${side})`, "box", [`0px solid ${A}`, `6px solid ${A}`, `9px dashed ${B}`, `12px double ${C}`], { base: "background:#a98af533;box-shadow:none;border-radius:4px" }],
  [`border(-(${side}))?-width`, "box", ["2px", "8px", "16px"], { base: `background:#a98af533;box-shadow:none;border:0 solid ${A}` }],
  [`border(-(${side}))?-style`, "box", ["solid", "dashed", "dotted", "double", "groove"], { base: `background:#a98af533;box-shadow:none;border:8px none ${A}` }],
  [`border(-(${side}))?-color`, "box", colors, { base: `background:#a98af533;box-shadow:none;border:8px solid #9996` }],
  ["border-image(-source)?", "box", ["none", sunset + " 1", sea + " 1", wheel + " 1"], { prop: "border-image", base: `background:none;box-shadow:none;border:12px solid ${A}` }],
  ["border-image-(width|outset)", "box", ["1", "2", "0.4"], { base: `background:none;box-shadow:none;border:10px solid;border-image:${sunset} 1` }],
  ["border-image-slice", "box", ["1", "20", "40"], { base: `background:none;box-shadow:none;border:14px solid;border-image:${wheel} 1` }],
  ["outline", "box", [`0px solid ${A}`, `4px solid ${A}`, `5px dashed ${B}`, `6px dotted ${C}`], { base: "outline-offset:5px" }],
  ["outline-width", "box", ["1px", "5px", "11px"], { base: `outline:1px solid ${B};outline-offset:4px` }],
  ["outline-style", "box", ["solid", "dashed", "dotted", "double"], { base: `outline:6px solid ${B};outline-offset:4px` }],
  ["outline-color", "box", colors, { base: `outline:6px solid ${B};outline-offset:4px` }],
  ["outline-offset", "box", ["0px", "8px", "18px", "-14px"], { base: `width:110px;height:64px;outline:3px dashed ${B}` }],

  // Эффекты
  ["box-shadow", "box", ["none", "0 14px 26px #0009", `10px 10px 0 ${C}`, `0 0 0 6px ${B}, 0 0 34px ${B}`, "inset 0 0 26px #1d0b4d"], { base: "background:#a98af5;box-shadow:none" }],
  ["transform", "box", ["none", "rotate(-18deg)", "scale(1.3)", "skewX(-20deg)", "translateX(40px)"], { base: "width:96px;height:64px" }],
  ["rotate", "box", ["0deg", "45deg", "180deg", "-20deg"], { base: "width:84px;height:60px" }],
  ["scale", "box", ["1", "1.35", "0.5", "1.5 0.7"], { base: "width:92px;height:60px" }],
  ["translate", "box", ["0px", "52px", "-52px", "0px -24px"], { base: "width:70px;height:52px" }],
  ["transform-origin", "box", ["center", "0% 0%", "100% 100%", "50% 0%"], { turn: true, base: "width:84px;height:52px" }],
  ["transform-(box|style)|backface-visibility", "box", null, { turn: true }],
  ["perspective", "nest", ["none", "400px", "160px", "90px"], { base: "width:120px;height:84px;border:0;background:none", child: "inset:0;width:auto;height:auto;position:absolute;transform:rotateY(48deg)" }],
  ["perspective-origin", "nest", ["center", "0% 0%", "100% 100%"], { base: "width:120px;height:84px;border:0;background:none;perspective:120px", child: "inset:0;width:auto;height:auto;position:absolute;transform:rotateY(48deg)" }],
  ["filter", "photo", ["none", "blur(5px)", "grayscale(1)", "hue-rotate(140deg)", "contrast(2.2)", "sepia(1)"], photo],
  ["backdrop-filter", "nest", ["none", "blur(6px)", "invert(1)", "hue-rotate(120deg)"], { on: "b", base: `${frame};border:0;background:repeating-linear-gradient(45deg,${A} 0 10px,${D} 10px 20px)`, child: "position:absolute;inset:18px 34px;width:auto;height:auto;background:#fff3;border:1px solid #fff9" }],
  ["opacity|(fill|stroke|stop|flood)-opacity", "box", ["1", "0.6", "0.25", "0.05"], { prop: "opacity" }],
  ["clip-path", "box", ["inset(0%)", "circle(42%)", "polygon(50% 0%, 100% 100%, 0% 100%)", "polygon(0% 50%, 50% 0%, 100% 50%, 50% 100%)", "inset(12% round 30px)"], { base: "width:112px;height:88px" }],
  ["(-webkit-)?mask(-image)?", "box", ["none", "linear-gradient(90deg, #000, transparent)", "radial-gradient(circle, #000 40%, transparent 42%)", "repeating-linear-gradient(45deg, #000 0 8px, transparent 8px 16px)"], {}],
  ["(-webkit-)?mask-size", "box", ["40px", "20px", "70px"], { base: "mask:radial-gradient(circle,#000 60%,transparent 62%) 0 0/40px 40px" }],
  ["(-webkit-)?mask-position(-[xy])?", "box", ["0%", "50%", "100%"], { base: "mask:radial-gradient(circle,#000 60%,transparent 62%) 0 0/60px 60px no-repeat" }],
  ["(-webkit-)?mask-repeat", "box", ["repeat", "no-repeat", "repeat-x", "round"], { base: "mask:radial-gradient(circle,#000 60%,transparent 62%) 0 0/36px 36px" }],
  ["mix-blend-mode", "nest", ["normal", "multiply", "screen", "difference", "overlay"], { on: "b", base: `${frame};border:0;background:${sunset}`, child: `position:absolute;left:52px;top:11px;width:66px;height:66px;border-radius:50%;background:#4f8dff` }],
  ["shape-outside|shape-margin", "wrap", ["none", "circle(50%)", "polygon(0 0, 100% 0, 0 100%)"], { prop: "shape-outside", on: "b", child: "float:left;width:54px;height:54px;border-radius:50%" }],

  // Цвет и фон
  ["background", "box", [["linear-gradient(…)", ""]], { shimmer: true, base: plain }],
  ["background-image", "box", ["none", sunset, sea, spot, wheel], { base: plain }],
  ["background-color", "box", ["#a98af5", ...colors.slice(1)], { base: plain }],
  ["background-size", "box", ["30px 30px", "60px 60px", "14px 14px", "126px 20px"], { base: `background:${spot} 0 0/30px 30px;box-shadow:none` }],
  ["background-position(-[xy])?", "box", ["0%", "100%", "50%"], { base: `background:#a98af533 ${spot} 0 0/42px 42px no-repeat;box-shadow:none` }],
  ["background-repeat", "box", ["repeat", "no-repeat", "repeat-x", "repeat-y", "space"], { base: `background:#a98af533 ${spot} 0 0/34px 34px;box-shadow:none` }],
  ["background-(clip|origin)", "box", ["border-box", "padding-box", "content-box"], { base: `background:${sunset};border:9px dashed ${A};padding:12px;box-shadow:none` }],
  ["background-blend-mode", "box", ["normal", "multiply", "difference", "screen"], { base: `background:${spot},${sea};box-shadow:none` }],
  ["color|-webkit-text-fill-color", "text", colors, {}],
  ["accent-color|caret-color|scrollbar-color|lighting-color|flood-color|stop-color", "box", colors, { prop: "background-color", base: plain + ";width:84px;height:44px;border-radius:30px" }],
  ["color-scheme", "box", ["light", "dark"], { base: "background:Canvas;color:CanvasText;border:2px solid;box-shadow:none" }],

  // Размеры и отступы
  ["width|inline-size|max-width|max-inline-size|min-width|min-inline-size", "box", ["60px", "120px", "200px"], { prop: "width", base: "width:60px" }],
  ["height|block-size|max-height|max-block-size|min-height|min-block-size", "box", ["24px", "56px", "92px"], { prop: "height", base: "height:24px" }],
  ["aspect-ratio", "box", ["1 / 1", "4 / 3", "16 / 9", "9 / 16"], { base: "width:auto;height:80px" }],
  ["box-sizing", "box", ["border-box", "content-box"], { base: `width:120px;height:60px;padding:12px;border:6px solid ${B};background-clip:content-box!important` }],
  ["padding", "nest", ["0px", "14px", "24px", "8px 40px"], { base: "width:auto;height:auto" }],
  ["padding-(block|top|bottom).*", "nest", ["0px", "14px", "28px"], { base: "width:auto;height:auto" }],
  ["padding-.*", "nest", ["0px", "24px", "48px"], { base: "width:auto;height:auto" }],
  ["margin", "nest", ["0px", "12px", "22px", "6px 40px"], { on: "b", base: "width:auto;height:auto" }],
  ["margin-(block|top|bottom).*", "nest", ["0px", "14px", "28px"], { on: "b", base: "width:auto;height:auto" }],
  ["margin-(?!trim).*", "nest", ["0px", "24px", "48px"], { on: "b", base: "width:auto;height:auto" }],

  // Flexbox и Grid
  ["display", "tiles", ["block", "flex", "grid", "inline-flex"], { base: "display:block;width:150px;height:94px;grid-template-columns:repeat(2,max-content);gap:6px", child: "width:44px;height:28px;margin-bottom:3px" }],
  ["justify-content|justify-tracks", "tiles", ["flex-start", "center", "flex-end", "space-between", "space-evenly"], { prop: "justify-content", child: tile }],
  ["align-items", "tiles", ["flex-start", "center", "flex-end", "stretch"], { child: "width:34px;height:auto;min-height:26px;flex:none" }],
  ["align-content|align-tracks", "tiles", ["flex-start", "center", "flex-end", "space-between"], { prop: "align-content", base: "flex-wrap:wrap;width:110px;height:98px", child: "width:46px;height:24px;flex:none" }],
  ["align-self", "tiles", ["flex-start", "center", "flex-end", "stretch"], { on: "2", base: "align-items:flex-start", child: "width:34px;height:auto;min-height:26px;flex:none" }],
  ["order", "tiles", ["0", "1", "-1"], { on: "2", child: "width:42px;height:42px;flex:none", base: "justify-content:center" }],
  ["flex-direction|flex-flow", "tiles", ["row", "column", "row-reverse", "column-reverse"], { prop: "flex-direction", base: "height:98px", child: "width:38px;height:28px;flex:none" }],
  ["flex-wrap", "tiles", ["nowrap", "wrap", "wrap-reverse"], { base: "width:120px;height:92px;align-content:center", child: "width:52px;height:38px;flex:0 1 auto" }],
  ["flex|flex-grow", "tiles", ["0", "1", "3"], { prop: "flex-grow", on: "2", child: "width:32px;height:48px;flex:none" }],
  ["flex-shrink", "tiles", ["1", "0", "4"], { on: "2", base: "width:150px", child: "width:80px;height:48px;flex:0 1 80px" }],
  ["flex-basis", "tiles", ["32px", "70px", "110px"], { on: "2", child: "height:48px;flex:none;width:32px" }],
  ["(grid-)?(gap|column-gap)", "tiles", ["0px", "12px", "28px"], { prop: "column-gap", base: "gap:0;justify-content:center", child: "width:38px;height:44px;flex:none" }],
  ["(grid-)?row-gap", "tiles", ["0px", "8px", "16px"], { prop: "row-gap", base: "gap:0;flex-direction:column;height:104px;justify-content:center", child: "width:120px;height:22px;flex:none" }],
  ["grid-template-columns|grid|grid-template|grid-auto-columns", "grid", ["1fr 1fr 1fr", "1fr 2fr 1fr", "40px 1fr", "repeat(6, 1fr)"], { prop: "grid-template-columns" }],
  ["grid-template-rows|grid-auto-rows", "grid", ["1fr 1fr", "1fr 3fr", "3fr 1fr"], { prop: "grid-template-rows" }],
  ["grid-auto-flow|masonry-auto-flow", "grid", ["row", "column"], { prop: "grid-auto-flow", base: "grid-template:repeat(2,1fr)/repeat(3,1fr)" }],
  ["grid-template-areas", "grid", [['"a a b"', "grid-column:span 2"], ['"a b b"', "grid-column:span 1"], ['"a a a"', "grid-column:span 3"]], { on: "b" }],
  ["grid-(column|area)(-start|-end)?", "grid", ["auto", "span 2", "span 3"], { prop: "grid-column", on: "b" }],
  ["grid-row(-start|-end)?", "grid", ["auto", "span 2"], { prop: "grid-row", on: "b" }],
  ["(place|justify)-(items|content)", "grid", ["stretch", "start", "center", "end"], { prop: "place-items", child: "min-width:26px;min-height:22px" }],
  ["(place|justify)-self", "grid", ["stretch", "start", "center", "end"], { prop: "place-self", on: "b", child: "min-width:20px;min-height:16px" }],
  ["border-spacing", "grid", ["2px", "10px", "18px"], { prop: "gap" }],
  ["border-collapse", "grid", [["separate", "gap:8px"], ["collapse", "gap:0px"]], {}],

  // Позиция
  ["position", "nest", ["static", "relative", "absolute"], { on: "b", base: frame, child: "top:36px;left:96px" }],
  ["(inset-(block|block-start)|top)", "nest", ["0px", "24px", "46px"], { prop: "top", on: "b", base: frame, child: "position:absolute;left:62px" }],
  ["(inset-block-end|bottom)", "nest", ["0px", "24px", "46px"], { prop: "bottom", on: "b", base: frame, child: "position:absolute;left:62px" }],
  ["(inset-(inline|inline-start)|left)", "nest", ["0px", "60px", "120px"], { prop: "left", on: "b", base: frame, child: "position:absolute;top:23px" }],
  ["(inset-inline-end|right)", "nest", ["0px", "60px", "120px"], { prop: "right", on: "b", base: frame, child: "position:absolute;top:23px" }],
  ["inset", "nest", ["0px", "14px", "30px", "10px 60px"], { on: "b", base: frame, child: "position:absolute;width:auto;height:auto" }],
  ["position-area|position-try.*|position-anchor|anchor-.*", "nest", [["top left", "left:0;top:0"], ["top right", "left:126px;top:0"], ["bottom right", "left:126px;top:44px"], ["bottom left", "left:0;top:44px"]], { on: "b", base: frame, child: "position:absolute;left:0;top:0", names: "position-area" }],
  ["z-index", "tiles", ["0", "3", "-1"], { on: "2", base: "justify-content:center;gap:0;isolation:isolate", child: "position:relative;width:62px;height:62px;margin:0 -9px;flex:none;box-shadow:0 3px 9px #0005" }],
  ["float", "wrap", ["none", "left", "right"], { on: "b", child: "width:46px;height:40px" }],
  ["clear", "wrap", ["none", "both"], { on: "span", child: "float:left;width:46px;height:34px" }],
  ["overflow(-(x|y|block|inline))?", "para", ["visible", "hidden", "scroll", "clip"], { base: `width:130px;height:48px;outline:2px dashed ${A}` }],
  ["visibility|content-visibility|empty-cells", "tiles", ["visible", "hidden"], { prop: "visibility", on: "2", child: "height:48px;flex:1" }],
  ["isolation|will-change|contain|container.*", "tiles", null, { child: "height:48px;flex:1" }],
  ["zoom", "box", ["1", "1.4", "0.6"], { base: "width:92px;height:60px" }],

  // Анимации
  ["animation|animation-name", "box", ["none", "art-jump 0.8s infinite alternate", "art-spin 1.6s linear infinite", "art-pulse 0.7s infinite alternate"], { prop: "animation", slow: true, base: "width:62px;height:62px" }],
  ["animation-duration", "box", ["0.4s", "1.2s", "3s"], { slow: true, base: "width:62px;height:62px;", run: "art-slide 1s infinite alternate" }],
  ["animation-timing-function", "box", ["linear", "ease-in-out", "steps(4)", "cubic-bezier(0.3, 1.8, 0.6, 1)"], { slow: true, base: "width:62px;height:62px", run: "art-slide 1s infinite alternate" }],
  ["animation-play-state", "box", ["running", "paused"], { base: "width:62px;height:62px", run: "art-slide 0.9s infinite alternate" }],
  ["animation-direction", "box", ["normal", "reverse", "alternate"], { slow: true, base: "width:62px;height:62px", run: "art-slide 0.9s infinite" }],
  ["animation-(?!trigger).*", "box", null, { slow: true, base: "width:62px;height:62px", run: "art-slide 1s infinite alternate" }],
  ["transition", "box", ["none", "translate 1s", "translate 0.4s ease-out", "all 0.9s cubic-bezier(0.3, 1.8, 0.6, 1)"], move],
  ["transition-duration", "box", ["0s", "0.3s", "0.9s"], move],
  ["transition-timing-function", "box", ["linear", "ease-in", "steps(4)", "cubic-bezier(0.3, 1.8, 0.6, 1)"], move],
  ["transition-delay", "box", ["0s", "0.4s"], move],
  ["transition-.*|view-transition.*|interpolate-size", "box", null, move],
  ["offset|offset-path|offset-distance", "box", ["0%", "35%", "70%", "100%"], { prop: "offset-distance", slow: true, base: 'width:34px;height:34px;offset-path:path("M-70 20 C-40 -60 40 60 70 -20")' }],
  ["offset-rotate", "box", ["auto", "0deg", "90deg"], { base: 'width:60px;height:30px;offset:path("M-70 20 C-40 -60 40 60 70 -20") 40%' }],

  // Текст
  ["font-size", "text", ["1.4rem", "3rem", "4.6rem"], {}],
  ["font-family", "text", ["Inter", "Georgia, serif", "Consolas, monospace", "cursive"], {}],
  ["font-weight", "text", ["300", "500", "700", "900"], {}],
  ["font-style", "text", ["normal", "italic", "oblique 25deg"], {}],
  ["font", "text", ["400 2rem Inter", "700 4rem Georgia", "italic 3rem Consolas"], {}],
  ["font-(stretch|width)", "text", ["100%", "75%", "125%"], { base: "font-family:Bahnschrift,Inter" }],
  ["font-variant(-caps)?", "text", ["normal", "small-caps"], {}],
  ["font-.*", "text", null, {}],
  ["text-shadow", "text", ["none", `3px 3px 0 ${B}`, `0 0 18px ${C}`, `1px 1px 0 ${D}, 4px 4px 0 ${A}`], {}],
  ["-webkit-text-stroke(-width)?", "text", ["0px", "2px", "4px"], { prop: "-webkit-text-stroke-width", base: `-webkit-text-stroke-color:${B}` }],
  ["letter-spacing", "text", ["0px", "10px", "24px", "-8px"], {}],
  ["text-transform", "text", ["none", "uppercase", "lowercase"], {}],
  ["text-decoration(-line)?", "text", ["none", "underline", "line-through", "underline wavy"], { prop: "text-decoration" }],
  ["text-decoration-color|text-emphasis-color", "text", colors, { prop: "text-decoration-color", base: "text-decoration:underline 6px" }],
  ["text-decoration-style", "text", ["solid", "wavy", "dotted", "double"], { base: "text-decoration:underline 4px" }],
  ["text-decoration-thickness", "text", ["2px", "7px", "14px"], { base: "text-decoration:underline" }],
  ["text-underline-offset", "text", ["0px", "8px", "18px"], { base: "text-decoration:underline 4px;font-size:2.8rem" }],
  ["text-emphasis(-style|-position)?", "text", ["none", "dot", "circle", "triangle"], { prop: "text-emphasis", base: "font-size:2.6rem" }],
  ["writing-mode|text-orientation", "text", ["horizontal-tb", "vertical-rl", "sideways-lr"], { prop: "writing-mode", base: "font-size:2.6rem;place-items:center" }],
  ["text-align|text-align-last", "para", ["left", "center", "right", "justify"], {}],
  ["line-height", "para", ["1.1", "1.6", "2.2"], {}],
  ["word-spacing", "para", ["0px", "8px", "18px"], {}],
  ["text-indent", "para", ["0px", "24px", "54px"], {}],
  ["direction", "para", ["ltr", "rtl"], {}],
  ["white-space|text-wrap-mode", "para", ["normal", "nowrap"], { prop: "white-space" }],
  ["text-wrap(-style)?", "para", ["wrap", "balance", "nowrap"], { prop: "text-wrap", base: "text-align:center" }],
  ["text-overflow", "para", ["clip", "ellipsis"], { base: "white-space:nowrap;overflow:hidden" }],
  ["(-webkit-)?line-clamp|max-lines", "para", ["3", "2", "1"], { prop: "-webkit-line-clamp", base: "display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;height:auto" }],
  ["word-break|overflow-wrap|word-wrap|hyphens|line-break", "para", ["normal", "break-word"], { prop: "overflow-wrap", base: "width:84px" }],
  ["vertical-align|baseline-shift", "wrap", ["baseline", "middle", "text-top", "super"], { prop: "vertical-align", on: "b", child: "display:inline-block;width:24px;height:24px" }],
  ["column(s|-count)", "para", ["1", "2", "3"], { prop: "column-count", base: "width:190px;font-size:.72rem" }],
  ["column-width", "para", ["190px", "80px", "50px"], { base: "width:190px;font-size:.72rem" }],
  ["column-rule(-.*)?", "para", [`0px solid ${A}`, `2px solid ${A}`, `4px dotted ${B}`], { prop: "column-rule", base: "width:190px;font-size:.72rem;column-count:2;column-gap:20px" }],
  ["list-style(-type)?", "list", ["disc", "square", "decimal", "upper-roman", '"★ "'], { prop: "list-style-type" }],
  ["list-style-position", "list", ["outside", "inside"], {}],
  ["counter-.*", "list", [["1", "list-style:decimal"], ["I", "list-style:upper-roman"], ["01", "list-style:decimal-leading-zero"]], { names: "counter" }],

  // Картинки, интерфейс, прокрутка
  ["object-fit", "photo", ["fill", "contain", "cover", "none"], photo],
  ["object-position", "photo", ["50% 50%", "0% 50%", "100% 50%"], { on: "img", child: "object-fit:cover;width:70px" }],
  ["cursor", "cursor", ["default", "pointer", "grab", "text", "not-allowed", "zoom-in"], { on: "art" }],
  ["(-webkit-)?user-select", "para", [["none", "background:none"], ["text", "background:#4f8dff66"], ["all", "background:#4f8dffaa"]], {}],
  ["resize", "box", [["none", "width:80px;height:50px"], ["horizontal", "width:180px;height:50px"], ["vertical", "width:80px;height:92px"], ["both", "width:180px;height:92px"]], { base: `width:80px;height:50px;background:#a98af533;border:2px solid ${A};box-shadow:none` }],
  ["scrollbar-width|scrollbar-gutter", "para", ["auto", "thin", "none"], { prop: "scrollbar-width", base: "overflow-y:scroll;height:54px;width:140px" }],
  ["(scroll|overscroll)-.*", "tiles", null, { scroll: true, base: strip, child: card }],

  // SVG
  ["fill|marker.*|color-interpolation.*", "svg", colors, { ...svg, prop: "fill" }],
  ["stroke|stroke-color", "svg", colors, { ...svg, prop: "stroke" }],
  ["stroke-width", "svg", ["2px", "8px", "16px"], svg],
  ["stroke-dasharray|stroke-linecap|stroke-linejoin|path-length", "svg", ["none", "20 10", "4 8", "40 6"], { ...svg, prop: "stroke-dasharray" }],
  ["stroke-dashoffset", "svg", ["0", "80", "160", "240"], { ...svg, child: "stroke-dasharray:240" }],
  ["(c?[xy])", "svg", [["20", "translate:-34px"], ["50", "translate:0px"], ["80", "translate:34px"]], svg],
  ["--\\*", "box", [["--accent: #8755f6", `background:${A}`], ["--accent: #ff7aa8", `background:${B}`], ["--accent: #28bfae", `background:${C}`]], { names: "", base: plain }],
];

// Функции, @-правила, селекторы и единицы показываем через подходящее им свойство.
const fx = (prop, frames, extra = {}, scene = "box") => [scene, frames, { prop, names: "", ...extra }];
const extras = [
  ["rotate.*\\(\\)", fx("transform", ["rotate(0deg)", "rotate(45deg)", "rotate(180deg)"], { base: "width:84px;height:60px" })],
  ["scale.*\\(\\)", fx("transform", ["scale(1)", "scale(1.35)", "scale(0.5)"], { base: "width:92px;height:60px" })],
  ["skew.*\\(\\)|matrix.*\\(\\)", fx("transform", ["skewX(0deg)", "skewX(-24deg)", "skewX(24deg)"], { base: "width:92px;height:60px" })],
  ["translate.*\\(\\)", fx("transform", ["translateX(0px)", "translateX(50px)", "translateX(-50px)"], { base: "width:70px;height:52px" })],
  ["perspective\\(\\)", fx("transform", ["perspective(600px) rotateY(50deg)", "perspective(120px) rotateY(50deg)"])],
  ["blur\\(\\)", fx("filter", ["blur(0px)", "blur(4px)", "blur(10px)"])],
  ["(brightness|contrast|saturate)\\(\\)", (n) => fx("filter", ["1", "2", "0.4"].map((v) => n.replace("()", `(${v})`)), photo, "photo")],
  ["(grayscale|invert|sepia)\\(\\)", (n) => fx("filter", ["0", "0.5", "1"].map((v) => n.replace("()", `(${v})`)), photo, "photo")],
  ["opacity\\(\\)", fx("filter", ["opacity(1)", "opacity(0.5)", "opacity(0.1)"])],
  ["hue-rotate\\(\\)", fx("filter", ["hue-rotate(0deg)", "hue-rotate(120deg)", "hue-rotate(240deg)"], photo, "photo")],
  ["drop-shadow\\(\\)", fx("filter", ["drop-shadow(0 0 0 #0000)", "drop-shadow(0 12px 10px #0008)", `drop-shadow(10px 10px 0 ${C})`])],
  ["(linear|radial|conic)-gradient\\(\\)|cross-fade\\(\\)|image.*\\(\\)|paint\\(\\)", (n) => fx("background-image", (/radial/.test(n) ? [spot, `radial-gradient(at 0 0, ${B}, ${A})`, `radial-gradient(at 100% 100%, ${D}, ${C})`] : /conic/.test(n) ? [wheel, `conic-gradient(from 90deg, ${A}, ${B}, ${A})`, `conic-gradient(${C} 25%, ${D} 0 50%, ${B} 0)`] : [sunset, sea, `linear-gradient(0deg, ${A}, ${B})`]), { base: "box-shadow:none" })],
  ["repeating-.*\\(\\)", (n) => fx("background-image", ["12px", "24px", "6px"].map((s) => n.replace("()", `(${A} 0 ${s.replace("px", "") / 2 + (/conic/.test(n) ? "deg" : "px")}, ${D} 0 ${s.replace("px", /conic/.test(n) ? "deg" : "px")})`)), { base: "box-shadow:none" })],
  ["(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|palette-mix|alpha)\\(\\)", (n) => fx("background-color", ({ rgb: ["rgb(135 85 246)", "rgb(255 122 168)", "rgb(40 191 174)"], hsl: ["hsl(258 90% 65%)", "hsl(340 90% 70%)", "hsl(174 65% 45%)"], hwb: ["hwb(258 30% 5%)", "hwb(340 40% 0%)", "hwb(174 15% 25%)"], lab: ["lab(50 50 -70)", "lab(70 50 5)", "lab(70 -40 -5)"], lch: ["lch(50 90 300)", "lch(70 60 0)", "lch(70 45 190)"], oklab: ["oklab(0.6 0.08 -0.2)", "oklab(0.75 0.15 0)", "oklab(0.72 -0.12 -0.01)"], oklch: ["oklch(0.6 0.22 292)", "oklch(0.75 0.15 0)", "oklch(0.72 0.12 185)"], color: ["color(display-p3 0.5 0.3 1)", "color(display-p3 1 0.4 0.6)", "color(display-p3 0.2 0.8 0.7)"] }[n.replace(/a?\(\)$/, "")] || ["10%", "50%", "90%"].map((p) => `color-mix(in oklch, ${B} ${p}, ${A})`)), { base: plain })],
  ["(circle|ellipse|inset|polygon|path|shape|rect|xywh)\\(\\)", (n) => fx("clip-path", { circle: ["circle(50%)", "circle(30%)", "circle(40% at 0 50%)"], ellipse: ["ellipse(50% 50%)", "ellipse(50% 25%)", "ellipse(20% 50%)"], inset: ["inset(0%)", "inset(20%)", "inset(10% 30% round 20px)"] }[n.slice(0, -2)] || ["polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)", "polygon(0% 0%, 80% 0%, 100% 100%, 20% 100%)"], { base: "width:120px;height:88px" })],
  ["(calc|calc-size|min|max|clamp|round|mod|rem|abs|sign|pow|sqrt|hypot|log|exp|a?(sin|cos|tan)2?|atan2|random|fit-content)\\(\\)", (n) => fx("width", { min: ["min(60px, 200px)", "min(140px, 200px)", "min(400px, 200px)"], max: ["max(60px, 20px)", "max(60px, 130px)", "max(60px, 200px)"], clamp: ["clamp(60px, 1px, 190px)", "clamp(60px, 130px, 190px)", "clamp(60px, 900px, 190px)"], calc: ["calc(100px - 40px)", "calc(100px + 40px)", "calc(50px * 4)"] }[n.slice(0, -2)] || ["50px", "110px", "200px"].map((v) => [n, "width:" + v]), { base: "width:60px" })],
  ["(cubic-bezier|steps|linear)\\(\\)", (n) => fx("transition", ({ steps: ["steps(3)", "steps(6)"], linear: ["linear(0, 1)", "linear(0, 1.2 60%, 1)"] }[n.slice(0, -2)] || ["cubic-bezier(0.3, 1.8, 0.6, 1)", "cubic-bezier(0.9, 0, 0.1, 1)"]).map((v) => "translate 0.8s " + v), move)],
  ["(minmax|repeat)\\(\\)", fx("grid-template-columns", ["repeat(3, 1fr)", "repeat(2, 1fr)", "minmax(90px, 2fr) 1fr"], {}, "grid")],
  ["(var|env|attr|inherit)\\(\\)", (n) => fx("background-color", [[n, `background:${A}`], [n, `background:${B}`], [n, `background:${C}`]], { base: plain })],
  ["@(media|container|supports|custom-media)", (n) => fx("width", [[n + " (width < 400px)", "width:58px"], [n + " (width > 400px)", `width:120px;background:${C}`], [n + " (width > 900px)", `width:200px;background:${B}`]], { base: "width:58px" })],
  ["@(keyframes|starting-style|view-transition)", fx("animation", ["art-jump 0.8s infinite alternate", "art-spin 1.6s linear infinite", "art-pulse 0.7s infinite alternate"], { slow: true, base: "width:62px;height:62px" })],
  ["@font-.*", fx("font-family", ["Inter", "Georgia, serif", "Consolas, monospace"], {}, "text")],
  ["@counter-style", fx("list-style-type", ["decimal", "upper-roman", '"★ "'], {}, "list")],
  ["@property", fx("rotate", ["0deg", "120deg", "240deg"], { base: "width:84px;height:60px" })],
  ["(px|r?em|ch|cap|ex|r?ic|r?lh|cm|mm|in|pc|pt|Q|[lsd]?v(w|h|i|b|min|max)|cq(w|h|i|b|min|max)|r(cap|ch|ex))", (n) => fx("width", ({ px: [20, 100, 200], rem: [1, 6, 12], em: [1, 6, 12], cm: [1, 3, 5], mm: [10, 30, 50], in: [0.5, 1, 2], pc: [2, 6, 12], pt: [20, 80, 150], Q: [40, 100, 200] }[n] || (/^([lsd]?v|cq)/.test(n) ? [2, 7, 12] : [2, 7, 12])).map((v) => v + n), { base: "font-size:16px;height:44px" })],
  ["%", fx("width", ["10%", "50%", "90%"], { base: "height:44px" })],
  ["(deg|rad|grad|turn)", (n) => fx("rotate", { deg: ["0deg", "45deg", "180deg"], rad: ["0rad", "1rad", "3.14rad"], grad: ["0grad", "100grad", "200grad"], turn: ["0turn", "0.25turn", "1turn"] }[n], { base: "width:84px;height:60px" })],
  ["(s|ms)", (n) => fx("transition", (n === "s" ? ["0.2s", "0.5s", "0.9s"] : ["200ms", "500ms", "900ms"]).map((v) => "translate " + v), move)],
  ["fr", fx("grid-template-columns", ["1fr 1fr 1fr", "1fr 2fr 1fr", "3fr 1fr 1fr"], {}, "grid")],
];
// Какие плитки выбирает селектор. Номера с нуля.
const picks = {
  ":first-child": [[0]],
  ":last-child": [[4]],
  ":first-of-type": [[0]],
  ":last-of-type": [[4]],
  ":nth-child()": [[1, 3], [0, 2, 4], [2]],
  ":nth-last-child()": [[3, 1], [4, 2, 0], [2]],
  ":nth-of-type()": [[1, 3], [0, 2, 4], [2]],
  ":nth-last-of-type()": [[3, 1], [4, 2, 0], [2]],
  ":not()": [[1, 2, 3, 4], [0, 1, 3, 4]],
  ":is()": [[0, 1], [3, 4]],
  ":where()": [[0, 1], [3, 4]],
  "Universal selectors": [[0, 1, 2, 3, 4]],
  "Type selectors": [[0, 1, 2, 3, 4]],
  "Class selectors": [[1, 3]],
  "ID selectors": [[2]],
  "Selector list": [[0, 2]],
  "Attribute selectors": [[0, 3]],
  "Next-sibling combinator": [[2]],
  "Subsequent-sibling combinator": [[2, 3, 4]],
};
const nth = [["2n", "odd", "3"], [":first-child", ":nth-child(3)"], ["a, b", "d, e"]];

const compiled = rules.map(([names, ...rest]) => [new RegExp(`^(?:${names})$`), rest]);
const special = extras.map(([names, rest]) => [new RegExp(`^(?:${names})$`), rest]);
const byCategory = {
  Типографика: "text",
  Раскладка: "tiles",
  "Flexbox и Grid": "tiles",
  "Колонки и печать": "para",
  "Списки и вставки": "text",
  Прокрутка: "tiles",
};
const cache = new Map();
export function motionOf(a) {
  if (cache.has(a.id)) return cache.get(a.id);
  let found;
  if (a.type === "properties")
    found = compiled.find(([re]) => re.test(a.n))?.[1];
  else if (picks[a.n]) {
    const labels = /nth/.test(a.n) ? nth[0] : a.n === ":not()" ? nth[1] : /^:(is|where)/.test(a.n) ? nth[2] : null;
    found = ["pick", picks[a.n].map((set, i) => [labels ? a.n.replace("()", `(${labels[i]})`) : a.n, set]), { names: "" }];
  } else if (a.type !== "selectors") {
    found = special.find(([re]) => re.test(a.n))?.[1];
    if (typeof found === "function") found = found(a.n);
  }
  const [scene, frames, extra] = found || [
    (a.type === "properties" && byCategory[a.cat]) || "symbol",
    null,
    {},
  ];
  const result = { scene, frames, on: "i", prop: a.n, ...extra };
  cache.set(a.id, result);
  return result;
}
