import { resolveAssets } from "./assets.js";
// Проверка проекта: страница собирается в невидимой рамке без скриптов, и мы смотрим на готовый результат.
let frame;
function room() {
  if (frame?.isConnected) return frame;
  frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText =
    "position:fixed;left:-3000px;top:0;height:600px;visibility:hidden;border:0";
  document.body.append(frame);
  const doc = frame.contentDocument;
  const policy = doc.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = "default-src 'none';style-src 'unsafe-inline';img-src data:";
  doc.head.append(policy, doc.createElement("style"));
  return frame;
}
// Опасное и лишнее из чужой разметки убираем до показа.
export function tidy(html) {
  const box = document.createElement("template");
  box.innerHTML = html;
  box.content
    .querySelectorAll("script,meta,base,link,iframe,object,embed")
    .forEach((el) => el.remove());
  return box.innerHTML;
}
export function checkProject(project, [css, html, base]) {
  const frame = room(),
    doc = frame.contentDocument;
  const at = (width) => (frame.style.width = width + "px");
  at(900);
  doc.querySelector("style").textContent =
    resolveAssets(base + "\n" + css) +
    "\n*{transition:none!important;animation:none!important}";
  doc.body.innerHTML = resolveAssets(tidy(html));
  const look = (s) => {
    const el = doc.querySelector(s);
    return el && doc.defaultView.getComputedStyle(el);
  };
  return project.checks.map(([label, hint, test]) => {
    at(900);
    let ok = false;
    try {
      ok = !!test({ doc, look, at });
    } catch {}
    return { label, hint, ok };
  });
}
