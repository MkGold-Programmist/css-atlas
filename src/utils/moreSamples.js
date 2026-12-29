const card = '<div class="box">CSS Atlas</div>';
const three =
  '<div class="box"><span>A</span> <span>B</span> <span>C</span></div>';
const ink = "background:#6136b0; color:white;";
const declarations = {
  "acos()": "transform:rotate(acos(.8))",
  "asin()": "transform:rotate(asin(.5))",
  "atan()": "transform:rotate(atan(.5))",
  "atan2()": "transform:rotate(atan2(1, 2))",
  "exp()": "width:calc(60px * exp(1))",
  "hypot()": "width:hypot(120px,160px)",
  "log()": "width:calc(50px * log(8,2))",
  "tan()": "width:calc(200px * tan(40deg))",
  "sign()": "transform:translateX(calc(40px * sign(-5)))",
  "matrix()": "transform:matrix(1,.2,-.25,1,15,0)",
  "matrix3d()": "transform:matrix3d(1,0,0,0, .3,1,0,0, 0,0,1,0, 20,0,0,1)",
  "perspective()": "transform:perspective(220px) rotateY(38deg)",
  "rotate3d()": "transform:rotate3d(1,1,0,45deg)",
  "scale3d()": "transform:scale3d(1.6,.8,1)",
  "translate3d()": "transform:perspective(260px) translate3d(12px,8px,45px)",
  "translateZ()": "transform:perspective(300px) translateZ(65px)",
  "scaleZ()": "transform:perspective(300px) scaleZ(2) translateZ(30px)",
  "path()": 'clip-path:path("M 0 0 H 145 L 116 36 L 145 72 H 0 Z")',
  "rect()": "clip-path:rect(4px 140px 65px 5px round 24px)",
  "xywh()": "clip-path:xywh(5px 6px 130px 60px round 30px)",
  "calc-size()": "width:calc-size(max-content, size + 64px)",
  "ray()": "offset-path:ray(45deg closest-side);offset-distance:30px",
  "random()": "transform:rotate(random(-30deg,30deg))",
  "random-item()": "background:random-item(--tone, plum, coral, gold)",
  "image-set()":
    "background-image:image-set(linear-gradient(plum,coral) 1x,linear-gradient(gold,pink) 2x)",
  "cross-fade()":
    "background-image:cross-fade(40% linear-gradient(plum,coral),linear-gradient(gold,pink))",
};
const rules = {
  "@property":
    '@property --tone { syntax: "<color>"; inherits: false; initial-value: plum; } .box { background:var(--tone) }',
  "@starting-style":
    ".box {transition:transform 2s} @starting-style { .box {transform:rotate(-45deg)} }",
  "@font-face":
    '@font-face {font-family:Book;src:local("Georgia")} .box {font-family:Book,serif}',
  "@namespace":
    "@namespace h url(http://www.w3.org/1999/xhtml); h|span {color:purple}",
  "Namespace separator":
    "@namespace h url(http://www.w3.org/1999/xhtml); h|span {color:purple}",
  "Nesting selector": ".box { & > span:first-child { background:plum } }",
  "Pseudo-classes": "span:first-child {background:plum}",
  "Pseudo-elements": 'span::before {content:"★";color:purple}',
  "counter()":
    '.box {counter-reset:item} span::before {counter-increment:item;content:counter(item) ". "}',
  "counters()":
    '.box {counter-reset:item 2} span {counter-reset:item} span::before {counter-increment:item;content:counters(item,".") " "}',
  "attr()": '.box::after {content:" · " attr(class);color:purple}',
  "fit-content()":
    ".box {display:grid;grid-template-columns:fit-content(80px) 1fr 1fr;gap:5px;width:90%}",
  ":focus-within": ".box:focus-within {outline:4px solid plum}",
  ":root": ":root {--ink: #7530b4} .box {color:var(--ink)}",
  ":scope": ":scope {--fill:plum} .box {background:var(--fill)}",
  "::selection": "::selection {color:white;background:purple}",
};
const special = {
  "@page":
    "Правило меняет поля печатной страницы. Проверьте его в режиме печати отдельного документа.",
  "@charset": "Кодировка указывается в самом начале отдельного файла CSS.",
  "@import":
    "Загрузка другого файла требует внешней таблицы стилей. В учебном окне сетевые запросы ограничены.",
  "@document": "Условие зависит от адреса документа и поддержки браузера.",
  "@view-transition":
    "Переход между документами требует двух страниц с разрешённой навигационной анимацией.",
  "@position-try":
    "Запасная позиция нужна привязанному элементу, когда он выходит за пределы области просмотра.",
  "@font-feature-values":
    "Для именованных вариантов нужен шрифт с подходящими типографическими функциями.",
  "@font-palette-values": "Применяется к цветным шрифтам, содержащим палитры.",
  "paint()": "Нужен отдельно зарегистрированный модуль рисования.",
  "layer()": "Функция задаёт слой подключаемой через @import таблицы стилей.",
  Hz: "Частота измеряется в колебаниях в секунду. 440Hz соответствуют 0.44kHz. У частоты нет экранного размера.",
  kHz: "Один килогерц равен тысяче герц. 2kHz соответствуют 2000Hz. У частоты нет экранного размера.",
};
export function specialNote(a) {
  const n = a.n;
  if (special[n]) return special[n];
  if (/^::-(ms|moz|webkit)/.test(n))
    return "Внутренняя часть стандартного элемента доступна лишь в отдельных движках. Для переносимого оформления используйте accent-color или собственный компонент.";
  if (/host|slotted|::part|:state/.test(n))
    return "Селектор требует веб-компонента и подходящей внутренней разметки.";
  if (/target-|leader|^:(left|right|first)$/.test(n))
    return "Результат зависит от контекста документа, например разбиения на печатные страницы или ссылки на другую часть текста.";
  if (
    /cue|playing|paused|muted|buffering|volume|seeking|stalled|picture-in-picture/.test(
      n,
    )
  )
    return "Состояние зависит от воспроизведения медиа или дорожки субтитров.";
  if (/view-transition/.test(n))
    return "Селектор срабатывает во время перехода между представлениями. Для этого нужен запущенный переход.";
  return "Для этой записи нужен специальный контекст или поддержка браузера. Сверьте синтаксис и доступность в документации.";
}
export function extraSample({ n, type }) {
  if (declarations[n]) {
    const css = declarations[n];
    return css.split(";").every((d) => CSS.supports(d))
      ? [card, ".box { " + css + "; }"]
      : [];
  }
  if (n === ":focus-within")
    return [
      '<div class="box"><input placeholder="Выберите поле"></div>',
      rules[n],
    ];
  if (rules[n]) return [three, rules[n]];
  if (/^(dpi|dpcm|dppx|x)$/.test(n))
    return [
      card,
      "@media (min-resolution: " +
        { dpi: 96, dpcm: 37, dppx: 1, x: 1 }[n] +
        n +
        ") { .box { " +
        ink +
        " } }",
    ];
  if (/^cq/.test(n))
    return [
      '<div style="width:80%;height:160px;container-type:size">' +
        card +
        "</div>",
      ".box {min-width:0;width:55" + n + ";padding:6px;overflow-wrap:anywhere}",
    ];
  if (n === "@counter-style" || n === "symbols()")
    return [
      "<ol><li>Небо</li><li>Море</li></ol>",
      n === "@counter-style"
        ? '@counter-style stars {system:cyclic;symbols:"★" "✦";suffix:" "} ol {list-style:stars}'
        : 'ol {list-style-type:symbols(cyclic "★" "✦")}',
    ];
  if (n === "anchor()" || n === "anchor-size()")
    return [
      "<b>Якорь</b>" + card,
      "b {anchor-name:--label} .box {position:absolute;position-anchor:--label;top:anchor(bottom);left:anchor(left);" +
        (n === "anchor-size()"
          ? "width:calc(anchor-size(width) + 100px);"
          : "") +
        "}",
    ];
  if (["scroll()", "view()"].includes(n))
    return [
      '<section style="height:150px;overflow:auto"><p>Прокрутите вниз ↓</p><div style="height:100px"></div>' +
        card +
        '<div style="height:180px"></div></section>',
      "@keyframes tint{from{background:pink}to{background:skyblue}} .box {animation:tint linear both;animation-timeline:" +
        n +
        "}",
    ];
  const easing = {
    "steps()": "steps(4,end)",
    "linear()": "linear(0,.2 50%,1)",
    "cubic-bezier()": "cubic-bezier(.5,0,.2,1)",
  }[n];
  if (easing)
    return [
      card,
      "@keyframes drift {to {transform:translateX(55px)}} .box {animation:drift 1.5s " +
        easing +
        " infinite alternate}",
    ];
  if (type !== "selectors") return;
  if (n === ":indeterminate")
    return [
      "<progress></progress>",
      "progress:indeterminate {outline:4px solid plum}",
    ];
  if (n === ":popover-open" || n === "::backdrop")
    return [
      '<button popovertarget="tip">Открыть подсказку</button><div id="tip" popover>CSS Atlas</div>',
      n === "::backdrop"
        ? "#tip::backdrop {background:#6746a855}"
        : "#tip:popover-open {padding:24px;background:plum}",
    ];
  if (n === ":user-invalid" || n === ":user-valid")
    return [
      '<input type="email" placeholder="Введите почту и нажмите Tab" required>',
      "input" +
        n +
        " {outline:4px solid " +
        (n === ":user-valid" ? "teal" : "tomato") +
        "}",
    ];
  if (n === ":autofill")
    return [
      '<input autocomplete="name" placeholder="Выберите сохранённое имя">',
      "input:autofill {outline:4px solid plum}",
    ];
  if (n.startsWith("::-") && CSS.supports("selector(" + n + ")")) {
    const progress = n.includes("progress") && !n.includes("range");
    return [
      progress
        ? '<progress value="60" max="100"></progress>'
        : '<input type="range">',
      (progress ? "progress" : "input") +
        " {appearance:none;height:20px} " +
        (progress ? "progress" : "input") +
        n +
        " {appearance:none;background:plum;height:20px;width:20px;border-radius:10px}",
    ];
  }
  if (
    ["::picker-icon", "::picker()", "::checkmark"].includes(n) &&
    CSS.supports("appearance", "base-select")
  ) {
    return [
      "<select><option>Весна</option><option>Зима</option></select>",
      "select,::picker(select){appearance:base-select} " +
        (n === "::picker()"
          ? "::picker(select)"
          : n === "::checkmark"
            ? "option::checkmark"
            : "select::picker-icon") +
        " {background:plum;color:purple}",
    ];
  }
  const selector = {
    ":dir()": ":dir(ltr)",
    ":nth-of-type()": ":nth-of-type(2)",
    ":nth-last-of-type()": ":nth-last-of-type(2)",
  }[n];
  if (selector) return [three, "span" + selector + " {" + ink + "}"];
  if ([":only-child", ":only-of-type", ":empty"].includes(n))
    return [
      '<div class="box"><span>' + (n === ":empty" ? "" : "A") + "</span></div>",
      "span" + n + " {" + ink + "padding:24px}",
    ];
  if ([":link", ":any-link", ":visited"].includes(n))
    return ['<a href="#atlas">Ссылка</a>', "a" + n + " {color:#a366ed}"];
  if ([":in-range", ":out-of-range"].includes(n))
    return [
      '<input type="number" min="1" max="5" value="' +
        (n === ":in-range" ? 3 : 7) +
        '">',
      "input" + n + " {" + ink + "}",
    ];
  if (n === "::file-selector-button")
    return ['<input type="file">', "input::file-selector-button {" + ink + "}"];
  if ([":open", "::details-content"].includes(n))
    return [
      "<details open><summary>Подробнее</summary>CSS Atlas</details>",
      "details" + n + " {" + ink + "}",
    ];
  if (n === ":default")
    return [
      '<input type="checkbox" checked>',
      "input:default {outline:4px solid plum}",
    ];
  if (n === ":target")
    return [
      '<a href="#demo">Перейти к цели</a><div id="demo">Цель</div>',
      "#demo:target {" + ink + "}",
    ];
  if (!n.endsWith("()") && n.startsWith(":")) {
    if (
      !CSS.supports("selector(" + n + ")") ||
      /host|slotted|modal|fullscreen|view-transition|backdrop|cue|target-|current|future|past|popover|buffering|playing|muted|visited|stalled|volume|seeking|paused|picture-in-picture|autofill|user-|indeterminate|spelling|grammar|checkmark|picker|scroll-marker|^:(left|first|right)$/.test(
        n,
      )
    )
      return [];
  }
}
