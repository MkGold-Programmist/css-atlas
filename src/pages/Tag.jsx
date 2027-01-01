import { tr, trTag } from "../utils/lang.js";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Check,
  CodeXml,
  Eye,
  GraduationCap,
  Lightbulb,
  Plus,
  RotateCcw,
  ScanLine,
  Play,
  RotateCw,
  Target,
} from "lucide-react";
import { useApp } from "../context/AppContext.js";
import {
  tags,
  tagByName,
  tagGroups,
  tagURL,
  inputTypes,
  globalAttributes,
} from "../data/htmlTags.js";
import { htmlTasks } from "../data/htmlTasks.js";
import { byName } from "../data/catalog.js";
import { articleURL } from "../utils/routes.js";
import {
  behaviour,
  browserStyle,
  hasAttribute,
  splitAttribute,
  toggleAttribute,
  written,
} from "../utils/tagTools.js";
import { readAttribute, setAttribute } from "../utils/attributes.js";
import { AttributeField } from "../components/lessons/AttributeField.jsx";
import { Badge, Save } from "../components/common/Controls.jsx";
import { Related } from "../components/showcase/Related.jsx";
import { Tabs } from "../components/common/Tabs.jsx";
import { Mistake } from "../components/lessons/Mistake.jsx";
import { Recall } from "../components/lessons/Recall.jsx";
import { TaskLine } from "../components/common/TaskLine.jsx";
import { Code } from "../components/editor/Editor.jsx";
import { Copy } from "../components/editor/Copy.jsx";
import { CopyText } from "../components/editor/CopyText.jsx";
import { TagTries } from "../components/lessons/TagTries.jsx";
import { tagGuide } from "../data/tagGuide.js";
import { fullPage } from "../utils/page.js";
import { Preview } from "../components/editor/Preview.jsx";
import { tagBase } from "../components/editor/Mini.jsx";

