import { extraSample } from "./moreSamples.js";
import { examples, values } from "../data/examples.js";
function value([n, s, i]) {
  return (
    examples[n]?.[1] ||
    values[n] ||
    [
      /color$|^caret$/.test(n) && "#c1ff55",
      /radius$/.test(n) && "24px",
      /^border.*style/.test(n) && "dashed",
      /^border.*width/.test(n) && "5px",
      /^border(?!-image)/.test(n) && "4px solid plum",
      /^(min-|max-)?(width|height|inline-size|block-size)/.test(n) && "80px",
      /^(margin|padding|inset|scroll-padding|scroll-margin|top|bottom|left|right)|gap$/.test(
        n,
      ) && "24px",
      /duration|delay/.test(n) && "1s",
      /timing-function/.test(n) && "ease-in-out",
      /^(justify|align|place)/.test(n) && "center",
      ...String(s)
        .split(" | ")
        .filter((x) => /^[a-z-]+$/.test(x) && x !== i),
      typeof i === "string" && i,
    ].find((v) => v && CSS.supports(n, v)) ||
    "initial"
  );
}

const frames =
  "@keyframes wave {\n  to { transform: translateY(-26px) rotate(14deg); }\n}";
const demo = '<div class="box"><span>CSS</span></div>',
  multi = '<div class="box"><span>A</span><span>B</span><span>C</span></div>';
