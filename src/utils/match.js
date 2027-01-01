import { resolveAssets } from "./assets.js";
// Сравнение двух страниц: место и размер каждого элемента плюс его заметные стили.
const styles =
  "color background-color background-image border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius border-top-width border-top-style border-top-color border-left-width box-shadow font-size font-weight font-style text-align text-transform text-decoration-line opacity rotate scale translate transform".split(
    " ",
  );
export const matchBase =
  "*{box-sizing:border-box}body{margin:0;padding:20px;min-height:100vh;background:#f4f0ff;color:#241946;font:16px/1.5 Arial,sans-serif}";
let frame;
function room() {
  if (frame?.isConnected) return frame.contentDocument;
  frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText =
    "position:fixed;left:-3000px;top:0;width:360px;height:280px;visibility:hidden;border:0";
  document.body.append(frame);
  const doc = frame.contentDocument;
  const policy = doc.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = "default-src 'none';style-src 'unsafe-inline';img-src data:";
  doc.head.append(policy, doc.createElement("style"));
  return doc;
}
function measure(html, css) {
  const doc = room();
  // Плавность мешает измерению: берём конечное состояние.
  doc.querySelector("style").textContent =
    matchBase +
    resolveAssets(css) +
    "\n*{transition:none!important;animation:none!important}";
  doc.body.innerHTML = resolveAssets(html);
  const out = {};
  [...doc.body.querySelectorAll("*")].forEach((el, i) => {
    const box = el.getBoundingClientRect(),
      look = doc.defaultView.getComputedStyle(el);
    // Поле border:0 и рамка без стиля выглядят одинаково.
    const border = parseFloat(look.borderTopWidth) > 0;
    for (const k of ["left", "top", "width", "height"]) out[i + k] = box[k];
    // 50%, 80px и 999px могут дать один и тот же круг. Сравниваем то, что видно.
    const half = Math.min(box.width, box.height) / 2;
    for (const k of styles)
      if (k.endsWith("-radius")) {
        const raw = look.getPropertyValue(k).split(" ")[0],
          size = parseFloat(raw) || 0;
        out[i + k] = Math.min(
          half,
          raw.endsWith("%") ? (size * box.width) / 100 : size,
        );
      } else
        out[i + k] =
          !border && /^border-top-(style|color)/.test(k)
            ? ""
            : look.getPropertyValue(k);
  });
  return out;
}
const close = (a, b) =>
  typeof a === "number" ? Math.abs(a - b) < 0.6 : a === b;
const cache = new Map();
// 0 — как в начале, 100 — точное совпадение.
export function compare(task, css) {
  if (!cache.has(task.id))
    cache.set(task.id, [
      measure(task.html, task.start),
      measure(task.html, task.answer),
    ]);
  const [start, goal] = cache.get(task.id);
  const now = measure(task.html, css);
  let got = 0,
    all = 0;
  for (const k in goal) {
    const need = !close(start[k], goal[k]),
      ok = close(now[k], goal[k]);
    if (!need && ok) continue;
    all++;
    if (ok) got++;
    else if (need && typeof goal[k] === "number")
      got += Math.max(
        0,
        1 - Math.abs(now[k] - goal[k]) / Math.abs(start[k] - goal[k]),
      );
  }
  return got === all ? 100 : Math.min(99, Math.floor((got / all) * 100));
}