// Тег собирается из частей. Наведение на часть показывает её место в результате.
function Anatomy({ t, show }) {
  const first = t.attrs[0] && splitAttribute(t.attrs[0]);
  const parts = [
    ["name", "<" + t.n, tr("Имя тега")],
    first && ["attr", " " + written(first), tr("Атрибут") + ": " + first.help],
    ["name", ">", ""],
    !t.void && ["text", tr("содержимое"), tr("То, что внутри")],
    !t.void && !t.noclose && ["close", "</" + t.n + ">", tr("Закрывающий тег")],
  ].filter(Boolean);
  const [again, play] = useState(0);
  return (
    <div className="anatomy-box">
      <div className="anatomy" key={again}>
        {parts.map(([kind, code, label], i) => (
          <span
            className={"part-" + kind}
            key={i}
            style={{ "--i": i }}
            onPointerEnter={() => show(kind)}
            onPointerLeave={() => show("")}
          >
            <code>{code}</code>
            {label && <small>{label}</small>}
          </span>
        ))}
      </div>
      <button
        type="button"
        className="icon"
        title={tr("Собрать ещё раз")}
        aria-label={tr("Собрать ещё раз")}
        onClick={() => play(again + 1)}
      >
        <RotateCw />
      </button>
    </div>
  );
}
export function Tag({ t: source }) {
  const [t, guide, own] = trTag(source, tagGuide[source.n]);
  const { words } = useApp();
  const [html, write] = useState(t.html),
    [style, restyle] = useState(t.style || ""),
    [tab, pick] = useState(1),
    [scan, setScan] = useState(false),
    [sample, setSample] = useState(0),
    [part, point] = useState(""),
    [view, open] = useState("try");
  // Первый пример — из справочника, дальше дополнительные.
  const samples = [[tr("Основной"), t.html, t.style || ""], ...guide.ex];
  function load(k) {
    setSample(k);
    write(samples[k][1]);
    restyle(samples[k][2] || "");
    pick(1);
  }
  const native = useMemo(() => {
    try {
      return browserStyle(t.n);
    } catch {
      return null;
    }
  }, [source]);
  const learned = words.learned(t.id);
  const i = tags.indexOf(source),
    prev = tags[i - 1],
    next = tags[i + 1];
  const tasks = htmlTasks.filter((x) => x.topics.includes(t.n)).slice(0, 3);
  const props = t.css.map((n) => byName(n)).filter(Boolean);
  const attrs = t.attrs.map(splitAttribute);
  function sandbox() {
    const id = "tag-" + t.n;
    try {
      localStorage.setItem(
        "atlas-file-" + id,
        JSON.stringify([
          style,
          html,
          tagBase
            .replace(/([{;])/g, "$1\n  ")
            .replace(/\}/g, "\n}\n")
            .trim(),
        ]),
      );
    } catch {}
    location.hash = "#/play?draft=" + id;
  }
  // Куда указывает часть записи в готовом результате.
  const spots = {
    name:
      "\n" +
      t.n +
      "{outline:3px solid #ff4f87!important;outline-offset:3px!important}",
    close:
      "\n" +
      t.n +
      "{outline:3px solid #ff4f87!important;outline-offset:3px!important}",
    attr: attrs[0]
      ? "\n" +
        t.n +
        "[" +
        attrs[0].name +
        "]{outline:3px dashed #2aa884!important;outline-offset:3px!important}"
      : "",
    text: "\n" + t.n + "{background:#ffe08a!important;color:#241946!important}",
  };
  const attribute = (a) => {
    const on = !t.demo && hasAttribute(html, t.n, a.name);
    return (
      <div className={"attribute" + (on ? " on" : "")} key={a.name}>
        <button
          type="button"
          disabled={!!t.demo}
          aria-pressed={on}
          onClick={() => {
            write(toggleAttribute(html, t.n, a));
            pick(1);
          }}
        >
          {!t.demo && (on ? <Check /> : <Plus />)}
          <span>
            <code>{on ? a.name : written(a)}</code>
            <small>{a.help}</small>
          </span>
        </button>
        {on && (
          <AttributeField
            tag={t.n}
            item={a}
            value={readAttribute(html, t.n, a.name)}
            change={(v) => {
              write(setAttribute(html, t.n, a.name, v));
              pick(1);
            }}
          />
        )}
      </div>
    );
  };
  const tryIt = (
    <>
      <h2 className="sr-only">{tr("Пример")}</h2>
      {!t.demo && samples.length > 1 && (
        <div className="samples" role="group" aria-label={tr("Примеры")}>
          {samples.map(([title], k) => (
            <button
              type="button"
              key={title}
              aria-pressed={sample === k}
              onClick={() => load(k)}
            >
              {title}
            </button>
          ))}
        </div>
      )}
      <div className="tag-lab">
        <section className="panel">
          <div className="paneltop">
            {["CSS", "HTML"].map((name, k) => (
              <button
                type="button"
                key={name}
                className={k === tab ? "selected" : ""}
                aria-pressed={k === tab}
                style={{ order: k ? 0 : 1 }}
                onClick={() => pick(k)}
              >
                {name}
              </button>
            ))}
            <span className="grow" style={{ order: 2 }} />
            <span className="row" style={{ order: 3, gap: 2 }}>
              <Copy text={tab ? html : style} />
              <button
                type="button"
                className="icon"
                title={tr("Вернуть пример")}
                aria-label={tr("Вернуть пример")}
                onClick={() => {
                  write(samples[sample][1]);
                  restyle(samples[sample][2] || "");
                }}
              >
                <RotateCcw />
              </button>
            </span>
          </div>
          <Code
            key={tab + "-" + sample}
            isHTML={!!tab}
            readOnly={!!t.demo}
            text={tab ? html : style}
            other={tab ? style : html}
            change={tab ? write : restyle}
            height="300px"
          />
        </section>
        <section className="panel">
          <div className="paneltop">
            <Eye />
            {t.demo ? "Схема результата" : tr("Результат")}
            <span className="grow" />
            {!t.demo && (
              <button
                type="button"
                aria-pressed={scan}
                onClick={() => setScan(!scan)}
              >
                <ScanLine />
                {tr("Где здесь")} {t.n}?
              </button>
            )}
          </div>
          <Preview
            html={t.demo || html}
            baseStyle={tagBase}
            style={
              style +
              (spots[part] || "") +
              (scan
                ? "\n" +
                  t.n +
                  "{outline:3px solid #ff4f87!important;outline-offset:3px!important}"
                : "")
            }
          />
        </section>
      </div>
      {t.demo ? (
        <>
          <p className="notice">
            Этот тег в песочнице не выполняется, поэтому результат показан
            рисунком, а код можно только прочитать и скопировать.
          </p>
          {guide.ex.map(([title, code]) => (
            <figure className="read-sample" key={title}>
              <figcaption>
                {title}
                <CopyText className="chip" text={code}>
                  {tr("Копировать")}
                </CopyText>
              </figcaption>
              <pre>{code}</pre>
            </figure>
          ))}
        </>
      ) : (
        <div className="lab-actions">
          <CopyText
            className="btn primary"
            text={() => fullPage(tagBase + "\n" + style, html)}
          >
            {tr("Скопировать весь код")}
          </CopyText>
          <button type="button" className="btn" onClick={sandbox}>
            <CodeXml />
            {tr("Продолжить в песочнице")}
          </button>
        </div>
      )}
      {!t.demo && guide.tries.length > 0 && (
        <TagTries
          name={t.n}
          tries={guide.tries}
          html={html}
          base={samples[sample][1]}
        />
      )}
      {t.types && (
        <>
          <h2>{tr("Один тег, 22 вида")}</h2>
          <p>{tr("Выберите type, и поле в примере изменится.")}</p>
          <div className="type-grid">
            {inputTypes.map(([type, note, rest]) => {
              const code =
                '<input type="' + type + '"' + (rest ? " " + rest : "") + ">";
              return (
                <button
                  type="button"
                  key={type}
                  aria-pressed={html.includes('type="' + type + '"')}
                  onClick={() => {
                    write(
                      type === "submit" || type === "reset" || type === "image"
                        ? '<form>\n  <input name="city" value="Душанбе">\n  ' +
                            code +
                            "\n</form>"
                        : code,
                    );
                    pick(1);
                    document
                      .querySelector(".tag-lab")
                      .scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                >
                  <code>{type}</code>
                  <small>{note}</small>
                </button>
              );
            })}
          </div>
        </>
      )}
      {(attrs.length > 0 || !t.demo) && (
        <>
          <h2>{tr("Атрибуты")}</h2>
          <p>
            {t.demo
              ? "Дополнительные настройки тега."
              : tr(
                  "Включите атрибут и впишите своё значение: видно, понял ли его браузер.",
                )}
          </p>
          <div className="attributes">{attrs.map(attribute)}</div>
          {!t.demo && (
            <details className="attr-common">
              <summary>{tr("Подходят любому тегу")}</summary>
              <div className="attributes">
                {globalAttributes
                  .map(splitAttribute)
                  .filter((a) => !attrs.some((x) => x.name === a.name))
                  .map(attribute)}
              </div>
            </details>
          )}
          <p>
            <a className="crumb" href="#/attributes">
              {tr("Все атрибуты HTML")}
            </a>
          </p>
        </>
      )}
    </>
  );
  const understand = (
    <>
      <section className="plain-words">
        <div>
          <h2>{t.old ? "Когда встретится" : tr("Когда брать")}</h2>
          <ul>
            {guide.use.map((x) => (
              <li key={x}>
                <Check />
                {x}
              </li>
            ))}
          </ul>
        </div>
        {guide.not && (
          <div className="not">
            <h2>{tr("На что обратить внимание")}</h2>
            <p>
              <Ban />
              {guide.not}
            </p>
          </div>
        )}
      </section>
      {t.bad && <Mistake bad={t.bad} />}
      <div className="tag-facts">
        {native && !t.old && (
          <section>
            <h2>{tr("Что делает браузер сам")}</h2>
            <p>
              <code>display: {native.display}</code>
              <br />
              {behaviour[native.display] ||
                "Особое поведение, размеры задаёт сам браузер"}
              .
            </p>
            {native.rules.length > 0 && (
              <pre>
                {native.rules.map(([k, v]) => k + ": " + v + ";").join("\n")}
              </pre>
            )}
          </section>
        )}
        <section>
          <h2>{tr("Связанное")}</h2>
          <div className="row">
            {t.rel.map((n) => (
              <a
                className="chip"
                key={n}
                href={tagURL(n)}
                title={tagByName(n).desc}
              >
                &lt;{n}&gt;
              </a>
            ))}
          </div>
          {props.length > 0 && (
            <>
              <h3>{tr("CSS, который пригодится")}</h3>
              <div className="row">
                {props.map((a) => (
                  <a
                    className="chip"
                    key={a.id}
                    href={articleURL(a)}
                    title={a.desc}
                  >
                    {a.n}
                  </a>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
  const remember = (
    <>
      {!t.old && <Recall t={t} />}
      {tasks.length > 0 && (
        <>
          <h2>{tr("Задания с этим тегом")}</h2>
          {tasks.map((x) => (
            <TaskLine key={x.id} t={x} />
          ))}
        </>
      )}
      <div className="lab-actions">
        <a className="btn" href="#/trainer?deck=html">
          <GraduationCap />
          {tr("Повторить теги в тренажёре")}
        </a>
      </div>
    </>
  );
  return (
    <div
      className="page tag-page"
      data-group={t.group}
      lang={own ? "tg" : undefined}
    >
      <div className="row">
        <a className="crumb" href="#/html">
          HTML
        </a>
        <span className="dim">/</span>
        <a className="crumb" href={"#/html?group=" + t.group}>
          {tr(tagGroups[t.group][0])}
        </a>
        {t.old ? (
          <span className="badge l3">{tr("Устарел")}</span>
        ) : (
          <Badge level={t.level} />
        )}
        <Save a={t} />
      </div>
      <div className="tag-title">
        <h1 className="mono">&lt;{t.n}&gt;</h1>
        <button
          type="button"
          className={"btn" + (learned ? " is-known" : "")}
          aria-pressed={learned}
          onClick={() => words.toggle(t.id)}
        >
          {learned ? <Check /> : <GraduationCap />}
          {learned ? tr("Выучен") : tr("Я знаю этот тег")}
        </button>
      </div>
      <div className="tag-stage">
        <div>
          <p className="lead">
            <strong>{t.desc}.</strong> {t.text}
          </p>
          <p className="like">
            <Lightbulb />
            <span>{guide.like}</span>
          </p>
        </div>
        <Anatomy t={t} show={point} />
      </div>
      <Tabs
        name={"Тег " + t.n}
        tab={view}
        pick={open}
        items={[
          { id: "try", label: tr("Попробовать"), Icon: Play, body: tryIt },
          { id: "why", label: tr("Понять"), Icon: Lightbulb, body: understand },
          {
            id: "keep",
            label: tr("Закрепить"),
            Icon: Target,
            note: tasks.length || null,
            body: remember,
          },
        ]}
      />
      {!t.old && <Related tag={t.n} />}
      <nav className="tag-steps" aria-label="Соседние теги">
        {prev ? (
          <a href={tagURL(prev)}>
            <ArrowLeft />
            &lt;{prev.n}&gt;
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a href={tagURL(next)}>
            &lt;{next.n}&gt;
            <ArrowRight />
          </a>
        )}
      </nav>
    </div>
  );
}
