import { tagDesc, tr } from "../utils/lang.js";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import {
  Search,
  X,
  Check,
  ArrowRight,
  GraduationCap,
  CodeXml,
} from "lucide-react";
import { useApp } from "../context/AppContext.js";
import {
  tags,
  currentTags,
  tagGroups,
  tagURL,
  globalAttributes,
  entities,
} from "../data/htmlTags.js";
import { Mini } from "../components/editor/Mini.jsx";
import { Progress } from "../components/common/Controls.jsx";
import { matchTags } from "../utils/matchTags.js";
import { splitAttribute, written } from "../utils/tagTools.js";

// Десять тегов, с которых складывается почти любая страница.
const firstSteps = "h1 p a img ul li div button input form"
  .split(" ")
  .map((n) => tags.find((t) => t.n === n));
const numbers = new Map(tags.map((t, i) => [t.n, i + 1]));
export function Html({ query }) {
  const { words } = useApp();
  const params = new URLSearchParams(query);
  const [q, find] = useState(params.get("q") || ""),
    [group, choose] = useState(params.get("group") || ""),
    [active, show] = useState("details"),
    [copied, copy] = useState(""),
    [guide, setGuide] = useState(null);
  useEffect(() => {
    let live = true;
    import("../data/tagGuide.js").then((m) => live && setGuide(m.tagGuide));
    return () => {
      live = false;
    };
  }, []);
  const input = useRef();
  useEffect(() => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (group) next.set("group", group);
    history.replaceState(
      history.state,
      "",
      "#/html" + (next.size ? "?" + next : ""),
    );
  }, [q, group]);
  const found = matchTags(q),
    hits = new Set(found);
  const fits = (t) =>
    (!q.trim() || hits.has(t)) && (!group || t.group === group);
  const shown = tags.filter(fits);
  const known = currentTags.filter((t) => words.learned(t.id)).length;
  const best = q.trim() && found.find(fits);
  const tag = useDeferredValue(best || tags.find((t) => t.n === active));
  return (
    <div className="page html-page">
      <div className="html-head">
        <div>
          <h1>
            {tr("Все теги")} <em>HTML</em>
          </h1>
          <p className="lead">
            {currentTags.length} современных тегов и{" "}
            {tags.length - currentTags.length} устаревших. Выученные
            закрашиваются.
          </p>
        </div>
        <div className="html-progress">
          <span>
            <strong>{known}</strong> {tr("из")} {currentTags.length}{" "}
            {tr("выучено")}
          </span>
          <Progress value={known} max={currentTags.length} />
          <a className="btn primary" href="#/trainer?deck=html">
            <GraduationCap />
            {tr("Учить теги")}
          </a>
        </div>
      </div>
      <section className="first-tags" aria-label="Первые десять тегов">
        <h2>{tr("Начните с этих десяти")}</h2>
        <ol>
          {firstSteps.map((t, i) => (
            <li key={t.n} style={{ "--i": i }} data-group={t.group}>
              <a
                href={tagURL(t)}
                className={words.learned(t.id) ? "known" : ""}
                title={tagDesc(t)}
              >
                <code>&lt;{t.n}&gt;</code>
                <small>{tagDesc(t)}</small>
              </a>
            </li>
          ))}
        </ol>
      </section>
      <div className="html-filter">
        <label className="search">
          <Search />
          <input
            ref={input}
            aria-label="Найти тег"
            placeholder="Имя тега или задача: список, кнопка"
            value={q}
            onChange={(e) => find(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && best) location.hash = tagURL(best);
              if (e.key === "Escape") find("");
            }}
          />
          {q && (
            <button
              type="button"
              aria-label={tr("Очистить")}
              onClick={() => find("")}
            >
              <X />
            </button>
          )}
        </label>
        <div className="group-keys">
          {Object.entries(tagGroups).map(([k, [label, note]]) => (
            <button
              type="button"
              key={k}
              data-group={k}
              title={note}
              aria-pressed={group === k}
              onClick={() => choose(group === k ? "" : k)}
            >
              <i />
              {tr(label)}
            </button>
          ))}
        </div>
      </div>
      <div className="periodic">
        <div className="cells">
          {tags.map((t, i) => {
            const learned = words.learned(t.id);
            return (
              <a
                key={t.n}
                style={{ "--i": i }}
                href={tagURL(t)}
                data-card={t.id}
                data-group={t.group}
                className={
                  "cell" +
                  (fits(t) ? "" : " dim-cell") +
                  (learned ? " known" : "") +
                  (tag === t ? " current" : "")
                }
                aria-label={t.n + ". " + t.desc + (learned ? ". Выучен" : "")}
                onPointerEnter={(e) => e.pointerType === "mouse" && show(t.n)}
                onFocus={() => show(t.n)}
              >
                <small>{learned ? <Check /> : numbers.get(t.n)}</small>
                <b
                  className={
                    t.n.length > 9 ? "longest" : t.n.length > 7 ? "long" : ""
                  }
                >
                  {t.n}
                </b>
              </a>
            );
          })}
          {!shown.length && (
            <p className="no-cells">
              Такого тега не нашлось. Попробуйте описать задачу: «таблица»,
              «видео», «выбор даты».
            </p>
          )}
        </div>
        <aside className="cell-info panel" key={tag.n} data-group={tag.group}>
          <span className="group-name">{tr(tagGroups[tag.group][0])}</span>
          <h2>&lt;{tag.n}&gt;</h2>
          <p>{tagDesc(tag)}</p>
          {guide && <p className="cell-like">{guide[tag.n].like}</p>}
          <Mini
            key={tag.n}
            html={tag.demo || tag.html}
            style={tag.style}
            title={"Пример " + tag.n}
          />
          <pre>
            {tag.html.length > 210
              ? tag.html.slice(0, 200).trimEnd() + "\n…"
              : tag.html}
          </pre>
          <a className="btn" href={tagURL(tag)}>
            {tr("Открыть")}
            <ArrowRight />
          </a>
        </aside>
      </div>
      <h2>{tr("Подходят любому тегу")}</h2>
      <p>
        Эти атрибуты можно написать где угодно.{" "}
        <a className="crumb" href="#/attributes">
          Все атрибуты с проверкой
        </a>
      </p>
      <dl className="attribute-list">
        {globalAttributes.map((raw) => {
          const a = splitAttribute(raw);
          return (
            <div key={a.name}>
              <dt>
                <code>{written(a)}</code>
              </dt>
              <dd>{a.help}</dd>
            </div>
          );
        })}
      </dl>
      <h2>Символы, которые трудно набрать</h2>
      <p role="status">
        {copied
          ? "Скопировано: " + copied
          : "Нажмите, чтобы скопировать код символа."}
      </p>
      <div className="entities">
        {entities.map(([code, sign, name]) => (
          <button
            type="button"
            key={code}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                copy(code);
              } catch {
                copy("не получилось, выделите код вручную");
              }
            }}
          >
            <b>{sign}</b>
            <code>{code}</code>
            <small>{name}</small>
          </button>
        ))}
      </div>
      <div className="row html-next">
        <a className="btn" href="#/practice?subject=html">
          <CodeXml />
          Решать задания по HTML
        </a>
        <a className="btn" href="#/birth">
          Как из тегов получается сайт
          <ArrowRight />
        </a>
      </div>
    </div>
  );
}