function sample(a) {
  const extra = extraSample(a);
  if (extra) return extra;
  if (a.n === "repeat()")
    return [
      multi,
      ".box {\n  display: grid;\n  width: 90%;\n  gap: 10px;\n  grid-template-columns: repeat(3, 1fr);\n}",
    ];
  if (a.n === "url()")
    return [
      '<div class="box"></div>',
      '.box {\n  width: 210px;\n  height: 150px;\n  background: url("/stack.svg") center / contain no-repeat;\n}',
    ];

  let { n, type, cat } = a,
    code = "",
    html = demo,
    pre = "",
    after = "",
    target = ".box",
    v = value(a.row);
  if (type === "units") {
    code = /^(deg|grad|rad|turn)$/.test(n)
      ? "transform: rotate(" +
        { deg: 20, grad: 25, rad: 0.4, turn: 0.08 }[n] +
        n +
        ")"
      : n === "fr"
        ? "display: grid; grid-template-columns: 1fr 2fr 1fr"
        : /^(ms|s)$/.test(n)
          ? "animation: wave " +
            (n === "ms" ? 1200 : 1.2) +
            n +
            " infinite alternate"
          : /^(Hz|kHz|dpcm|dpi|dppx|x)$/.test(n)
            ? ""
            : "width: " +
              ({ px: 120, cm: 3, mm: 30, pt: 90, in: 1, rem: 8, em: 6, Q: 100 }[
                n
              ] || 12) +
              n;
    if (n === "fr") html = multi;
    if (code.startsWith("animation")) after = frames;
  } else if (type === "selectors") {
    let sel =
      examples[n]?.[1] ||
      {
        "Type selectors": "span",
        "Class selectors": ".box",
        "ID selectors": "#demo",
        "Universal selectors": "*",
        "Attribute selectors": "[class]",
        "Child combinator": ".box > span",
        "Descendant combinator": ".box span",
        "Selector list": "span, .box",
        "Next-sibling combinator": "span + span",
        "Subsequent-sibling combinator": "span ~ span",
        ":nth-child()": ":nth-child(2)",
        ":not()": ":not(.hidden)",
        ":is()": ":is(span)",
        ":where()": ":where(span)",
        ":lang()": ":lang(ru)",
        ":nth-last-child()": ":nth-last-child(1)",
      }[n] ||
      n;
    if (
      (sel.includes(" ") && !sel.includes("span")) ||
      sel.includes("()") ||
      sel.startsWith("::-")
    )
      return [];
    if (
      [
        ":checked",
        ":disabled",
        ":enabled",
        ":required",
        ":optional",
        ":invalid",
        ":valid",
        ":placeholder-shown",
        "::placeholder",
        ":read-only",
        ":read-write",
        ":focus",
        ":focus-visible",
      ].includes(n)
    ) {
      let attr =
        {
          ":checked": 'type="checkbox" checked',
          ":disabled": "disabled",
          ":required": "required",
          ":invalid": "required",
          ":read-only": "readonly",
        }[n] || "";
      return [
        '<input placeholder="Текст" ' + attr + ">",
        "input" +
          n +
          " {\n  color: #6d21c9;\n  background: #c8b6ff;\n  outline: 4px solid #c8b6ff;\n}",
      ];
    }
    if (n === "::marker")
      return ["<ul><li>CSS</li></ul>", "li::marker { color: #c8b6ff; }"];
    if (n === "::first-letter" || n === "::first-line")
      return [demo, ".box" + n + " { color: purple; font-size: 32px; }"];
    html = multi.replace("class=", 'tabindex="0" id="demo" class=');
    target = sel.startsWith(":")
      ? (sel.startsWith(":has") ? ".box" : "span") + sel
      : sel;
    code =
      (sel.startsWith("::") ? 'content: "★";\n  ' : "") +
      "color: #c8b6ff;\n  background: #6237ba";
  } else if (type === "atRules") {
    if (n === "@keyframes")
      return [
        html,
        frames + "\n.box { animation: wave 1s infinite alternate; }",
      ];
    if (!examples[n]) return [];
    return [
      html,
      (n === "@container" ? "body { container-type: inline-size; }\n" : "") +
        examples[n][1] +
        " {\n  .box { background: #bf96ff; }\n}",
    ];
  } else if (type === "functions") {
    code = examples[n]?.[1] || "";
    let f = n.slice(0, -2);
    if (/gradient/.test(f))
      code = "background: " + f + "(coral, violet, skyblue)";
    if (/^(rotate|skew|scale|translate)([XYZ])?$/.test(f))
      code =
        "transform: " +
        f +
        "(" +
        (f.startsWith("scale")
          ? "1.3"
          : f.startsWith("translate")
            ? "28px"
            : "24deg") +
        ")";
    if (
      /^(blur|brightness|contrast|grayscale|hue-rotate|invert|opacity|saturate|sepia|drop-shadow)$/.test(
        f,
      )
    )
      code =
        "filter: " +
        f +
        "(" +
        ({
          blur: "5px",
          "hue-rotate": "80deg",
          "drop-shadow": "5px 8px 4px violet",
          saturate: "200%",
        }[f] || "60%") +
        ")";
    let extra = {
      abs: "width: abs(-160px)",
      pow: "width: calc(pow(2, 7) * 1px)",
      sqrt: "width: calc(sqrt(225) * 10px)",
      circle: "clip-path: circle(40%)",
      ellipse: "clip-path: ellipse(48% 35%)",
      inset: "clip-path: inset(10px round 20px)",
      polygon: "clip-path: polygon(50% 0, 100% 100%, 0 100%)",
      sin: "width: calc(200px * sin(45deg))",
      cos: "width: calc(200px * cos(30deg))",
      "light-dark": "color-scheme: dark; background: light-dark(pink, violet)",
      env: "padding: calc(20px + env(safe-area-inset-top))",
      round: "width: round(153px, 10px)",
      mod: "width: mod(350px, 200px)",
      rem: "width: rem(350px, 200px)",
    };
    if (extra[f]) code = extra[f];
    let fn = {
      rgb: "255 156 130",
      rgba: "255, 140, 90, .8",
      hsl: "260 90% 70%",
      hsla: "260, 90%, 70%, .8",
      oklch: "80% .18 150",
      oklab: "80% .12 .1",
      hwb: "180 30% 10%",
      lab: "80% 20 30",
      lch: "70% 60 220",
      color: "display-p3 1 .5 0",
    };
    if (fn[f]) code = "background: " + f + "(" + fn[f] + ")";
    if (["min", "max"].includes(f)) code = "width: " + f + "(150px, 60%)";
    if (f === "minmax") {
      html = multi;
      code = "display: grid;\n  " + code;
    }
  } else {
    if (n !== "--*" && !CSS.supports(n, v)) return [];
    code = n + ": " + v;
    if (n === "--*") code = "--accent: #d6aaff;\n  background: var(--accent)";
    if (cat === "Типографика" || ["color", "text-shadow"].includes(n))
      pre = "background: #33274b;\n  color: white;\n  font-size: 26px;\n  ";
    if (cat === "Типографика") html = '<div class="box">Атлас CSS</div>';
    if (cat === "Flexbox и Grid" || n === "display") {
      html = multi;
      pre =
        (n === "display"
          ? ""
          : "display: " +
            (n.startsWith("grid") || n.startsWith("place") ? "grid" : "flex") +
            ";\n  ") + "width: 85%;\n  min-height: 130px;\n  gap: 6px;\n  ";
      if (
        /^(order|flex$|flex-grow|flex-shrink|flex-basis|align-self|grid-(row|column|area))/.test(
          n,
        )
      ) {
        target = ".box { " + pre + "}\n.box span:nth-child(2)";
        pre = "";
      }
    }
    if (n === "box-shadow") pre = "background: #ccacff;\n  ";
    if (n === "object-fit" || n === "object-position") {
      html = '<img class="box" alt="Пример" src="stack.svg">';
      pre = "width: 220px; height: 125px; padding: 0; object-fit: contain;\n  ";
    }
    if (n === "position") pre = "top: 25px;\n  ";
    if (n === "overflow" || n === "resize") {
      pre =
        "height: 78px;\n  width: 170px;\n  " +
        (n === "resize" ? "overflow: auto;\n  " : "");
      html =
        '<div class="box">Прокрутите содержимое блока, чтобы увидеть весь текст примера.</div>';
    }
    if (n === "accent-color") {
      html = '<input type="checkbox" checked>';
      target = "input";
      pre = "width: 38px; height: 38px;\n  ";
    }
    if (n === "backdrop-filter" || n === "mix-blend-mode") {
      target =
        "body { background: repeating-linear-gradient(45deg,#8764ee 0 20px,#ffc891 20px 40px); }\n.box";
      pre = "background: #ffffff55;\n  ";
    }
    if (n === "filter")
      pre = "background: linear-gradient(45deg, coral, violet);\n  ";
    if (n.startsWith("animation")) {
      after = frames;
      if (n !== "animation") pre = "animation: wave 1s infinite alternate;\n  ";
    }
    if (n.startsWith("transition"))
      after = ".box:hover { transform: rotate(20deg); }";
    if (n === "perspective")
      after = ".box span { display:block; transform: rotateY(60deg); }";
    if (n === "content") target = ".box::before";
    if (/^border.*(color|width)$/.test(n))
      pre = "border: 3px solid purple;\n  ";
    if (/^background-(size|repeat|position|clip)/.test(n))
      pre =
        "background: linear-gradient(45deg, coral, violet) no-repeat;\n  background-size: 50% 80%;\n  ";
  }
  return code ? [html, target + " {\n  " + pre + code + ";\n}\n" + after] : [];
}
const base =
  "*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#202127;color:white;font:600 20px Arial;text-align:center}.box{background:#c8b6ff;color:#17171d;border-radius:12px;padding:24px;min-width:110px}span{display:inline-block;padding:8px;background:#0002;border-radius:6px}";

export { value, sample, base };
