import { useState } from "react";
import {
  Columns3,
  MapPin,
  Play,
  CircleCheck,
  CircleX,
  Search,
} from "lucide-react";
import { Preview } from "../editor/Preview";
import { Copy } from "../editor/Copy";
import { describe } from "../../data/lessonHelp";
import { valueGroups, valueKind } from "../../utils/valueInfo";
import { buildLesson, codeFor } from "../../utils/lesson";
import { cssKey } from "../../utils/lessonOptions";
import { ValueArt, canDraw } from "../catalog/ValueArt";
import { Compare } from "./Compare";
import { usedIn } from "../../data/usage";
import "../../styles/values.css";

// Своя проверка: что браузер думает о любом значении, которое написал ученик.
function Tester({ a, sample }) {
  const [draft, type] = useState("");
  const [computed, report] = useState("");
  const key = cssKey(a);
  const value = draft.trim().replace(/;+$/, "").trim();
  const known = CSS.supports(key, "initial");
  const ok = Boolean(value) && known && CSS.supports(key, value);
  const lesson = ok ? buildLesson(a, value) : null;

  function why() {
    if (!known) return "Ваш браузер не знает свойство " + a.n + ".";
    if (value.includes(";"))
      return "Пишите только значение, без второго объявления после «;».";
    if (value.includes(":"))
      return "Название свойства писать не нужно, только значение.";
    if (/^-?[\d.]+$/.test(value) && CSS.supports(key, value + "px"))
      return "Числу нужна единица измерения, например " + value + "px.";
    if (value.split("(").length !== value.split(")").length)
      return "Не совпадает число открытых и закрытых скобок.";
    return (
      "Такое значение свойство " +
      a.n +
      " не принимает. Браузер пропустил бы эту строку."
    );
  }
  function inspect(doc) {
    const [target, pseudo] = lesson.primary.sel.split("::");
    const box = doc.querySelector(target);
    report(
      box
        ? doc.defaultView
            .getComputedStyle(box, pseudo ? "::" + pseudo : null)
            .getPropertyValue(key)
        : "",
    );
  }
  return (
    <div className="value-tester">
      <label>
        <b>Проверьте своё значение</b>
        <span className="tester-line">
          <code>{a.n}:</code>
          <input
            value={draft}
            onChange={(e) => {
              type(e.target.value);
              report("");
            }}
            placeholder={sample}
            spellCheck={false}
            autoCapitalize="off"
          />
          <code>;</code>
        </span>
      </label>
      {value && (
        <p className={"tester-result " + (ok ? "good" : "bad")} role="status">
          {ok ? <CircleCheck /> : <CircleX />}
          <span>
            {ok ? "Браузер принимает это значение. " : why()}
            {ok && valueKind(value)[1]}
          </span>
        </p>
      )}
      {ok && lesson.supported && (
        <>
          <div className="tester-stage">
            <Preview
              title="Проверка своего значения"
              html={lesson.html}
              baseStyle={lesson.base}
              style={codeFor(lesson, lesson.active)}
              inspectLesson={inspect}
            />
          </div>
          {computed && computed.length < 160 && (
            <small>
              Браузер вычислил:{" "}
              <code>
                {a.n}: {computed}
              </code>
            </small>
          )}
        </>
      )}
    </div>
  );
}

export function ValueBook({ a, current, pick }) {
  const groups = valueGroups(a);
  const [only, show] = useState("");
  const [query, search] = useState("");
  const [side, compare] = useState([]);
  const swap = (v) =>
    compare((old) =>
      old.includes(v) ? old.filter((x) => x !== v) : [...old, v].slice(-3),
    );
  const q = query.trim().toLowerCase();
  const visible = groups
    .filter((g) => !only || g.id === only)
    .map((g) => ({
      ...g,
      items: g.values
        .map((v) => ({ v, text: describe(a, v), kind: valueKind(v) }))
        .filter(
          (x) =>
            !q ||
            (x.v + " " + x.text + " " + x.kind[0]).toLowerCase().includes(q),
        ),
    }))
    .filter((g) => g.items.length);
  const total = groups.reduce((n, g) => n + g.values.length, 0);

  return (
    <section className="value-book" aria-labelledby="value-book-title">
      <div className="book-head">
        <h2 id="value-book-title">
          Что делает каждое значение <span>{total}</span>
        </h2>
        <label className="control">
          <Search />
          <input
            type="search"
            aria-label="Поиск по объяснениям"
            placeholder="Поиск по объяснениям"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <Tester a={a} sample={groups[0]?.values[0] || "initial"} />
      <div className="book-tabs" role="group" aria-label="Группы значений">
        {[{ id: "", title: "Все", values: { length: total } }, ...groups].map(
          (g) => (
            <button
              type="button"
              key={g.id}
              aria-pressed={only === g.id}
              onClick={() => show(g.id)}
            >
              {g.title} <small>{g.values.length}</small>
            </button>
          ),
        )}
      </div>
      {side.length > 0 && (
        <Compare a={a} values={side} drop={swap} clear={() => compare([])} />
      )}
      {visible.map((g) => (
        <div className={"book-group " + g.id} key={g.id}>
          <h3>{g.title}</h3>
          <p>{g.note}</p>
          <div className="book-grid">
            {g.items.map(({ v, text, kind }) => (
              <article key={v} className={v === current ? "current" : ""}>
                {canDraw(a, v) && <ValueArt a={a} v={v} />}
                <header>
                  <code>{v}</code>
                  <span title={kind[1]}>{kind[0]}</span>
                </header>
                <p>{text}</p>
                {usedIn(a, v) && (
                  <p className="used-in">
                    <MapPin />
                    {usedIn(a, v)}
                  </p>
                )}
                <footer>
                  <button
                    type="button"
                    className="chip"
                    aria-label={"Показать в примере: " + v}
                    onClick={() => pick(v)}
                  >
                    <Play />
                    Показать
                  </button>
                  <button
                    type="button"
                    className="icon"
                    title="Сравнить"
                    aria-label={"Сравнить: " + v}
                    aria-pressed={side.includes(v)}
                    onClick={() => swap(v)}
                  >
                    <Columns3 />
                  </button>
                  <Copy text={a.n + ": " + v + ";"} />
                </footer>
              </article>
            ))}
          </div>
        </div>
      ))}
      {!visible.length && (
        <p className="notice">По запросу ничего не нашлось.</p>
      )}
    </section>
  );
}
