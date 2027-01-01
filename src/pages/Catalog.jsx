import { groupedURL, contextFor, displayURL } from "../utils/workshop";
import { Rail } from "../components/catalog/Rail";
import { basics, group, belongs, synonyms } from "../data/browse";
import { Dices, Sprout, Bookmark, History, Sparkles } from "lucide-react";
import { CalendarHeart, Palette } from "lucide-react";

import { taskURL } from "../utils/routes";
import { lazy, Suspense, useEffect, useState, useRef } from "react";
import { popularProperties } from "../data/popular.js";
import {
  Check,
  Eye,
  Flame,
  Layers,
  FolderTree,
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
import { articleURL, lessonLink } from "../utils/routes.js";
const Peek = lazy(() => import("../components/catalog/Peek.jsx"));
const icons = {
  all: Layers,
  properties: Braces,
  selectors: MousePointer2,
  functions: FunctionSquare,
  atRules: AtSign,
  units: Ruler,
};
import { currentTags, tagByName, tagURL } from "../data/htmlTags.js";
import { matchTags } from "../utils/matchTags.js";
import { Library } from "../components/lessons/Library";
import { sections, bySection } from "../data/sections.js";
import { Air } from "../components/catalog/Air.jsx";
import { Sections } from "../components/catalog/Sections.jsx";
export function Catalog({ favorites, query }) {
  const { recent, setRecent, saved, journey, words } = useApp(),
    input = useRef(null);
  const [view, setView] = useLocal(
    "atlas-layout",
    localStorage.atlasView || "grid",
  );
  const [filters, set] = useState(() =>
    Object.fromEntries(new URLSearchParams(query)),
  );
  const categoryFilter =
    filters.category || filters.frequent || filters.shelf === "basic";
  const {
    q = "",
    shelf = "",
    type = (q && !categoryFilter) || favorites ? "all" : "properties",
    category = "",
    level = "",
    limit = 24,
    frequent = "",
  } = filters;
  function change(diff) {
    const updated = { ...filters, focus: "", limit: 24, ...diff };
    for (const k in updated)
      if (!updated[k] || updated[k] === 24) delete updated[k];
    set(updated);
    history.replaceState(
      null,
      "",
      "#/" + (favorites ? "saved" : "") + "?" + new URLSearchParams(updated),
    );
  }
  useEffect(() => {
    if (filters.focus) input.current.focus();
    const key = (e) => {
      if (
        e.target.closest("input,textarea,select,[contenteditable]") &&
        e.target !== input.current
      )
        return;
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
  const savedTags = saved
    .filter((id) => id.startsWith("tag~"))
    .map((id) => tagByName(id.slice(4)))
    .filter(Boolean);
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
  function destination(a) {
    const val = matches.get(a);
    if (a.n === "display" && val) return displayURL(val);
    if (!favorites && shelf !== "recent") {
      const url = groupedURL(a, category, val);
      if (url) return url;
    }
    return val ? lessonLink(a, val) : articleURL(a);
  }
  function labelFor(a) {
    const info = contextFor(a, category);
    return info && !favorites && shelf !== "recent"
      ? info.parent + (info.parent === "display" ? ": " + info.preview : "")
      : "";
  }
  let rows = db.filter(
    (a) =>
      (!favorites || saved.includes(a.id)) &&
      (type === "all" || type === a.type) &&
      (!frequent || type !== "properties" || popularProperties.has(a.n)) &&
      belongs(a, category) &&
      (shelf !== "basic" || basics.includes(a.n)) &&
      (shelf !== "recent" || recent.includes(a.id)) &&
      (!level || levels[a.level] === level) &&
      (!search ||
        matches.has(a) ||
        synonyms[search]?.split(" ").includes(a.n) ||
        [a.n, a.desc, a.cat, a.g].join(" ").toLowerCase().includes(search)),
  );
  const grouped = new Map();
  if (
    (frequent || shelf === "basic") &&
    !search &&
    !favorites &&
    !category &&
    !level
  ) {
    const names = new Set(rows.map((a) => a.n));
    rows = rows.filter((a) => {
      const item = contextFor(a, category);
      if (!item || !names.has(item.parent)) return true;
      if (!grouped.has(item.parent)) grouped.set(item.parent, []);
      grouped.get(item.parent).push(a);
      return false;
    });
    rows.sort((a, b) => Number(b.n === "display") - Number(a.n === "display"));
  }
  const score = (a) =>
    7 * Number(synonyms[search]?.split(" ")[0] === a.n) +
    5 * Number(a.n.toLowerCase() === search) +
    2 * Number(matches.has(a)) +
    Number(a.n.toLowerCase().startsWith(search));
  if (search) rows.sort((a, b) => score(b) - score(a));
  else if (shelf === "recent")
    rows.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  else if (shelf === "basic")
    rows.sort((a, b) => basics.indexOf(a.n) - basics.indexOf(b.n));
  const correction =
    search.length > 2 && !rows.length
      ? db.find(({ n }) => {
          if (Math.abs(n.length - search.length) > 1) return false;
          let i = 0;
          while (i < search.length && search[i] === n[i]) i++;
          return (
            n.slice(i + Number(n.length >= search.length)) ===
            search.slice(i + Number(n.length <= search.length))
          );
        })
      : null;
  const tabs = { all: "Все", ...types };
  const [open, show] = useState(false),
    [cursor, highlight] = useState(0),
    [peek, look] = useState(null),
    [wanted, want] = useState(null);
  // Поиск по задачам подгружается, когда человек начал искать по-русски.
  useEffect(() => {
    if (wanted || !/[а-яё]/i.test(search)) return;
    import("../utils/find.js").then((m) => want(() => m.goalsFor));
  }, [search]);
  // Не знаете, с чего начать: откроется одно из нужных свойств или тегов.
  function surprise() {
    const pool = [
      ...[...popularProperties].map(byName).filter(Boolean).map(articleURL),
      ...currentTags.filter((t) => t.level < 2).map(tagURL),
    ];
    location.hash = pool[Math.floor(Math.random() * pool.length)];
  }
  const find = (q) => {
    change({ q });
    show(true);
    highlight(0);
  };
  const clear = {
    type: "all",
    category: "",
    shelf: "",
    frequent: "",
    level: "",
  };
  const groups =
    type === "all"
      ? []
      : [...new Set(db.filter((a) => a.type === type).map(group))];
  if (type === "properties") {
    // Flexbox и Grid удобнее искать по отдельности, общий пункт только повторял бы их.
    const rest = groups.filter((g) => g !== "Flexbox и Grid").sort(bySection);
    groups.splice(0, groups.length, ...rest);
    groups.splice(groups.indexOf("Позиция"), 0, "Flexbox", "Grid");
  }
  const suggestions = rows.slice(0, 5).map((a) => ({
    label: a.n + (matches.has(a) ? ": " + matches.get(a) : ""),
    tag: labelFor(a) || types[a.type],
    url: destination(a),
  }));
  if (search && !favorites)
    for (const t of matchTags(search).slice(0, search[0] === "<" ? 5 : 2)) {
      const hit = { label: "<" + t.n + ">", tag: "HTML", url: tagURL(t) };
      if (
        t.n === search.replace(/[<>]/g, "") &&
        !suggestions.some((x) => x.label === search)
      )
        suggestions.unshift(hit);
      else suggestions.push(hit);
    }
  if (search === "grid")
    suggestions.push({
      label: "CSS Grid",
      tag: "Тема",
      url: "#/?type=properties&category=Grid",
    });
  if (/многоточие|троеточие|обрезать текст/.test(search))
    suggestions.push({
      label: "Обрезка двух строк",
      tag: "Пример",
      url: "#/combinations/lines",
    });
  if (wanted && !favorites)
    suggestions.unshift(
      ...wanted(search)
        .slice(0, 2)
        .map((g) => ({
          label: g.title,
          tag: "Готовый код",
          url: "#/goals?id=" + g.id,
        })),
    );
  const popup = open && search && suggestions.length > 0;
  const current = Math.min(cursor, suggestions.length - 1);
  return (
    <>
      {favorites && <Library />}
      <section className={"hero " + (favorites ? "compact" : "dusk")}>
        {!favorites && <Air />}
        <div>
          <h1>
            {favorites ? (
              "Избранное"
            ) : (
              <>
                Справочник <em>HTML и CSS</em>
              </>
            )}
          </h1>
          <p>
            {favorites
              ? "Свойства и примеры, которые вы сохранили."
              : "Каждый тег и каждое свойство можно сразу попробовать."}
          </p>
          <div className="lookup">
            <label className="search">
              <Search />
              <input
                ref={input}
                role="combobox"
                aria-expanded={!!popup}
                aria-controls="suggestions"
                aria-activedescendant={popup ? "hit" + current : undefined}
                onFocus={() => show(true)}
                onBlur={() => show(false)}
                aria-label="Поиск"
                placeholder="Тег, свойство, значение или селектор"
                value={q}
                onChange={(e) => find(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    if (popup) show(false);
                    else find("");
                  }
                  if (
                    ["ArrowDown", "ArrowUp"].includes(e.key) &&
                    suggestions.length
                  ) {
                    e.preventDefault();
                    show(true);
                    highlight(
                      (current +
                        (e.key === "ArrowDown" ? 1 : -1) +
                        suggestions.length) %
                        suggestions.length,
                    );
                  }
                  if (e.key === "Enter" && suggestions.length)
                    location.hash = suggestions[popup ? current : 0].url;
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
            {popup && (
              <div
                id="suggestions"
                role="listbox"
                onMouseDown={(e) => e.preventDefault()}
              >
                {suggestions.map(({ url, label, tag }, i) => (
                  <a
                    key={url}
                    role="option"
                    id={"hit" + i}
                    aria-selected={i === current}
                    href={url}
                  >
                    {label}
                    <small>{tag}</small>
                  </a>
                ))}
              </div>
            )}
          </div>
          {!favorites && (
            <div className="quick-links">
              <span>Популярное</span>
              {["display", "flex", "grid", "color"].map((n) => (
                <a
                  key={n}
                  href={
                    ["flex", "grid"].includes(n)
                      ? displayURL(n)
                      : articleURL(byName(n))
                  }
                >
                  {n}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
      {favorites && savedTags.length > 0 && (
        <>
          <h2 className="saved-title">Теги HTML</h2>
          <div className="row">
            {savedTags.map((t) => (
              <a className="chip" key={t.n} href={tagURL(t)} title={t.desc}>
                &lt;{t.n}&gt;
              </a>
            ))}
          </div>
        </>
      )}
      {!favorites && (
        <div className="doors">
          <a href="#/showcase" className="door-show">
            <strong>Витрина</strong>
            <span>Живые элементы и страницы с готовым кодом</span>
            <i aria-hidden="true">
              <b />
              <b />
              <b />
            </i>
          </a>
          <a href="#/goals" className="door-goal">
            <strong>Хочу сделать…</strong>
            <span>Кнопку, сетку, круглое фото</span>
          </a>
          <a href="#/html">
            <strong>HTML</strong>
            <span>
              {currentTags.filter((t) => words.learned(t.id)).length} из{" "}
              {currentTags.length} тегов выучено
            </span>
          </a>
          <a href="#/play">
            <strong>Песочница</strong>
            <span>Код с подсказками на русском</span>
          </a>
          <a href="#/trainer">
            <strong>Тренажёр</strong>
            <span>
              {words.due
                ? "Пора повторить: " + words.due
                : "Запомнить как словарь"}
            </span>
          </a>
          <a href="#/birth">
            <strong>Рождение страницы</strong>
            <span>От текста к сайту за 9 шагов</span>
          </a>
        </div>
      )}
      {!favorites && (
        <Rail name="Подборки" kind="shelves">
          <button
            aria-pressed={shelf === "basic"}
            onClick={() =>
              change({
                ...clear,
                type: "properties",
                shelf: shelf === "basic" ? "" : "basic",
              })
            }
          >
            <Sprout />
            Основы
          </button>
          <button
            aria-pressed={!!frequent}
            onClick={() =>
              change({
                ...clear,
                type: "properties",
                frequent: frequent ? "" : "1",
              })
            }
          >
            <Flame />
            Часто нужны
          </button>
          <a href="#/saved">
            <Bookmark />
            Избранное <small>{saved.length}</small>
          </a>
          <button
            aria-pressed={shelf === "recent"}
            onClick={() =>
              change({ ...clear, shelf: shelf === "recent" ? "" : "recent" })
            }
          >
            <History />
            Недавние
          </button>
          <a href="#/combinations">
            <Sparkles />
            Примеры
          </a>
          <button onClick={surprise}>
            <Dices />
            Случайное
          </button>
          <a href="#/play?mode=gradient">
            <Palette />
            Градиенты и тени
          </a>
          <a
            title={journey.daily.title + " · " + journey.daily.brief}
            href={taskURL(journey.daily) + "?daily=1"}
          >
            <CalendarHeart />
            {journey.claimed ? "Задание решено" : "Задание дня"}
          </a>
        </Rail>
      )}
      <Rail name="Разделы" kind="sections">
        {Object.entries(tabs).map(([k, label]) => {
          const Icon = icons[k];
          return (
            <button
              key={k}
              aria-pressed={type === k}
              onClick={() => change({ ...clear, type: k })}
            >
              <Icon />
              {label}
            </button>
          );
        })}
      </Rail>
      {groups.length > 0 && (
        <Rail name="Темы" kind="topics">
          {["", ...new Set(groups)].map((g) => (
            <button
              key={g}
              aria-pressed={g === category}
              onClick={() => change({ category: g })}
            >
              {g === "Типографика" ? "Текст" : g || "Все темы"}
            </button>
          ))}
        </Rail>
      )}
      {q && (type !== "all" || shelf || level) && (
        <button className="chip" onClick={() => change(clear)}>
          Искать во всех разделах
        </button>
      )}
      {shelf === "recent" && recent.length > 0 && (
        <button className="chip" onClick={() => setRecent([])}>
          Очистить историю
        </button>
      )}
      <div className="toolbar">
        <h2>
          {category ||
            (shelf === "recent"
              ? "Недавние"
              : shelf === "basic"
                ? "Основы"
                : "") ||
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
          <Select
            name="Все уровни"
            value={level}
            onChange={(level) => change({ level })}
            items={levels}
          />
        </div>
        <div className="views">
          {[
            ["grid", "Сетка", LayoutGrid],
            ["list", "Список", List],
            ["sections", "По разделам", FolderTree],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              title={label}
              aria-label={label}
              className={view === id ? "active" : ""}
              onClick={() => setView(id)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      {sections[category] && (
        <p className="section-note">{sections[category]}</p>
      )}
      {view === "sections" ? (
        <Sections rows={rows} url={destination} />
      ) : (
        <div className={view}>
          {rows.slice(0, +limit || 24).map((a) => (
            <article key={a.id}>
              <a data-card={a.id} href={destination(a)}>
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
                  {labelFor(a) && (
                    <small className="group-label">Внутри {labelFor(a)}</small>
                  )}
                  {grouped.has(a.n) && (
                    <small className="group-label">
                      {a.n === "display"
                        ? "Flexbox · Grid · Block · Inline"
                        : grouped
                            .get(a.n)
                            .slice(0, 2)
                            .map((x) => x.n)
                            .join(" · ")}
                      　+{grouped.get(a.n).length}
                    </small>
                  )}
                </div>
              </a>
              <Save a={a} />
              {words.learned(a.id) && (
                <span className="card-known" title="Выучено">
                  <Check aria-label="Выучено" />
                </span>
              )}
              {a.type === "properties" && (
                <button
                  type="button"
                  className="icon peek-open"
                  title="Быстрый просмотр"
                  aria-label={"Быстрый просмотр: " + a.n}
                  onPointerEnter={() =>
                    import("../components/catalog/Peek.jsx")
                  }
                  onClick={() => look(a)}
                >
                  <Eye />
                </button>
              )}
            </article>
          ))}
        </div>
      )}
      {peek && (
        <Suspense fallback={null}>
          <Peek
            key={peek.id}
            a={peek}
            rows={rows
              .slice(0, +limit || 24)
              .filter((a) => a.type === "properties")}
            show={look}
            close={() => look(null)}
          />
        </Suspense>
      )}
      <div className="more">
        {!rows.length ? (
          favorites && saved.length === savedTags.length && !q ? (
            <a className="btn" href="#/">
              Добавьте закладки в каталоге
            </a>
          ) : (
            <>
              <p>
                {shelf === "recent" && !recent.length
                  ? "Здесь появятся недавно открытые статьи."
                  : "Ничего не найдено"}
              </p>
              {correction && (
                <button
                  className="btn"
                  onClick={() => change({ ...clear, q: correction.n })}
                >
                  Возможно, {correction.n}?
                </button>
              )}
              <button
                className="btn"
                onClick={() => change({ ...clear, q: "" })}
              >
                Сбросить фильтры
              </button>
            </>
          )
        ) : (
          view !== "sections" &&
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
