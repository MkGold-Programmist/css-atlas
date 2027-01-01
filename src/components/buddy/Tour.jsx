import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { calm } from "../../utils/motion.js";
import { Figure } from "./Figure.jsx";
import { beside, useFlight } from "./flight.js";

const shown = (selector) =>
  [...document.querySelectorAll(selector)].find(
    (el) => el.getClientRects().length,
  );
// Экскурсия: затемняет страницу, а робот летает от одной её части к другой и показывает рукой.
export default function Tour({ steps, look, end, from }) {
  const [list] = useState(() => steps.filter(([s]) => shown(s)));
  const [at, go] = useState(0);
  const hole = useRef(),
    card = useRef(),
    next = useRef(),
    robot = useRef(),
    frameBox = useRef(null);
  const size = innerWidth < 741 ? 84 : 118;
  const drive = useFlight(
    robot,
    () =>
      frameBox.current &&
      card.current &&
      beside(frameBox.current, size, card.current.getBoundingClientRect()),
    from,
  );
  const last = at === list.length - 1;
  useLayoutEffect(() => {
    if (!list.length) return end(false);
    const el = shown(list[at][0]);
    if (!el) return end(false);
    const tall = el.getBoundingClientRect().height > innerHeight * 0.55;
    el.scrollIntoView({
      block: tall ? "start" : "center",
      behavior: calm() ? "instant" : "smooth",
    });
    next.current.focus({ preventScroll: true });
    let frame;
    // Пока страница едет, рамка едет вместе с элементом.
    (function follow() {
      const r = el.getBoundingClientRect(),
        box = card.current.getBoundingClientRect();
      const top = Math.max(6, r.top - 8),
        bottom = Math.min(innerHeight - 6, r.bottom + 8),
        left = Math.max(6, r.left - 8),
        right = Math.min(innerWidth - 6, r.right + 8);
      Object.assign(hole.current.style, {
        left: left + "px",
        top: top + "px",
        width: Math.max(0, right - left) + "px",
        height: Math.max(0, bottom - top) + "px",
      });
      frameBox.current = {
        left,
        top,
        right,
        bottom,
        width: right - left,
        height: bottom - top,
      };
      const under = bottom + 14 + box.height < innerHeight,
        over = top - 14 - box.height > 0;
      const y = under
        ? bottom + 14
        : over
          ? top - 14 - box.height
          : innerHeight - box.height - 14;
      const x = Math.min(
        Math.max(12, (left + right) / 2 - box.width / 2),
        innerWidth - box.width - 12,
      );
      card.current.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      frame = requestAnimationFrame(follow);
    })();
    return () => cancelAnimationFrame(frame);
  }, [at]);
  useEffect(() => {
    const before = document.activeElement;
    const key = (e) => {
      if (e.key === "Escape") end(false);
      if (e.key === "ArrowRight") go((i) => Math.min(list.length - 1, i + 1));
      if (e.key === "ArrowLeft") go((i) => Math.max(0, i - 1));
      if (e.key === "Tab") {
        // Фокус остаётся в карточке: страница под затемнением пока недоступна.
        const all = [...card.current.querySelectorAll("button")];
        e.preventDefault();
        all[
          (all.indexOf(document.activeElement) +
            (e.shiftKey ? -1 : 1) +
            all.length) %
            all.length
        ].focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      before?.focus?.({ preventScroll: true });
    };
  }, []);
  if (!list.length) return null;
  return (
    <div
      className="tour"
      role="dialog"
      aria-modal="true"
      aria-label="Экскурсия"
    >
      <div className="tour-hole" ref={hole} />
      <div className="tour-card" ref={card}>
        <div className="panel">
          <p aria-live="polite">{list[at][1]}</p>
          <div className="row">
            <small>
              {at + 1} из {list.length}
            </small>
            <button type="button" className="chip" onClick={() => end(false)}>
              Хватит
            </button>
            {at > 0 && (
              <button type="button" className="chip" onClick={() => go(at - 1)}>
                Назад
              </button>
            )}
            <button
              ref={next}
              type="button"
              className="btn primary"
              onClick={() => (last ? end(true) : go(at + 1))}
            >
              {last ? "Понятно" : "Дальше"}
            </button>
          </div>
        </div>
      </div>
      <div className="tour-robot" ref={robot} style={{ width: size }}>
        <Figure look={look} mood="point" drive={drive} />
      </div>
    </div>
  );
}
