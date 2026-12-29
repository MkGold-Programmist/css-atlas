import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
export function Rail({ name, children, kind = "" }) {
  const ref = useRef(null),
    [edges, set] = useState([false, false]);
  useLayoutEffect(() => {
    ref.current.scrollLeft = history.state?.rails?.[name] || 0;
  }, [name]);
  useLayoutEffect(() => {
    const el = ref.current;
    function measure() {
      set([
        el.scrollLeft > 4,
        el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      ]);
    }
    const obs = new ResizeObserver(measure);
    obs.observe(el);
    for (const child of el.children) obs.observe(child);
    el.addEventListener("scroll", measure);
    const current = el.querySelector("[aria-pressed=true]");
    if (
      current &&
      (current.offsetLeft < el.scrollLeft ||
        current.offsetLeft + current.offsetWidth >
          el.scrollLeft + el.clientWidth)
    )
      el.scrollLeft = current.offsetLeft - 12;
    measure();
    return () => {
      obs.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [children]);
  const move = (d) =>
    ref.current.scrollBy({
      left: d * ref.current.clientWidth * 0.78,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  return (
    <div className={"rail " + kind} role="group" aria-label={name}>
      {edges[0] && (
        <button
          className="step"
          aria-label={name + " назад"}
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
      )}
      <div
        className="strip"
        ref={ref}
        onKeyDown={(e) => {
          const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (d) {
            e.preventDefault();
            const items = [...ref.current.children];
            items[items.indexOf(e.target) + d]?.focus();
          }
        }}
      >
        {children}
      </div>
      {edges[1] && (
        <button
          className="step"
          aria-label={name + " дальше"}
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      )}
    </div>
  );
}
