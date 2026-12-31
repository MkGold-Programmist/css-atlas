import { useEffect, useMemo, useRef, useState } from "react";
import {
  Blocks,
  Download,
  Eye,
  Files,
  FileCode,
  Hash,
  ListTree,
  Maximize2,
  Minimize2,
  MonitorSmartphone,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  TriangleAlert,
  Undo2,
  Columns2,
  CircleHelp,
  Contrast,
} from "lucide-react";
import { useLocal } from "../../hooks/useLocal.js";
import { Preview } from "./Preview.jsx";
import { Code } from "./Editor.jsx";
import { Copy } from "./Copy.jsx";
import { DomTree, outline } from "./DomTree.jsx";
import { blocks, plainBase, starter } from "../../data/blocks.js";
import { problems, lineAt } from "../../utils/diagnose.js";
import { resolveAssets } from "../../utils/assets.js";

// Порядок в хранилище прежний: CSS, HTML, база. Старые черновики открываются без изменений.
const files = [
  [1, "index.html", FileCode, "Разметка: что есть на странице"],
  [0, "style.css", Hash, "Стили: как это выглядит"],
  [2, "base.css", Settings2, "Начальные настройки, их можно не трогать"],
];
const panels = [
  ["files", "Файлы", Files],
  ["blocks", "Готовые блоки", Blocks],
  ["tree", "Дерево страницы", ListTree],
  ["issues", "Проблемы", TriangleAlert],
  ["keys", "Подсказки", CircleHelp],
];
const devices = [
  ["100%", "Вся ширина"],
  ["768px", "Планшет"],
  ["375px", "Телефон"],
];
function save(css, html) {
  const isPage = /<html[\s>]/i.test(html);
  const style = "<style>\n" + css + "\n</style>\n";
  const body = isPage
    ? /<\/head>/i.test(html)
      ? html.replace(/<\/head>/i, () => style + "</head>")
      : style + html
    : '<!doctype html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Моя страница</title>\n' +
      style +
      "</head>\n<body>\n" +
      html +
      "\n</body>\n</html>\n";
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([resolveAssets(body)], { type: "text/html" }),
  );
  link.download = "my-page.html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function Ide({ storageKey = "sandbox" }) {
  const initial = [...starter, plainBase];
  const [text, set] = useLocal("atlas-file-" + storageKey, initial);
  const [tab, pick] = useState(1),
    [split, setSplit] = useLocal("atlas-ide-split", true),
    [panel, open] = useState(() => (innerWidth > 1100 ? "files" : "")),
    [width, resize] = useState(0),
    [full, expand] = useState(false),
    [paused, pause] = useState(false),
    [restart, replay] = useState(0),
    [plain, strip] = useState(false),
    [fit, setFit] = useState(null),
    [spot, show] = useState(""),
    [cursor, setCursor] = useState({ line: 1, col: 1 }),
    [undo, remember] = useState(null);
  const views = useRef({});
  const issues = useMemo(
    () =>
      files.flatMap(([i, name]) =>
        problems(text[i], i === 1).map((p) => ({
          ...p,
          file: i,
          name,
          line: lineAt(text[i], p.from),
        })),
      ),
    [text],
  );
  const errors = issues.filter((x) => x.severity === "error").length;
  useEffect(() => {
    if (panel !== "tree") show("");
  }, [panel]);
  const edit = (i) => (v) => {
    set((old) => old.map((x, j) => (j === i ? v : x)));
    if (undo) remember(null);
  };
  function replace(next, label) {
    remember({ text, label });
    setFit(null);
    set(next);
  }
  function insert([id, name, , html, css]) {
    const first = css.slice(0, css.indexOf("{")).trim();
    // Ищем именно это правило: «.btn» не должен совпасть с «.btn-primary» или «.card .btn».
    const rule = new RegExp(
      "(^|[}\\n])\\s*" +
        first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "\\s*[,{]",
    );
    replace(
      [
        rule.test(text[0])
          ? text[0]
          : (text[0].trimEnd() + "\n\n" + css).trim(),
        (text[1].trimEnd() + "\n\n" + html).trim(),
        text[2],
      ],
      "Добавлено: " + name,
    );
  }
  function go(issue) {
    // Рядом видны HTML и CSS, поэтому для CSS достаточно вкладки HTML.
    pick(issue.file === 0 && split ? 1 : issue.file);
    setTimeout(() => {
      const view = views.current[issue.file];
      if (!view?.dom.isConnected) return;
      view.dispatch({
        selection: { anchor: Math.min(issue.from, view.state.doc.length) },
        scrollIntoView: true,
      });
      view.focus();
    }, 60);
  }
  function fix(issue) {
    const { from, to, insert } = issue.fix;
    replace(
      text.map((x, i) =>
        i === issue.file ? x.slice(0, from) + insert + x.slice(to) : x,
      ),
      "Исправлено",
    );
  }
  const number = cursor.number;
  const slide = (value) => {
    const view = views.current[0];
    if (!view || !number) return;
    const insert = value + number.unit;
    view.dispatch({
      changes: { from: number.from, to: number.to, insert },
      selection: { anchor: number.from + insert.length },
      userEvent: "input.slide",
    });
  };
  const span =
    number &&
    (number.unit === "" || /^(s|rem|em)$/.test(number.unit)
      ? Math.abs(number.value) > 10
        ? 100
        : 5
      : number.unit === "deg"
        ? 360
        : Math.max(100, Math.ceil(Math.abs(number.value) / 100) * 200));
  const pane = (i) => (
    <div className="ide-pane" key={i}>
      {split && tab !== 2 && (
        <div className="ide-file">{files.find((f) => f[0] === i)[1]}</div>
      )}
      <Code
        isHTML={i === 1}
        text={text[i]}
        other={text[i === 1 ? 0 : 1]}
        height="100%"
        change={edit(i)}
        onFit={i === 0 ? setFit : undefined}
        onCursor={setCursor}
        onView={(v) => (views.current[i] = v)}
      />
    </div>
  );
  const shown = split && tab !== 2 ? [1, 0] : [tab];
  return (
    <div
      className={
        "ide" + (full ? " expanded" : "") + (panel ? " with-side" : "")
      }
      onKeyDown={(e) =>
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !e.target.closest(".cm-editor") &&
        expand(false)
      }
    >
      <nav className="ide-rail" aria-label="Панели песочницы">
        {panels.map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={panel === id}
            onClick={() => open(panel === id ? "" : id)}
          >
            <Icon />
            {id === "issues" && issues.length > 0 && (
              <b className={errors ? "bad" : ""}>{issues.length}</b>
            )}
          </button>
        ))}
      </nav>
      {panel && (
        <aside className="ide-side">
          <h2>{panels.find((p) => p[0] === panel)[1]}</h2>
          {panel === "files" && (
            <>
              {files.map(([i, name, Icon, note]) => (
                <button
                  type="button"
                  className="side-item"
                  key={i}
                  aria-pressed={shown.includes(i)}
                  onClick={() => pick(i)}
                >
                  <Icon />
                  <span>
                    {name}
                    <small>{note}</small>
                  </span>
                </button>
              ))}
              <p className="side-note">
                Готовые картинки и звук: <code>cat.jpg</code>{" "}
                <code>mountain.jpg</code> <code>avatar.png</code>{" "}
                <code>logo.svg</code> <code>sound.mp3</code>{" "}
                <code>movie.webm</code>
              </p>
              <button
                type="button"
                className="side-item"
                onClick={() => replace(["", "", plainBase], "Чистый лист")}
              >
                <FileCode />
                <span>Чистый лист</span>
              </button>
            </>
          )}
          {panel === "blocks" &&
            blocks.map((b) => (
              <button
                type="button"
                className="side-item"
                key={b[0]}
                onClick={() => insert(b)}
              >
                <Blocks />
                <span>
                  {b[1]}
                  <small>{b[2]}</small>
                </span>
              </button>
            ))}
          {panel === "tree" && <DomTree html={text[1]} onShow={show} />}
          {panel === "issues" &&
            (issues.length ? (
              issues.map((x, i) => (
                <div className={"issue " + x.severity} key={i}>
                  <button type="button" onClick={() => go(x)}>
                    {x.message}
                    <small>
                      {x.name}, строка {x.line}
                    </small>
                  </button>
                  {x.fix && (
                    <button
                      type="button"
                      className="chip"
                      onClick={() => fix(x)}
                    >
                      {x.fix.name}
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p className="side-note">Ошибок нет. Отличная работа!</p>
            ))}
          {panel === "keys" && (
            <dl className="keys">
              <dt>
                <kbd>Ctrl</kbd> <kbd>Пробел</kbd>
              </dt>
              <dd>Показать подсказки</dd>
              <dt>
                <kbd>↑</kbd> <kbd>↓</kbd>
              </dt>
              <dd>Примерить значение, не вставляя его</dd>
              <dt>
                <kbd>Enter</kbd> или <kbd>Tab</kbd>
              </dt>
              <dd>Вставить</dd>
              <dt>
                <code>ul&gt;li*3</code> <kbd>Tab</kbd>
              </dt>
              <dd>Развернуть сокращение</dd>
              <dt>
                <code>!</code> <kbd>Tab</kbd>
              </dt>
              <dd>Заготовка страницы</dd>
              <dt>«тень» в style.css</dt>
              <dd>Найти свойство русским словом</dd>
              <dt>Щелчок по числу</dt>
              <dd>Внизу появится ползунок</dd>
              <dt>
                <kbd>Ctrl</kbd> <kbd>/</kbd>
              </dt>
              <dd>Закомментировать строку</dd>
              <dt>
                <kbd>Ctrl</kbd> <kbd>Z</kbd>
              </dt>
              <dd>Отменить</dd>
              <dt>
                <kbd>Esc</kbd>, затем <kbd>Tab</kbd>
              </dt>
              <dd>Выйти из редактора</dd>
            </dl>
          )}
        </aside>
      )}
      <section className="ide-editor" aria-label="Редактор">
        <div className="ide-tabs">
          {files.map(([i, name, Icon]) => (
            <button
              type="button"
              key={i}
              className={shown.includes(i) ? "on" : ""}
              aria-pressed={shown.includes(i)}
              onClick={() => pick(i)}
            >
              <Icon />
              {name}
              {issues.some((x) => x.file === i && x.severity === "error") && (
                <i className="dot-bad" aria-label="есть ошибки" />
              )}
            </button>
          ))}
          <span className="grow" />
          <button
            type="button"
            className="icon wide-only"
            title="HTML и CSS рядом"
            aria-label="HTML и CSS рядом"
            aria-pressed={split}
            onClick={() => setSplit(!split)}
          >
            <Columns2 />
          </button>
          <Copy text={text[tab]} />
          <button
            type="button"
            className="icon"
            title="Начать заново"
            aria-label="Начать заново"
            onClick={() => replace(initial, "Пример восстановлен")}
          >
            <RotateCcw />
          </button>
        </div>
        <div className={"ide-code" + (shown.length > 1 ? " two" : "")}>
          {shown.map(pane)}
        </div>
      </section>
      <section className="ide-view" aria-label="Результат">
        <div className="ide-tabs">
          <span className="ide-title">
            <Eye />
            {fit ? (
              <>
                Примерка:{" "}
                <code>
                  {fit.property}: {fit.value}
                </code>
              </>
            ) : (
              "Результат"
            )}
          </span>
          <span className="grow" />
          <button
            type="button"
            className="icon"
            title={devices[width][1]}
            aria-label={"Ширина: " + devices[width][1]}
            aria-pressed={width > 0}
            onClick={() => resize((width + 1) % devices.length)}
          >
            <MonitorSmartphone />
          </button>
          <button
            type="button"
            className="icon"
            title="Показать без CSS"
            aria-label="Показать без CSS"
            aria-pressed={plain}
            onClick={() => strip(!plain)}
          >
            <Contrast />
          </button>
          <button
            type="button"
            className="icon"
            title={paused ? "Продолжить анимацию" : "Остановить анимацию"}
            aria-label={paused ? "Продолжить анимацию" : "Остановить анимацию"}
            onClick={() => {
              if (paused) replay(restart + 1);
              pause(!paused);
            }}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            type="button"
            className="icon"
            title="Скачать страницу"
            aria-label="Скачать страницу"
            onClick={() => save(text[2] + "\n" + text[0], text[1])}
          >
            <Download />
          </button>
          <button
            type="button"
            className="icon"
            title={full ? "Свернуть" : "На весь экран"}
            aria-label={full ? "Свернуть" : "На весь экран"}
            onClick={() => expand(!full)}
          >
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        <div className="ide-stage">
          <div style={{ width: devices[width][0] }}>
            <Preview
              paused={paused}
              restart={restart}
              html={text[1]}
              baseStyle={plain ? "" : text[2]}
              style={(plain ? "" : (fit?.text ?? text[0])) + outline(spot)}
            />
          </div>
        </div>
      </section>
      <footer className="ide-status">
        <button
          type="button"
          onClick={() => open(panel === "issues" ? "" : "issues")}
        >
          <TriangleAlert />
          {errors
            ? "Ошибок: " + errors
            : issues.length
              ? "Замечаний: " + issues.length
              : "Ошибок нет"}
        </button>
        {number && (
          <label className="scrub">
            <code>{number.value + number.unit}</code>
            <input
              type="range"
              aria-label="Изменить число под курсором"
              min={number.value < 0 ? -span : 0}
              max={span}
              step={span <= 5 ? 0.1 : 1}
              value={number.value}
              onChange={(e) => slide(e.target.value)}
            />
          </label>
        )}
        <span className="grow" />
        {undo && (
          <button
            type="button"
            onClick={() => {
              set(undo.text);
              remember(null);
            }}
          >
            <span role="status">{undo.label}</span>
            <Undo2 />
            Вернуть
          </button>
        )}
        <span className="position">
          Строка {cursor.line}, столбец {cursor.col}
        </span>
        <span className="saved-note">Сохраняется в браузере</span>
      </footer>
    </div>
  );
}
