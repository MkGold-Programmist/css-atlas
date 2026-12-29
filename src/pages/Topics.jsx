import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, CodeXml, Lightbulb } from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { topics, topicURL } from "../data/topics.js";
import { compare, specificity } from "../utils/specificity.js";
import { Code } from "../components/editor/Editor.jsx";
import { Preview } from "../components/editor/Preview.jsx";
import { Copy } from "../components/editor/Copy.jsx";
import { Range } from "../components/editor/Range.jsx";
import { tagBase } from "../components/editor/Mini.jsx";

const doneId = (t) => "topic-" + t.id;
function valid(selector) {
  try {
    document.createDocumentFragment().querySelector(selector);
    return !!selector.trim();
  } catch {
    return false;
  }
}
function Specificity() {
  const [list, set] = useState(["#menu a", ".top nav a:hover"]);
  const scores = list.map((s) =>
    valid(s.replace(/::[\w-]+/g, "")) ? specificity(s) : null,
  );
  const diff = scores.every(Boolean) ? compare(...scores) : null;
  return (
    <div className="scales">
      {list.map((s, i) => (
        <div
          key={i}
          className={diff !== null && (i ? diff < 0 : diff > 0) ? "winner" : ""}
        >
          <input
            className="control"
            aria-label={"Селектор " + (i + 1)}
            spellCheck={false}
            value={s}
            onChange={(e) =>
              set(list.map((x, j) => (i === j ? e.target.value : x)))
            }
          />
          {scores[i] ? (
            <dl>
              {["id", "классы", "теги"].map((label, k) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{scores[i][k]}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>Проверьте запись селектора</p>
          )}
        </div>
      ))}
      <p role="status">
        {diff === null
          ? "Введите два селектора."
          : diff === 0
            ? "Силы равны. Победит правило, которое ниже в файле."
            : "Побеждает " + list[diff > 0 ? 0 : 1] + "."}
      </p>
    </div>
  );
}
function Box() {
  const [s, set] = useState({
    width: 180,
    padding: 20,
    border: 6,
    margin: 24,
    sizing: "border-box",
  });
  const range = (key, label, max, min = 0) => (
    <Range
      label={label}
      min={min}
      max={max}
      value={s[key]}
      unit="px"
      onChange={(v) => set({ ...s, [key]: Number(v) })}
    />
  );
  const outer =
    s.sizing === "border-box"
      ? Math.max(s.width, 2 * (s.padding + s.border))
      : s.width + 2 * (s.padding + s.border);
  return (
    <div className="box-model">
      <div>
        {range("width", "width", 220, 100)}
        {range("padding", "padding", 40)}
        {range("border", "border", 16)}
        {range("margin", "margin", 40)}
        <div className="row">
          {["border-box", "content-box"].map((x) => (
            <button
              type="button"
              key={x}
              className={"chip" + (s.sizing === x ? " selected" : "")}
              aria-pressed={s.sizing === x}
              onClick={() => set({ ...s, sizing: x })}
            >
              {x}
            </button>
          ))}
        </div>
      </div>
      <div className="box-scene">
        <div className="box-margin" style={{ padding: s.margin }}>
          <div
            className="box-border"
            style={{ borderWidth: s.border, padding: s.padding, width: outer }}
          >
            <div>содержимое</div>
          </div>
        </div>
        <p role="status">
          Ширина на экране: <strong>{outer}px</strong>, место с отступами:{" "}
          {outer + 2 * s.margin}px
        </p>
      </div>
    </div>
  );
}
function Try({ html, css, id }) {
  const [text, write] = useState([css, html]),
    [tab, pick] = useState(css ? 0 : 1);
  function sandbox() {
    try {
      localStorage.setItem(
        "atlas-file-topic-" + id,
        JSON.stringify([
          ...text,
          tagBase
            .replace(/([{;])/g, "$1\n  ")
            .replace(/\}/g, "\n}\n")
            .trim(),
        ]),
      );
    } catch {}
    location.hash = "#/play?draft=topic-" + id;
  }
  return (
    <div className="lab try">
      <section className="panel">
        <div className="paneltop">
          {["CSS", "HTML"].map((x, i) => (
            <button
              type="button"
              key={x}
              className={i === tab ? "selected" : ""}
              aria-pressed={i === tab}
              onClick={() => pick(i)}
            >
              {x}
            </button>
          ))}
          <span className="grow" />
          <Copy text={text[tab]} />
          <button
            type="button"
            className="icon"
            title="Открыть в песочнице"
            aria-label="Открыть в песочнице"
            onClick={sandbox}
          >
            <CodeXml />
          </button>
        </div>
        <Code
          key={tab}
          isHTML={tab === 1}
          text={text[tab]}
          other={text[1 - tab]}
          change={(v) => write((t) => t.map((x, i) => (i === tab ? v : x)))}
          height="250px"
        />
      </section>
      <section className="panel">
        <Preview html={text[1]} style={text[0]} baseStyle={tagBase} />
      </section>
    </div>
  );
}
export function Topic({ t }) {
  const { done, setDone } = useApp();
  const [picked, pick] = useState(null);
  const [question, answers, right, why] = t.quiz;
  const i = topics.indexOf(t),
    next = topics[i + 1];
  function choose(k) {
    pick(k);
    if (k === right && !done.includes(doneId(t))) setDone([...done, doneId(t)]);
  }
  return (
    <div className="page topic">
      <div className="row">
        <a className="crumb" href="#/topics">
          Темы
        </a>
        <span className="dim">/ {t.kind}</span>
        {done.includes(doneId(t)) && (
          <span className="badge">
            <Check />
            Пройдено
          </span>
        )}
      </div>
      <h1>{t.title}</h1>
      <p className="lead">{t.short}</p>
      {t.parts.map((p, k) =>
        typeof p === "string" ? (
          <p key={k}>{p}</p>
        ) : p.h ? (
          <h2 key={k}>{p.h}</h2>
        ) : p.code ? (
          <pre key={k}>{p.code}</pre>
        ) : p.list ? (
          <ul key={k}>
            {p.list.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : p.tip ? (
          <p className="notice tip" key={k}>
            <Lightbulb />
            {p.tip}
          </p>
        ) : p.widget === "box" ? (
          <Box key={k} />
        ) : p.widget ? (
          <Specificity key={k} />
        ) : (
          <Try key={k} {...p.try} id={t.id} />
        ),
      )}
      <section className="panel topic-quiz">
        <h2>{question}</h2>
        {answers.map((a, k) => (
          <button
            type="button"
            key={a}
            className={
              "question " +
              (picked === k ? (k === right ? "right" : "wrong") : "")
            }
            disabled={picked === right}
            onClick={() => choose(k)}
          >
            <span>{"АБВ"[k]}</span>
            <code>{a}</code>
          </button>
        ))}
        <p role="status">
          {picked === null
            ? ""
            : picked === right
              ? "Верно! " + why
              : "Пока нет. Попробуйте ещё раз."}
        </p>
      </section>
      <nav className="tag-steps" aria-label="Соседние темы">
        {i > 0 ? (
          <a href={topicURL(topics[i - 1])}>
            <ArrowLeft />
            {topics[i - 1].title}
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a href={topicURL(next)}>
            {next.title}
            <ArrowRight />
          </a>
        )}
      </nav>
    </div>
  );
}
export function TopicList() {
  const { done } = useApp();
  return (
    <ol className="topic-list">
      {topics.map((t, i) => {
        const ok = done.includes(doneId(t));
        return (
          <li key={t.id}>
            <a href={topicURL(t)} data-kind={t.kind}>
              <span className="topic-number">
                {ok ? <Check aria-label="Пройдено" /> : i + 1}
              </span>
              <span>
                <strong>{t.title}</strong>
                <small>{t.short}</small>
              </span>
              <em>{t.kind}</em>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
export function Topics() {
  return (
    <div className="page">
      <h1>
        Темы <em>простыми словами</em>
      </h1>
      <p className="lead">
        Короткие разборы с живым кодом. В конце один вопрос, за верный ответ 10
        XP.
      </p>
      <TopicList />
    </div>
  );
}
