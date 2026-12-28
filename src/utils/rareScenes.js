// Scenes use a single editable target. Supporting styles stay in the Base tab.
export function rareScene(n, v) {
  const key = n.replace(/^-webkit-/, "");
  const demo = (html, css = "", note = "", target = ".box") => ({
    html,
    css,
    note,
    target,
  });
  const box = '<div class="box">Лунный свет</div>';
  const svg = (inside, css = "", note = "") =>
    demo(
      '<svg width="100%" height="165" viewBox="0 0 240 130">' +
        inside +
        "</svg>",
      "svg{display:block}.box{fill:#ad8cf6;stroke:#653cb8;stroke-width:4px}" +
        css,
      note,
    );
  const rect = '<rect width="210" height="100" x="15" y="15" rx="12"';
  const path =
    '<path class="box" d="M22 105 L93 26 L112 105 L136 26 L215 105"/>';
  const star = "M120 8 L191 116 L28 50 L212 50 L49 116 Z";
  if (n === "d") return svg(path);
  if (n === "fill-rule")
    return svg(
      '<path class="box" d="' + star + '"/>',
      "",
      "Смотрите на центр звезды. При evenodd он остаётся пустым.",
    );
  if (n === "clip-rule")
    return svg(
      '<defs><clipPath id="star"><path class="box" d="' +
        star +
        '"/></clipPath></defs>' +
        rect +
        ' fill="#9061eb" clip-path="url(#star)"/>',
      "",
      "В центре пересекаются несколько участков контура.",
    );
  if (n === "stroke-miterlimit")
    return svg(path, ".box{fill:none;stroke-width:12px;stroke-linejoin:miter}");
  if (n === "vector-effect")
    return svg(
      '<path class="box" transform="scale(2)" d="M15 50 L60 12 L105 50"/>',
      "",
      "Линия увеличена вдвое. Сравните толщину контура.",
    );
  if (n.startsWith("marker"))
    return svg(
      '<defs><marker id="arrow" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto-start-reverse"><path d="M0 0 L5 2.5 L0 5 Z" fill="#e14189"/></marker></defs>' +
        path,
      ".box{fill:none;stroke-width:5px;marker:" +
        (v === "none" ? "url(#arrow)" : "none") +
        "}",
    );
  if (
    n === "text-anchor" ||
    (n.includes("baseline") && n !== "baseline-source")
  )
    return svg(
      '<path d="M120 0V130 M0 65H240" stroke="#a290e9" stroke-dasharray="4 3"/><text x="120" y="65" class="box">Atlas</text>',
      ".box{font:28px serif;stroke:none;fill:#7545bd}",
      "Перекрестие показывает исходную точку текста.",
    );
  if (n === "paint-order")
    return svg(
      '<text class="box" x="18" y="95">Atlas</text>',
      ".box{font:bold 86px serif;stroke-width:9px;fill:#ffbd89}",
    );
  if (n === "shape-rendering")
    return svg(path, ".box{fill:none;stroke-width:1.3px}");
  if (n.startsWith("stop-") || n === "color-interpolation")
    return svg(
      '<defs><linearGradient id="sky" ' +
        (n === "color-interpolation" ? 'class="box"' : "") +
        '><stop stop-color="#371a91"/><stop class="' +
        (n === "color-interpolation" ? "" : "box") +
        '" offset="50%" stop-color="#ff81bc"/><stop offset="100%" stop-color="#ffda87"/></linearGradient></defs>' +
        rect +
        ' fill="url(#sky)"/>',
      "",
      "Средняя точка градиента расположена на половине ширины.",
    );
  if (/^(flood-|lighting-color|color-interpolation-filters)/.test(n)) {
    const light = n === "lighting-color";
    const primitive = light
      ? '<feDiffuseLighting class="box" surfaceScale="8"><fePointLight x="60" y="15" z="65"/></feDiffuseLighting>'
      : '<feFlood class="box" flood-color="#9462f5" flood-opacity=".8"/>';
    return svg(
      '<defs><filter id="fx">' +
        primitive +
        '<feComposite in2="SourceAlpha" operator="in"/></filter></defs>' +
        rect +
        ' filter="url(#fx)"/>',
    );
  }
  if (n === "mask-type")
    return svg(
      '<mask id="mask" class="box"><rect width="120" height="130" fill="black"/><rect x="120" width="120" height="130" fill="white"/></mask>' +
        rect +
        ' fill="#7151c7" mask="url(#mask)"/>',
      "",
      "Обе половины непрозрачны. Левая чёрная, правая белая.",
    );
  if (key.startsWith("mask") && !key.includes("border")) {
    let css =
      ".box{width:80%;height:154px;padding:24px;border:12px dashed #824bbf;background:linear-gradient(130deg,#ffa78e,#8243ee);mask-image:radial-gradient(ellipse,#000 62%,transparent 64%);mask-size:52% 80%;mask-position:center;mask-repeat:no-repeat}";
    if (key === "mask-composite")
      css +=
        ".box{mask-image:linear-gradient(black,black),linear-gradient(black,black);mask-position:20% center,80% center}";
    if (key === "mask-mode")
      css +=
        ".box{mask-image:linear-gradient(90deg,black,white);mask-size:100% 100%}";
    return demo(box, css);
  }
  if (n.startsWith("border-image"))
    return demo(
      box,
      ".box{width:76%;padding:18px;text-align:center;margin:auto;border:12px solid #bdb5e1;border-image:repeating-linear-gradient(45deg,#fe9c99 0 8px,#784ecb 8px 16px) 20% round}",
    );
  if (n.startsWith("-webkit-border"))
    return demo(box, ".box{border:5px solid #8044dc}");
  if (n.startsWith("-webkit-text-"))
    return demo(
      box,
      ".box{font:bold 44px system-ui;color:#ffa4ca;-webkit-text-stroke:1px #592986}",
    );
  if (n === "initial-letter")
    return demo(
      '<p class="box">Луна отражается в воде. Мягкий свет ложится на тихие волны у берега. Вдалеке зажигаются огни.</p>',
      ".box{max-width:340px;font:19px/1.5 Georgia;margin:auto}.box::first-letter{color:#862ebb;margin-right:6px}",
      "Сравните высоту первой буквы с числом строк рядом.",
      ".box::first-letter",
    );
  if (n === "tab-size")
    return demo(
      '<pre class="box">А\tЗвёзды\nБ\tЛуна\nВ\tОзеро</pre>',
      ".box{font:18px monospace;white-space:pre;overflow:auto}",
      "Между буквой и словом стоит один символ табуляции.",
    );
  if (n === "quotes")
    return demo(
      box,
      ".box::before{content:open-quote}.box::after{content:close-quote}",
    );
  if (n.startsWith("counter-"))
    return demo(
      '<ol><li>Луна</li><li class="box">Озеро</li><li>Звёзды</li></ol>',
      "ol{counter-reset:item;list-style:none;padding:0}li{padding:10px}li::before{counter-increment:item;content:counter(item) ' · '}",
      "Правило действует на вторую строку. Номер выводится через ::before, где счётчик увеличивается ещё на единицу.",
    );
  if (n.startsWith("ruby-"))
    return demo(
      '<ruby class="box">月<rt>つき</rt>空<rt>そら</rt></ruby>',
      ".box{font-size:46px;line-height:2.5}rt{color:#883baf}",
    );
  if (n.startsWith("math-"))
    return demo(
      '<math style="font-size:42px"><mrow class="box"><mfrac><mn>1</mn><mn>2</mn></mfrac><mo>+</mo><msup><mi>x</mi><mn>2</mn></msup></mrow></math>',
      ".box{font-size:math}",
    );
  if (
    n.startsWith("text-emphasis") ||
    n.startsWith("text-auto") ||
    n === "line-break" ||
    n === "text-spacing-trim"
  )
    return demo(
      '<div class="box" lang="ja">月の光「CSS」夜空に輝く星。春の風、花びら。</div>',
      ".box{font-size:22px;line-height:2.1;max-width:300px}" +
        (n === "text-emphasis-position" || n === "text-emphasis-color"
          ? ".box{text-emphasis:filled dot}"
          : ""),
    );
  if (n === "text-orientation" || n === "text-combine-upright")
    return demo(
      '<div style="writing-mode:vertical-rl;font-size:23px">春 <span class="box">2026</span> 月</div>',
    );
  if (n === "unicode-bidi")
    return demo(
      'АБВ <span class="box" dir="rtl">Atlas 123 مرحبا</span> ГДЕ',
      ".box{direction:rtl}",
    );
  if (n === "word-wrap" || n.startsWith("hyphen"))
    return demo(
      '<div class="box">Лунный свет. До&shy;сто&shy;при&shy;ме&shy;ча&shy;тель&shy;ность. ДлинноеСловоБезПробелов</div>',
      ".box{width:176px;hyphens:auto}",
      "Автоматические переносы зависят от словаря браузера. В первое длинное слово добавлены мягкие переносы.",
    );
  if (
    n.startsWith("font-variation") ||
    n.startsWith("font-feature") ||
    n.startsWith("font-variant") ||
    n === "font-kerning" ||
    n === "font-optical-sizing"
  )
    return demo(
      '<div class="box">AV fi ffi · 0123456789<br/>1111 8888 1/2 Aa<br/>月 春 ☀ ❤</div>',
      "@font-face{font-family:Atlas;src:url(./inter-latin-wght-normal.woff2);font-weight:100 900}.box{font:28px/1.6 Atlas,Georgia,serif}",
      "Рисунок изменится, если шрифт содержит выбранный вариант знаков.",
    );
  if (n === "offset" || n.startsWith("offset-")) {
    return demo(
      '<svg viewBox="0 0 300 140"><path d="M25 100 Q145 -45 275 100" fill="none" stroke="#8854cc" stroke-dasharray="4 4"/></svg><div class="box">➤</div>',
      ".stage{width:300px;height:140px}.box{position:absolute;top:0;left:0;padding:7px 13px;offset-path:path('M25 100 Q145 -45 275 100');offset-distance:38%}" +
        (n === "offset-position"
          ? ".box{offset-path:ray(70deg closest-side);offset-distance:60%}"
          : ""),
      "Пунктир служит ориентиром для сравнения положения стрелки.",
    );
  }
  if (
    n === "shape-outside" ||
    n === "shape-margin" ||
    n === "shape-image-threshold"
  )
    return demo(
      '<div class="box"></div>' +
        "По воде бегут блики. Луна отражается в озере. ".repeat(4),
      ".stage{max-width:390px}.box{float:left;width:138px;height:138px;padding:0;background:radial-gradient(#7954db,transparent 70%);shape-outside:radial-gradient(#7954db,transparent 70%);shape-image-threshold:.45}",
    );
  if (n === "overflow-clip-margin")
    return demo(
      '<div class="box"><div>Содержимое</div></div>',
      ".box{overflow:clip;width:70%;height:105px;border:2px dashed #8245be}.box div{background:#74daba;width:150%;height:130px}",
    );
  if (n === "border-shape")
    return demo(
      box,
      ".box{border:6px solid #6241b9;height:130px;text-align:center;padding-top:46px}",
    );
  if (n === "clip")
    return demo(
      box,
      ".stage{height:150px}.box{position:absolute;inset:0;background:linear-gradient(110deg,#fe8dbc,#7248fd)}",
    );
  if (
    n === "perspective-origin" ||
    n === "transform-style" ||
    n === "transform-box"
  )
    return demo(
      '<div class="box"><span class="tile">A</span><span class="tile">B</span></div>',
      ".stage{perspective:350px}.box{perspective:200px;text-align:center;padding:28px;border:10px solid #9064ee;transform:rotateY(-28deg);transform-origin:left}.tile{transform:rotateY(48deg) translateZ(32px);margin:8px}",
    );
  if (n.startsWith("contain-intrinsic"))
    return demo(
      box,
      ".box{contain:size;display:inline-block;padding:12px;border:2px solid #8d48b8}",
      "При изоляции размеров браузер рассчитывает размер рамки так, словно текста нет.",
    );
  if (n === "reading-flow" || n === "reading-order")
    return demo(
      '<div class="' +
        (n === "reading-flow" ? "box" : "group") +
        '"><button>А</button><button class="' +
        (n === "reading-order" ? "box" : "mid") +
        '">Б</button><button>В</button></div>',
      ".stage>div{display:flex;flex-direction:row-reverse;gap:12px;reading-flow:flex-visual}button{padding:16px}button:focus{outline:4px solid #b52f8b}",
      "Перемещайтесь по кнопкам клавишей Tab и следите за рамкой фокуса.",
    );
  if (n === "interactivity")
    return demo(
      '<button class="box">Нажмите Tab</button><button>Дальше</button>',
      "button{padding:16px}button:focus{outline:4px solid #8746c9}",
      "Проверьте, получает ли первая кнопка фокус.",
    );
  if (n === "caption-side")
    return demo(
      '<table><caption class="box">Ночное небо</caption><tbody><tr><td>Луна</td><td>Звёзды</td></tr></tbody></table>',
      "table{width:100%}td{background:#85dcc7;padding:14px}",
    );
  if (
    [
      "orphans",
      "widows",
      "break-inside",
      "break-before",
      "break-after",
    ].includes(n)
  )
    return demo(
      '<div class="columns">Вечер<br>Сумерки<br>Ночь<div class="box">Луна<br>Звёзды<br>Озеро<br>Река</div>Рассвет</div>',
      ".columns{columns:2;column-fill:auto;height:144px;column-rule:2px solid #9068df}.box{padding:0;line-height:24px}",
      "Вертикальная черта разделяет колонки. Правила печатных страниц проверяйте при печати.",
    );
  if (/^(anchor-|position-(anchor|area|try|visibility))/.test(n)) {
    const onAnchor = n === "anchor-name",
      scope = n === "anchor-scope";
    const body =
      '<div class="' +
      (scope ? "box" : "map") +
      '"><span class="' +
      (onAnchor ? "box" : "pin") +
      '">Якорь</span><span class="' +
      (onAnchor || scope ? "label" : "box") +
      '">Метка</span></div>';
    return demo(
      body,
      ".stage>div{position:relative;height:200px;background:#e7e1fc;padding:0}.stage>div>span{position:absolute;inset:auto;padding:7px 10px;border-radius:9px;white-space:nowrap}.stage>div>span:first-child{anchor-name:--card;top:42%;left:39%;background:#71d5bf}.stage>div>span:last-child{position-anchor:--card;position-area:bottom;background:#bb96fc;margin:6px;position-try-fallbacks:flip-block}" +
        (n.startsWith("position-try") || n === "position-visibility"
          ? ".stage>div>span:first-child{top:82%} .stage>div>span:last-child{position-try-fallbacks:none}"
          : "") +
        "@position-try --card{position-area:top}",
      "Бирюзовый блок служит якорем. Сравните положение сиреневой метки относительно него.",
    );
  }
  if (/^scroll-(margin|padding|snap-stop|behavior)|^overscroll/.test(n)) {
    const child = n.startsWith("scroll-margin") || n === "scroll-snap-stop";
    const axis = /inline|left|right|-x$/.test(n);
    const cards = [1, 2, 3, 4]
      .map(
        (i) =>
          '<div id="p' +
          i +
          '" class="' +
          (child && i === 2 ? "box" : "slide") +
          '">' +
          i +
          "</div>",
      )
      .join("");
    return demo(
      '<div class="' +
        (child ? "rail" : "box") +
        '">' +
        cards +
        '</div><a href="#p1">К началу</a> · <a href="#p2">К карточке 2</a>',
      ".stage>div{height:156px;overflow:auto;display:flex;gap:12px;flex-direction:" +
        (axis ? "row" : "column") +
        ";scroll-snap-type:" +
        (axis ? "x" : "y") +
        " mandatory;padding:0}.stage>div>div{display:grid;place-items:center;flex:0 0 70%;scroll-snap-align:start;background:#b898ee}.stage>div>div:nth-child(2){background:#6cddc3}a{color:#542981}",
      "Перейдите к карточке 2 или прокрутите список вручную.",
    );
  }
  if (n.includes("trigger")) {
    const onText = n === "animation-trigger";
    const title = onText ? "box" : "moon";
    const section = onText ? "gate" : "box";
    return demo(
      '<div class="scroll"><div>Прокрутите вниз ↓</div><section class="' +
        section +
        '"><span class="' +
        title +
        '">Луна</span></section><div>Вернитесь вверх ↑</div></div>',
      ".scroll{height:162px;overflow:auto;trigger-scope:--card}.scroll>div{height:174px;padding:12px}.scroll section{timeline-trigger:--card view() contain;background:#efb5dd;padding:12px}.scroll span{display:inline-block;background:#7956df;color:white;padding:12px;border-radius:10px;animation:appear .8s both;animation-trigger:--card play reset}@keyframes appear{from{translate:0;opacity:.5}to{translate:85px;opacity:1}}",
      "Медленно прокрутите область вниз и вернитесь к началу. Следите за надписью, когда розовый блок входит в окно и выходит из него.",
    );
  }
  if (
    n === "scroll-initial-target" ||
    n === "scroll-marker-group" ||
    n === "scroll-target-group"
  ) {
    const group = n === "scroll-marker-group";
    return demo(
      '<nav class="' +
        (n === "scroll-target-group" ? "box" : "links") +
        '"><a href="#one">Начало</a> · <a href="#two">Озеро</a></nav><div class="' +
        (group ? "box" : "strip") +
        '"><section id="one">Луна</section><section id="two" class="' +
        (n === "scroll-initial-target" ? "box" : "lake") +
        '">Озеро</section></div>',
      ".stage>div{height:135px;overflow:auto;padding:0}.stage section{height:150px;background:#b9adff;padding:12px}.stage #two{background:#72d9c9}.stage nav{padding:6px}.stage a:target-current{background:#ffbeda}.stage section::scroll-marker{content:'◆';margin:6px}.stage section::scroll-marker:target-current{color:coral}",
      "Выбирайте разделы по ссылкам или прокручивайте карточки.",
    );
  }
  if (
    /^(scroll-timeline|view-timeline|animation-range|animation-timeline|timeline-scope|timeline-trigger|trigger-scope|animation-trigger)/.test(
      n,
    )
  ) {
    const scroll = n.startsWith("scroll-timeline");
    const x = /^(inline|x)$| x$/.test(v);
    const rail = scroll ? "box" : "rail",
      card = scroll ? "gem" : "box";
    const trigger = n.includes("trigger");
    const css =
      ".stage>div{height:180px;overflow:auto;scroll-timeline:--card " +
      (x ? "x" : "y") +
      ";background:#e6dfff;padding:0}.stage>div>div{" +
      (x
        ? "width:280%;padding:35px 0 0 100%"
        : "height:470px;padding-top:123px") +
      "}.stage section{view-timeline:--card " +
      (x ? "inline" : "block") +
      ";width:130px;height:74px;padding:12px;background:#8c61ef;color:white;border-radius:12px;animation:glow linear both;animation-timeline:" +
      (scroll
        ? "scroll(" + (x ? "x" : "y") + ")"
        : "view(" + (x ? "inline" : "block") + ")") +
      ";animation-range:entry 0% exit 100%}@keyframes glow{from{translate:0; background:#6434ba}to{translate:70px;background:#bc3862}}";
    return demo(
      '<div class="' +
        rail +
        '"><div><section class="' +
        card +
        '">Луна</section></div></div>',
      css +
        (scroll
          ? ".stage section{view-timeline:none;animation-timeline:--card}"
          : n.startsWith("view-timeline")
            ? ".stage section{animation-timeline:--card}.rail{scroll-timeline:none}"
            : ""),
      trigger
        ? "Здесь показан участок прокрутки. Движение задаёт animation-timeline, а для отдельного запуска по условию нужна связанная пара триггера и анимации."
        : "Прокрутите область " +
            (x ? "по горизонтали." : "вниз.") +
            " Положение и цвет карточки зависят от прогресса шкалы.",
    );
  }
  if (n.startsWith("view-transition"))
    return demo(
      box,
      ".box{width:44%;text-align:center;view-transition-name:card}.stage.moved .box{margin-left:54%;background:#80e2c0}::view-transition-group(*){animation-duration:1.2s}",
      "Во время перехода сравните перемещение самой карточки с плавной заменой всего кадра.",
    );
  if (n.startsWith("scrollbar-"))
    return demo(
      '<div class="box">' + "Луна над водой<br>".repeat(14) + "</div>",
      ".box{height:142px;overflow:scroll}",
      "Прокрутите текст. Системные настройки могут скрывать полосу прокрутки.",
    );
  if (/^(page|print-color-adjust)/.test(n))
    return demo(
      "Первая страница" + box + "Продолжение текста",
      ".box{background:#fb9daf;color:#461560;margin:8px 0}",
      "На экране видна разметка. Скачайте пример из редактора и откройте предварительный просмотр печати.",
    );
  if (n === "color-scheme")
    return demo(
      '<div class="box"><input value="Пример"> <button>ОК</button></div>',
      ".box{background:Canvas;color:CanvasText}input,button{padding:8px;max-width:100%}",
    );
  if (
    n === "contain" ||
    n === "container" ||
    n === "container-type" ||
    n === "container-name"
  )
    return demo(
      '<div class="box"><span>Луна</span><span>Озеро</span></div>',
      ".box{container:card / inline-size;height:100px}.box span{display:block;padding:5px;background:#ffbad5}@container " +
        (n === "container-name" ? "card " : "") +
        "(min-width:180px){.box span{display:inline-block;background:#7dddc3}}",
      "Если запрос по ширине срабатывает, подписи становятся бирюзовыми и встают в ряд.",
    );
}
