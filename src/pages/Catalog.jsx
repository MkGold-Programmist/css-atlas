import { CalendarHeart, Palette } from "lucide-react";
import { bonus } from "../hooks/useJourney";
import { taskURL } from "../utils/routes";
import { useEffect, useState, useRef } from "react";
import { popularProperties } from "../data/popular.js";
import {
  Flame,
  Layers,
  Search,
  LayoutGrid,
  List,
  Braces,
  MousePointer2,
  AtSign,
  FunctionSquare,
  Ruler,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { useLocal } from "../hooks/useLocal.js";
import { Badge, Select, Save } from "../components/common/Controls.jsx";
import { Art } from "../components/catalog/Art.jsx";
import { levels, types, db, byName } from "../data/catalog.js";
import { optionsFor } from "../utils/lessonOptions.js";
import { lessonLink } from "../utils/lesson.js";
import { articleURL } from "../utils/routes.js";
const icons = {
  all: Layers,
  properties: Braces,
  selectors: MousePointer2,
  functions: FunctionSquare,
  atRules: AtSign,
  units: Ruler,
};
export function Catalog({ favorites, query }) {
  const { saved, journey } = useApp(),
    input = useRef(null);
  const [view, setView] = useLocal(
    "atlas-layout",
    localStorage.atlasView || "grid",
  );
  const [filters, set] = useState(() =>
    Object.fromEntries(new URLSearchParams(query)),
  );
  const {
    q = "",
    type = favorites ? "all" : "properties",
    category = "",
    level = "",
    limit = 24,
    frequent = "",
  } = filters;
  function change(diff) {
    const updated = { ...filters, limit: 24, ...diff };
    set(updated);
    history.replaceState(
      null,
      "",
      "#/" + (favorites ? "saved" : "") + "?" + new URLSearchParams(updated),
    );
  }
  useEffect(() => {
    const key = (e) => {
      if (
        ((e.ctrlKey || e.metaKey) && e.code === "KeyK") ||
        (e.key === "/" && e.target !== input.current)
      ) {
        e.preventDefault();
        input.current.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const search = q.trim().toLowerCase();
  const matches = new Map();
  if (search) {
    for (const a of db) {
      if (a.type !== "properties") continue;
      const value = optionsFor(a).all.find(
        (v) =>
          v.toLowerCase() === search ||
          a.n + ":" + v.toLowerCase() ===
            search.replace(/:\s*/, ":").replace(/;$/, ""),
      );
      if (value) matches.set(a, value);
    }
  }
  const destination = (a) =>
    matches.has(a) ? lessonLink(a, matches.get(a)) : articleURL(a);
  let rows = db.filter(
    (a) =>
      (!favorites || saved.includes(a.id)) &&
      (type === "all" || type === a.type) &&
      (!frequent || type !== "properties" || popularProperties.has(a.n)) &&
      (!category || category === a.cat) &&
      (!level || levels[a.level] === level) &&
      (!search ||
        matches.has(a) ||
        [a.n, a.desc, a.cat, a.g].join(" ").toLowerCase().includes(search)),
  );
  const score = (a) =>
    3 * Number(a.n.toLowerCase() === search) +
    2 * Number(matches.has(a)) +
    Number(a.n.toLowerCase().startsWith(search));
  if (search) rows.sort((a, b) => score(b) - score(a));
  const tabs = q || favorites ? { all: "Все", ...types } : types;
  const find = (q) =>
    change({
      q,
      frequent: "",
      type: q || favorites ? "all" : "properties",
      category: "",
      level: "",
    });
  return (
    <>
      <section className={"hero " + (favorites ? "compact" : "dusk")}>
        <div>
          <h1>
            {favorites ? (
              "Избранное"
            ) : (
              <>
                Справочник <em>CSS</em>
              </>
            )}
          </h1>
          <p>
            {favorites
              ? "Свойства и примеры, которые вы сохранили."
              : "Изучайте свойства и значения на живых примерах."}
          </p>
          <label className="search">
            <Search />
            <input
              ref={input}
              aria-label="Поиск"
              placeholder="Найти свойство, значение или селектор"
              value={q}
              onChange={(e) => find(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") find("");
                if (e.key === "Enter" && rows.length)
                  location.hash = destination(rows[0]);
              }}
            />
            {q ? (
              <button aria-label="Очистить" onClick={() => find("")}>
                <X />
              </button>
            ) : (
              <kbd>Ctrl K</kbd>
            )}
          </label>
          {!favorites && (
            <div className="quick-links">
              <span>Популярное</span>
              {["display", "flex", "grid", "color"].map((n) => (
                <a key={n} href={articleURL(byName(n))}>
                  {n}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
      <div className="tabs">
        {Object.entries(tabs).map(([k, label]) => {
          const Icon = icons[k];
          return (
            <button
              className={k === type ? "active" : ""}
              onClick={() =>
                change({ type: k, frequent: "", category: "", level: "" })
              }
              key={k}
            >
              <Icon />
              {label}
            </button>
          );
        })}
        {!favorites && !q && (
          <div className="catalog-tools">
            <a href="#/play?mode=gradient">
              <Palette />
              Градиенты и тени
            </a>
            <a
              href={
                journey.claimed
                  ? "#/awards"
                  : taskURL(journey.daily) + "?daily=1"
              }
            >
              <CalendarHeart />
              {journey.claimed ? "Бонус получен" : "Задание дня"}{" "}
              <small>+{bonus} XP</small>
            </a>
          </div>
        )}
      </div>
      <div className="toolbar">
        <h2>
          {category ||
            (type === "properties" && !q
              ? frequent
                ? "Часто нужны"
                : "Все свойства"
              : type === "all"
                ? "Результаты"
                : types[type])}{" "}
          <span>{rows.length}</span>
        </h2>
        <div className="filters">
          {type === "properties" && (
            <button
              className="popular-filter"
              aria-pressed={!!frequent}
              onClick={() => change({ frequent: frequent ? "" : "1" })}
            >
              <Flame />
              Часто нужны
            </button>
          )}
          {type === "properties" && (
            <Select
              name="Все категории"
              value={category}
              onChange={(category) => change({ category })}
              items={[
                ...new Set(
                  db.filter((a) => a.type === "properties").map((a) => a.cat),
                ),
              ].sort()}
            />
          )}
          <Select
            name="Все уровни"
            value={level}
            onChange={(level) => change({ level })}
            items={levels}
          />
        </div>
        <div className="views">
          {[LayoutGrid, List].map((Icon, i) => (
            <button
              key={i}
              aria-label={i ? "Список" : "Сетка"}
              className={view === (i ? "list" : "grid") ? "active" : ""}
              onClick={() => setView(i ? "list" : "grid")}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      <div className={view}>
        {rows.slice(0, +limit || 24).map((a) => (
          <article key={a.id}>
            <a href={destination(a)}>
              <Art a={a} />
              <div className="info">
                <div className="row">
                  <h3>
                    {a.n}
                    {matches.has(a) && <em>: {matches.get(a)}</em>}
                  </h3>
                  <Badge level={a.level} />
                </div>
                <p>{a.desc}</p>
              </div>
            </a>
            <Save a={a} />
          </article>
        ))}
      </div>
      <div className="more">
        {!rows.length ? (
          favorites && !saved.length ? (
            <a className="btn" href="#/">
              Добавьте закладки в каталоге
            </a>
          ) : (
            <>
              <p>Ничего не найдено</p>
              <button className="btn" onClick={() => find("")}>
                Сбросить фильтры
              </button>
            </>
          )
        ) : (
          rows.length > limit && (
            <button
              className="btn"
              onClick={() => change({ limit: +limit + 24 })}
            >
              Показать ещё
            </button>
          )
        )}
      </div>
    </>
  );
}
