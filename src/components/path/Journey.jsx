import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Check, Images, Star } from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { useLocal } from "../../hooks/useLocal.js";
import { islands, road } from "../../data/path.js";
import { Figure } from "../buddy/Figure.jsx";
import { calm } from "../../utils/motion.js";
import { tr } from "../../utils/lang.js";
import { Land, spots } from "./Land.jsx";

// Карта пути. Атлик стоит у первого непройденного шага и доходит до нового пешком.
export function Journey() {
  const { done, works, season } = useApp();
  const passed = (s) =>
    s.project ? works.made.includes(s.project) : done.includes(s.id);
  const first = road.findIndex((s) => !passed(s)),
    now = first < 0 ? road.length - 1 : first,
    ready = road.filter(passed).length;
  const [at, open] = useState(now);
  const [was, remember] = useLocal("atlas-path-at", 0);
  const sea = useRef(),
    hero = useRef(),
    nodes = useRef([]);
  const [walking, walk] = useState(false);
  const step = road[at];
  // Место кружка внутри карты. Считаем по экрану: на телефоне острова стоят друг под другом.
  const place = (i) => {
    const box = sea.current.getBoundingClientRect(),
      n = nodes.current[i].getBoundingClientRect();
    return [n.left - box.left + n.width / 2, n.top - box.top + n.height / 2];
  };
  useLayoutEffect(() => {
    const stand = () => {
      const [x, y] = place(now);
      hero.current.style.transform = `translate(${x}px, ${y}px)`;
    };
    stand();
    const watch = new ResizeObserver(stand);
    watch.observe(sea.current);
    return () => watch.disconnect();
  }, [now]);
  useEffect(() => {
    if (was === now) return;
    remember(now);
    if (calm() || was > now) return;
    const stops = [];
    for (let i = Math.max(0, was); i <= now; i++) stops.push(place(i));
    walk(true);
    const trip = hero.current.animate(
      stops.map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })),
      {
        duration: Math.min(4200, 900 * (stops.length - 1)),
        delay: 350,
        fill: "backwards",
      },
    );
    trip.onfinish = trip.oncancel = () => walk(false);
    return () => trip.cancel();
  }, [now]);
  // Пока карта на экране, второй Атлик в углу не нужен.
  useEffect(() => {
    const root = document.documentElement;
    const eye = new IntersectionObserver(
      ([e]) => root.classList.toggle("on-map", e.isIntersecting),
      { threshold: 0.35 },
    );
    eye.observe(sea.current);
    return () => {
      eye.disconnect();
      root.classList.remove("on-map");
    };
  }, []);
  let n = -1;
  return (
    <section className="journey" aria-label={tr("Карта пути")}>
      <div className="sea" ref={sea}>
        {islands.map((x) => {
          const marks = x.steps.map(passed);
          return (
            <div className="isle" key={x.id}>
              <Land id={x.id} done={marks} />
              <h3>
                {marks.every(Boolean) && <Star fill="currentColor" />}
                {tr(x.title)}
                <small>
                  {marks.filter(Boolean).length} / {marks.length}
                </small>
              </h3>
              {x.steps.map((s, k) => {
                const i = ++n,
                  ok = marks[k];
                return (
                  <button
                    type="button"
                    key={s.id}
                    ref={(el) => {
                      nodes.current[i] = el;
                    }}
                    className={
                      "stop" +
                      (ok ? " done" : "") +
                      (i === now ? " now" : "") +
                      (s.project ? " big" : "")
                    }
                    style={{
                      left: spots[k][0] + "%",
                      top: spots[k][1] * (340 / 372) + "%",
                    }}
                    aria-pressed={i === at}
                    aria-label={
                      tr(x.title) +
                      ", " +
                      (k + 1) +
                      ": " +
                      s.title +
                      (ok ? ". " + tr("Пройдено") : "")
                    }
                    title={s.title}
                    onClick={() => open(i)}
                  >
                    {ok ? <Check /> : s.project ? <Star /> : k + 1}
                  </button>
                );
              })}
            </div>
          );
        })}
        <div
          className={"walker" + (walking ? " walking" : "")}
          ref={hero}
          aria-hidden="true"
        >
          <Figure
            look={season.holiday || season.season}
            mood={ready === road.length ? "joy" : ""}
          />
        </div>
      </div>
      <div className="stop-info panel" key={step.id}>
        <div>
          <small>
            {tr(islands[step.island].title)} ·{" "}
            {step.project ? tr("Проект") : tr("Шаг") + " " + (step.at + 1)}
          </small>
          <h3>{step.title}</h3>
          <p>{step.brief}</p>
        </div>
        <a className="btn primary" href={step.url}>
          {passed(step)
            ? tr("Открыть ещё раз")
            : step.project
              ? tr("Собрать")
              : tr("Начать")}
          <ArrowRight />
        </a>
      </div>
      <div className="journey-foot">
        <progress max={road.length} value={ready} aria-label={tr("Пройдено")} />
        <span>
          {ready} / {road.length}
        </span>
        <a className="chip" href="#/works">
          <Images />
          {tr("Мои работы")} · {works.made.length}
        </a>
      </div>
    </section>
  );
}
