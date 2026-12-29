import { foundation, scene } from "../data/tasks.js";
// Only our static markup enters this frame. Candidate styles are set through textContent.
export function verify(task, code) {
  const frame = document.createElement("iframe");
  frame.title = "Проверка CSS";
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.style.cssText =
    "position:fixed;top:0;left:-3000px;height:300px;border:none;visibility:hidden;pointer-events:none";
  document.body.append(frame);
  try {
    const doc = frame.contentDocument;
    const guard = doc.createElement("meta");
    guard.httpEquiv = "Content-Security-Policy";
    guard.content = "default-src 'none'; style-src 'unsafe-inline'";
    doc.head.append(guard);
    doc.body.innerHTML = task.html || scene;
    const base = doc.createElement("style"),
      user = doc.createElement("style");
    base.textContent =
      (task.base || foundation) +
      "\n" +
      (task.extra || "") +
      "\n*{transition-duration:0s!important;transition-delay:0s!important;animation-play-state:paused!important}";
    // Transition exercises need their declared timing; allow it without a hover state.
    if (task.topics.some((x) => /^(transition|animation)/.test(x)))
      base.textContent = (task.base || foundation) + "\n" + (task.extra || "");
    doc.head.append(base, user);
    const results = task.checks.map((c) => ({ ...c, ok: true }));
    const read = (text, override = "") => {
      user.textContent = text;
      const el = doc.querySelector(".box");
      if (override) el.style.setProperty("--ink", override, "important");
      else el.style.removeProperty("--ink");
      return task.checks.map(({ sel, key }) => {
        const [selector, pseudo] = sel.split("::");
        const node = doc.querySelector(selector);
        const style = frame.contentWindow.getComputedStyle(
          node,
          pseudo ? "::" + pseudo : null,
        );
        const long = {
          border: [
            "border-top",
            "border-left",
            "border-bottom",
            "border-right",
          ],
          "border-radius": [
            "border-top-left-radius",
            "border-top-right-radius",
            "border-bottom-left-radius",
            "border-bottom-right-radius",
          ],
          gap: ["row-gap", "column-gap"],
          padding: [
            "padding-top",
            "padding-right",
            "padding-bottom",
            "padding-left",
          ],
          margin: [
            "margin-top",
            "margin-right",
            "margin-bottom",
            "margin-left",
          ],
        }[key] || [key];
        if (
          task.id === "path-1-2" &&
          key === "text-overflow" &&
          node.scrollWidth <= node.clientWidth
        )
          return "строка помещается целиком";
        return long.map((k) => style.getPropertyValue(k).trim()).join(" · ");
      });
    };
    for (const width of task.widths || [420]) {
      frame.style.width = width + "px";
      for (const override of task.token ? ["", "#1278fa"] : [""]) {
        const blank = read("", override),
          expected = read(task.solution, override),
          actual = read(code, override);
        results.forEach((r, i) => {
          let match = expected[i] === actual[i];
          // For a default value, require an explicit declaration in a matching rule.
          if (
            match &&
            (task.lessonStep || blank[i] === expected[i]) &&
            !override
          ) {
            const normalized = doc.createElement("div").style;
            if (task.article)
              normalized.setProperty(r.key, r.requested ?? task.requested);
            const explicit = (rules) =>
              Array.from(rules).some((rule) => {
                if (
                  rule.media &&
                  !frame.contentWindow.matchMedia(rule.conditionText).matches
                )
                  return false;
                // Chrome sometimes serializes a valid shorthand (border: none) only as longhands.
                const exact =
                  normalized.length > 0 &&
                  Array.from(normalized).every(
                    (name) =>
                      rule.style?.getPropertyValue(name) ===
                      normalized.getPropertyValue(name),
                  );
                const v = rule.style?.getPropertyValue(r.key);
                if (
                  (v || exact) &&
                  rule.selectorText &&
                  (exact ||
                    (v && v.trim() === r.requested) ||
                    !task.article ||
                    (blank[i] !== expected[i] &&
                      ![
                        "initial",
                        "inherit",
                        "unset",
                        "revert",
                        "revert-layer",
                      ].includes(r.requested)) ||
                    v === normalized.getPropertyValue(r.key))
                ) {
                  try {
                    const [selector, pseudo] = r.sel.split("::");
                    if (
                      (!pseudo || rule.selectorText.endsWith("::" + pseudo)) &&
                      doc
                        .querySelector(selector)
                        .matches(
                          pseudo
                            ? rule.selectorText.slice(0, -pseudo.length - 2)
                            : rule.selectorText,
                        )
                    )
                      return true;
                  } catch {}
                }
                return rule.cssRules && explicit(rule.cssRules);
              });
            match = !!explicit(user.sheet.cssRules);
          }
          if (!match && r.ok)
            Object.assign(r, {
              ok: false,
              width: task.widths ? width : null,
              expected: expected[i],
              actual: actual[i],
              override,
            });
        });
      }
    }
    return results;
  } finally {
    frame.remove();
  }
}
