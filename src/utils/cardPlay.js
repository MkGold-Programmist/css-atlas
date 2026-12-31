import { optionsFor } from "./lessonOptions.js";

const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Проигрывает кадры на фигуре карточки. Возвращает функцию остановки.
export function play(art, a, spec) {
  const shape = art.querySelector("i"),
    kids = [...shape.querySelectorAll("b")];
  const nodes = {
    i: [shape],
    b: kids.slice(0, 1),
    2: kids.slice(1, 2),
    all: kids,
    art: [art],
    img: [...shape.querySelectorAll("img")],
    span: [...shape.querySelectorAll("span")],
    shape: [...shape.querySelectorAll("svg > *")],
  }[spec.on];
  const label = art.querySelector(".art-caption");
  const { prop } = spec;
  let frames = spec.frames;
  if (frames)
    // Старый браузер может не знать отдельных значений: такие кадры пропускаем.
    frames = frames.filter((f) => Array.isArray(f) || CSS.supports(prop, f));
  if (!frames?.length) {
    if (a.type === "properties") {
      const { main, supported } = optionsFor(a);
      frames = main
        .filter((v) => v.length < 60)
        .slice(0, 6)
        .map((v) => (supported ? v : [v, ""]));
    }
    if (!frames?.length)
      frames =
        a.type === "selectors" && a.n.startsWith(":")
          ? [
              ["обычный вид", ""],
              [a.n + " сработал", ""],
            ]
          : [
              ["", ""],
              ["", ""],
            ];
  }
  const all = [...new Set([shape, ...kids, ...nodes])],
    saved = all.map((x) => x.getAttribute("style") || "");
  const still = quiet();
  let at = 0;
  const title = spec.names ?? (a.type === "properties" ? a.n : "");
  function step(animate) {
    const frame = frames[at % frames.length];
    const simple = !Array.isArray(frame);
    const before = kids.map((x) => x.getBoundingClientRect());
    if (spec.scene === "pick")
      kids.forEach((x, i) => x.classList.toggle("hit", frame[1].includes(i)));
    else
      for (const x of nodes) {
        if (simple) x.style.setProperty(prop, frame);
        else if (frame[1])
          x.style.cssText = saved[all.indexOf(x)] + ";" + frame[1];
      }
    if (spec.move && animate) shape.style.translate = at % 2 ? "52px" : "-52px";
    if (spec.turn) shape.style.rotate = at % 2 ? "50deg" : "0deg";
    if (spec.scroll)
      shape.scrollTo({ left: (at % 3) * 100, behavior: "smooth" });
    art.classList.toggle("odd", at % 2 === 1);
    const text = simple ? frame : frame[0];
    label.textContent = (title ? title + ": " : "") + text.replace(/art-/g, "");
    // Смена раскладки не плавная сама по себе, поэтому доводим детей до места.
    if (animate && !still && !spec.move)
      kids.forEach((x, i) => {
        const now = x.getBoundingClientRect(),
          old = before[i];
        const dx = old.left - now.left,
          dy = old.top - now.top;
        if (!now.width || !now.height || !old.width) return;
        const w = old.width / now.width,
          h = old.height / now.height;
        if (
          Math.abs(dx) + Math.abs(dy) < 1 &&
          Math.abs(w - 1) + Math.abs(h - 1) < 0.02
        )
          return;
        x.animate(
          [
            {
              transformOrigin: "0 0",
              transform: `translate(${dx}px, ${dy}px) scale(${w}, ${h})`,
            },
            { transformOrigin: "0 0", transform: "none" },
          ],
          { duration: 480, easing: "cubic-bezier(.2,.8,.3,1)" },
        );
      });
  }
  art.classList.add("playing");
  // Свойство не видно на простой фигуре: показываем значения и легко качаем её.
  if (!spec.frames && !spec.move && !spec.run && !still)
    art.classList.add("breathe");
  if (spec.shimmer && !still) art.classList.add("shimmer");
  if (spec.run) shape.style.animation = still ? "none" : spec.run;
  if (spec.move) shape.style.transition = "translate 0.8s";
  // Первый кадр равен покою, поэтому сразу показываем второй.
  at = frames.length > 1 ? 1 : 0;
  step(true);
  const timer = still
    ? 0
    : setInterval(
        () => {
          at++;
          step(true);
        },
        spec.slow ? 1700 : 1050,
      );
  return () => {
    clearInterval(timer);
    art.classList.remove("playing", "shimmer", "breathe", "odd");
    all.forEach((x, i) => {
      x.getAnimations().forEach((m) => !m.transitionProperty && m.cancel());
      if (saved[i]) x.setAttribute("style", saved[i]);
      else x.removeAttribute("style");
      x.classList.remove("hit");
    });
    if (spec.scroll) shape.scrollTo({ left: 0 });
  };
}
