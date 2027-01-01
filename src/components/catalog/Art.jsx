import { useEffect, useRef } from "react";
import { motionOf } from "../../data/cardMotion.js";

export const css = (text = "") =>
  Object.fromEntries(
    text
      .split(";")
      .map((x) => x.replace("!important", "").trim())
      .filter(Boolean)
      .map((x) => {
        const cut = x.indexOf(":");
        return [
          x
            .slice(0, cut)
            .trim()
            .replace(/^-webkit-/, "Webkit-")
            .replace(/-([a-z])/gi, (_, c) => c.toUpperCase()),
          x.slice(cut + 1).trim(),
        ];
      }),
  );
const picture =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100"><path fill="#ffd0a8" d="M0 0h200v100H0z"/><circle cx="142" cy="34" r="17" fill="#fff3c4"/><path fill="#8a6fc7" d="m0 82 48-46 40 40 26-22 86 40v6H0z"/><path fill="#ff7aa8" d="M0 78h200v22H0z"/><circle cx="60" cy="70" r="14" fill="#28bfae"/></svg>',
  );
const phrase = "Кот спит на тёплом подоконнике, а за окном идёт дождь";
const letters = [..."ABCDEF"];
export function Scene({ name, a, child }) {
  const tiles = (n) =>
    letters.slice(0, n).map((x) => (
      <b key={x} style={child}>
        {x}
      </b>
    ));
  if (name === "text") return "Aa";
  if (name === "tiles") return tiles(3);
  if (name === "pick") return tiles(5);
  if (name === "grid") return tiles(6);
  if (name === "nest") return <b style={child} />;
  if (name === "para") return phrase;
  if (name === "cursor") return "Наведите сюда";
  if (name === "photo") return <img src={picture} alt="" style={child} />;
  if (name === "list")
    return ["Чай", "Кофе", "Сок"].map((x) => <b key={x}>{x}</b>);
  if (name === "wrap")
    return (
      <>
        <b style={child} />
        <span>{phrase}</span>
      </>
    );
  if (name === "svg")
    return (
      <svg viewBox="0 0 120 90" width="120" height="90">
        <path
          style={child}
          d="M60 78 18 40C2 18 38-2 60 24 82-2 118 18 102 40Z"
        />
      </svg>
    );
  return name === "symbol" ? a.n : null;
}
// auto: фигура движется сама, пока её видно. Так она показывает свойство в шапке страницы.
export function Art({ a, auto = false }) {
  const root = useRef();
  const spec = motionOf(a);
  useEffect(() => {
    const art = root.current,
      card = art.closest("article") || art;
    let stop = null,
      wanted = false;
    async function start() {
      if (wanted) return;
      wanted = true;
      // Проигрыватель нужен только после наведения.
      const { play } = await import("../../utils/cardPlay.js");
      if (wanted && !stop && art.isConnected) stop = play(art, a, spec);
    }
    function end() {
      wanted = false;
      stop?.();
      stop = null;
    }
    // На телефоне наведения нет: оживает карточка в середине экрана.
    if (auto || matchMedia("(hover: none)").matches) {
      const watch = new IntersectionObserver(
        ([e]) => (e.isIntersecting ? start() : end()),
        { rootMargin: auto ? "0px" : "-38% 0px -38% 0px" },
      );
      watch.observe(art);
      return () => {
        watch.disconnect();
        end();
      };
    }
    const events = [
      ["mouseenter", start],
      ["mouseleave", end],
      ["focusin", start],
      ["focusout", end],
    ];
    events.forEach(([name, f]) => card.addEventListener(name, f));
    return () => {
      events.forEach(([name, f]) => card.removeEventListener(name, f));
      end();
    };
  }, [a, auto]);
  return (
    <div ref={root} className={"art s-" + spec.scene} aria-hidden="true">
      <i style={css(spec.base)}>
        <Scene name={spec.scene} a={a} child={css(spec.child)} />
      </i>
      <small className="art-caption" />
    </div>
  );
}
