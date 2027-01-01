import { useEffect, useRef, useState } from "react";
import { CodeXml, Search } from "lucide-react";
import { goalById, goalGroups, goals, goalURL } from "../data/goals.js";
import { goalsFor } from "../utils/find.js";
import { attributeURL } from "../utils/attributes.js";
import { byName, db } from "../data/catalog.js";
import { tagByName, tagURL } from "../data/htmlTags.js";
import { articleURL } from "../utils/routes.js";
import { fullPage } from "../utils/page.js";
import { Mini, tagBase } from "../components/editor/Mini.jsx";
import { Code } from "../components/editor/Editor.jsx";
import { Preview } from "../components/editor/Preview.jsx";
import { CopyText } from "../components/editor/CopyText.jsx";

// Имя в объяснении ведёт на свою страницу: свойство, <тег>, @атрибут или правило.
function linkOf(name) {
  if (name[0] === "<") return tagURL(tagByName(name.slice(1, -1)));
  const entry = byName(name) || db.find((a) => a.n === name);
  if (entry) return articleURL(entry);
  return name[0] === "@" ? attributeURL(name.slice(1)) : "";
}
const label = (name) =>
  name[0] === "@" && !db.some((a) => a.n === name)
    ? "атрибут " + name.slice(1)
    : name;
function Answer({ g }) {
  const [css, style] = useState(g.css),
    [html, write] = useState(g.html),
    [tab, pick] = useState(g.css ? 0 : 1);
  function sandbox() {
    localStorage.setItem(
      "atlas-file-goal-" + g.id,
      JSON.stringify([
        css,
        html,
        tagBase
          .replace(/([{;])/g, "$1\n  ")
          .replace(/\}/g, "\n}\n")
          .trim(),
      ]),
    );
    location.hash = "#/play?draft=goal-" + g.id;
  }
  return (
    <section className="answer" aria-labelledby="answer-title">
      <h2 id="answer-title">{g.title}</h2>
      <div className="tag-lab">
        <section className="panel">
          <div className="paneltop">
            {["CSS", "HTML"].map((name, i) => (
              <button
                type="button"
                key={name}
                className={i === tab ? "selected" : ""}
                aria-pressed={i === tab}
                onClick={() => pick(i)}
              >
                {name}
              </button>
            ))}
            <span className="grow" />
            <CopyText className="chip" text={tab ? html : css}>
              Копировать
            </CopyText>
          </div>
          <Code
            key={tab}
            isHTML={!!tab}
            text={tab ? html : css}
            other={tab ? css : html}
            change={tab ? write : style}
            height="330px"
          />
        </section>
        <section className="panel">
          <div className="paneltop">Результат</div>
          <Preview
            title={g.title}
            html={html}
            baseStyle={tagBase}
            style={css}
          />
        </section>
      </div>
      <h3>Что здесь главное</h3>
      <ul className="why">
        {g.why.map(([name, text]) => {
          const url = linkOf(name);
          return (
            <li key={name}>
              {url ? (
                <a href={url}>
                  <code>{label(name)}</code>
                </a>
              ) : (
                <code>{label(name)}</code>
              )}
              <span>{text}</span>
            </li>
          );
        })}
      </ul>
      <div className="lab-actions">
        <CopyText
          className="btn primary"
          text={() => fullPage(tagBase + "\n" + css, html)}
        >
          Скопировать всю страницу
        </CopyText>
        <button type="button" className="btn" onClick={sandbox}>
          <CodeXml />
          Продолжить в песочнице
        </button>
      </div>
    </section>
  );
}
export function Goals({ query }) {
  const active = goalById(new URLSearchParams(query).get("id"));
  const [q, ask] = useState(""),
    [group, only] = useState("");
  const input = useRef();
  useEffect(() => {
    if (!active && matchMedia("(hover: hover)").matches)
      input.current.focus({ preventScroll: true });
  }, []);
  const rows = (q.trim() ? goalsFor(q) : goals).filter(
    (g) => !group || g.group === group,
  );
  return (
    <div className="page goals-page">
      <h1>
        Хочу <em>сделать…</em>
      </h1>
      {active ? (
        <Answer key={active.id} g={active} />
      ) : (
        <p className="lead">
          Скажите, что нужно, обычными словами. Внутри готовый код и объяснение.
          За красотой загляните в{" "}
          <a className="crumb" href="#/showcase">
            витрину
          </a>
          .
        </p>
      )}
      <div className="goal-find">
        {active && <h2>Другие задачи</h2>}
        <label className="search">
          <Search />
          <input
            ref={input}
            aria-label="Что вы хотите сделать?"
            placeholder="Например: круглая фотография"
            value={q}
            onChange={(e) => ask(e.target.value)}
          />
        </label>
        <div className="row">
          {[["", "Все"], ...Object.entries(goalGroups)].map(([k, name]) => (
            <button
              type="button"
              key={k}
              className={"chip" + (group === k ? " selected" : "")}
              aria-pressed={group === k}
              onClick={() => only(k)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="goal-list">
        {rows.map((g) => (
          <a
            key={g.id}
            href={goalURL(g)}
            aria-current={g === active ? "page" : undefined}
          >
            <Mini
              html={g.html}
              style={g.css + "\nbody{place-content:center stretch}"}
              title=""
            />
            <strong>{g.title}</strong>
            <code>
              {g.why
                .slice(0, 2)
                .map(([n]) => label(n))
                .join(" · ")}
            </code>
          </a>
        ))}
        {!rows.length && (
          <p className="notice">
            Такой задачи пока нет. Попробуйте другое слово или поищите по всему
            сайту: <kbd>Ctrl K</kbd>.
          </p>
        )}
      </div>
    </div>
  );
}
