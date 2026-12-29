const px = (x) => Math.round(x * 10) / 10;
export function inspectBox(box, doc, enabled, onPick, report) {
  const win = doc.defaultView;
  const overlay = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
  overlay.setAttribute(
    "style",
    "position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:none;overflow:hidden",
  );
  overlay.setAttribute("aria-hidden", "true");
  if (enabled) doc.body.append(overlay);
  function draw(tag, attrs, text) {
    if (!enabled) return;
    const node = doc.createElementNS(overlay.namespaceURI, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (text) node.textContent = text;
    overlay.append(node);
  }
  function line(x, y, X, Y, color = "#6840bf") {
    draw("line", {
      x1: x,
      y1: y,
      x2: X,
      y2: Y,
      stroke: color,
      "stroke-width": 1.5,
      "stroke-dasharray": "4 2",
    });
  }
  function label(x, y, text) {
    const width = text.length * 7.6 + 10;
    x = Math.max(1, Math.min(x, win.innerWidth - width));
    y = Math.max(0, Math.min(y, win.innerHeight - 19));
    draw("rect", { x, y, width, height: 18, rx: 5, fill: "#342361" });
    draw(
      "text",
      { x: x + 5, y: y + 13, fill: "white", style: "font:600 12px monospace" },
      text,
    );
  }
  function render() {
    overlay.replaceChildren();
    const s = win.getComputedStyle(box),
      b = box.getBoundingClientRect();
    const flex = s.display.includes("flex"),
      grid = s.display.includes("grid");
    const cells = [...box.children].map((el) => el.getBoundingClientRect());
    const vertical = s.writingMode.startsWith("vertical"),
      column = s.flexDirection.startsWith("column");
    const down = vertical !== column;
    const reverse =
      s.flexDirection.endsWith("reverse") !==
      (!column ? s.direction === "rtl" : s.writingMode === "vertical-rl");
    const axis = down ? (reverse ? "↑" : "↓") : reverse ? "←" : "→";
    const crossReverse =
      (column ? s.direction === "rtl" : s.writingMode === "vertical-rl") !==
      (s.flexWrap === "wrap-reverse");
    const cross = down ? (crossReverse ? "←" : "→") : crossReverse ? "↑" : "↓";
    let distance = null;
    if (flex && cells.length > 1) {
      const first = [...cells].sort((a, b) =>
        down ? a.top - b.top : a.left - b.left,
      );
      const [a, c] = first;
      if (
        down
          ? a.left < c.right && a.right > c.left
          : a.top < c.bottom && a.bottom > c.top
      ) {
        distance = px(down ? c.top - a.bottom : c.left - a.right);
        const gap = parseFloat(down ? s.rowGap : s.columnGap) || 0;
        if (distance > 0) {
          const x = down ? a.left : a.right,
            y = down ? a.bottom : a.top;
          const w = down ? Math.min(a.width, 24) : distance,
            h = down ? distance : Math.min(a.height, 24);
          draw("rect", { x, y, width: w, height: h, fill: "#8654e759" });
          draw("rect", {
            x,
            y,
            width: down ? w : Math.min(w, gap),
            height: down ? Math.min(h, gap) : h,
            fill: "#07877f9c",
          });
          label(x, y - 19, distance + "px");
        }
      }
    }
    const p = box.parentElement?.getBoundingClientRect();
    if (p)
      draw("rect", {
        x: p.x,
        y: p.y,
        width: p.width,
        height: p.height,
        stroke: "#2563eb",
        "stroke-dasharray": "3 3",
        fill: "none",
      });
    const sides = ["Top", "Right", "Bottom", "Left"];
    let [x, y, w, h] = [b.left, b.top, b.width, b.height];
    for (const [k, color] of [
      ["margin", "#ec953c"],
      ["border", "#9253eb"],
      ["padding", "#12ac99"],
    ]) {
      const [t, r, d, l] = sides.map((side) =>
        Math.max(
          0,
          parseFloat(s[k + side + (k === "border" ? "Width" : "")]) || 0,
        ),
      );
      if (k === "margin") {
        x -= l;
        y -= t;
        w += l + r;
        h += t + d;
      }
      for (const [left, top, width, height] of [
        [x, y, w, t],
        [x + w - r, y, r, h],
        [x, y + h - d, w, d],
        [x, y, l, h],
      ])
        draw("rect", {
          x: left,
          y: top,
          width,
          height,
          fill: color,
          opacity: 0.32,
        });
      x += l;
      y += t;
      w -= l + r;
      h -= t + d;
    }
    draw("rect", {
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
      stroke: "#6840bf",
      fill: "none",
    });
    if (grid) {
      for (const rows of [false, true]) {
        const tracks =
          (rows ? s.gridTemplateRows : s.gridTemplateColumns).match(
            /[\d.]+px/g,
          ) || [];
        let start = rows ? y : x;
        const gap = parseFloat(rows ? s.rowGap : s.columnGap) || 0;
        tracks.slice(0, 32).forEach((v, i) => {
          if (rows) {
            line(x, start, x + w, start);
            label(x - 19, start, String(i + 1));
          } else {
            line(start, y, start, y + h);
            label(start, y - 19, String(i + 1));
          }
          start += parseFloat(v) + gap;
        });
        if (tracks.length) {
          if (rows) label(x - 19, start - gap, String(tracks.length + 1));
          else label(start - gap, y - 19, String(tracks.length + 1));
        }
      }
    } else
      label(
        x,
        y - 20,
        flex
          ? "Главная " + axis + "  Поперечная " + cross
          : px(b.width) + " × " + px(b.height),
      );
    const info = {
      size: px(b.width) + " × " + px(b.height),
      parent: p && px(p.width),
      gap: distance,
      justify: s.justifyContent,
      axis: flex ? axis : null,
      lines: flex && s.flexWrap === "nowrap",
      overflow: box.scrollWidth > box.clientWidth,
      position: s.position,
      top: s.top,
      bottom: s.bottom,
    };
    report(info);
  }
  function pick(e) {
    if (box.contains(e.target))
      onPick(e.target.closest(".tile") === box.children[1] ? "item" : "box");
  }
  render();
  doc.addEventListener("click", pick);
  win.addEventListener("resize", render);
  doc.addEventListener("scroll", render, true);
  return () => {
    overlay.remove();
    doc.removeEventListener("click", pick);
    win.removeEventListener("resize", render);
    doc.removeEventListener("scroll", render, true);
  };
}
