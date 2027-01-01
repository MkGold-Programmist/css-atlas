import { tr } from "../../utils/lang.js";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Blocks,
  Download,
  Eye,
  Files,
  FolderOpen,
  History,
  MousePointerClick,
  Share2,
  FileCode,
  Hash,
  ListTree,
  Maximize2,
  Minimize2,
  Monitor,
  Tablet,
  Smartphone,
  AArrowDown,
  AArrowUp,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  TriangleAlert,
  Undo2,
  X,
  Columns2,
  CircleHelp,
  Contrast,
} from "lucide-react";
import { useLocal } from "../../hooks/useLocal.js";
import { useKeyboard, usePhone } from "../../hooks/usePhone.js";
import { Keys } from "./Keys.jsx";
import { Preview } from "./Preview.jsx";
import { Code } from "./Editor.jsx";
import { Copy } from "./Copy.jsx";
import { DomTree, outline } from "./DomTree.jsx";
import { blocks, plainBase, starter } from "../../data/blocks.js";
import { problems, lineAt } from "../../utils/diagnose.js";
import { fullPage, download } from "../../utils/page.js";
import { CopyText } from "./CopyText.jsx";
import { AllCode } from "./AllCode.jsx";
import { Projects } from "./Projects.jsx";
import { Tune } from "./Tune.jsx";
import { Past, usePast } from "./Past.jsx";
import {
  elementAt,
  rulesFor,
  tagRange,
  withPlaces,
} from "../../utils/source.js";
import { say as tell } from "../../utils/buddy.js";
import { pack } from "../../utils/share.js";

// Порядок в хранилище прежний: CSS, HTML, база. Старые черновики открываются без изменений.
const files = [
  [1, "index.html", FileCode, "Разметка: что есть на странице"],
  [0, "style.css", Hash, "Стили: как это выглядит"],
  [2, "base.css", Settings2, "Начальные настройки, их можно не трогать"],
];
const panels = [
  ["projects", "Мои проекты", FolderOpen, "Проекты"],
  ["files", "Файлы", Files, "Файлы"],
  ["blocks", "Готовые блоки", Blocks, "Блоки"],
  ["tune", "Элемент", MousePointerClick, "Элемент"],
  ["tree", "Дерево страницы", ListTree, "Дерево"],
  ["issues", "Проблемы", TriangleAlert, "Ошибки"],
  ["past", "История", History, "История"],
  ["keys", "Подсказки", CircleHelp, "Помощь"],
];
const devices = [
  ["100%", "Вся ширина", Monitor],
  ["768px", "Планшет", Tablet],
  ["375px", "Телефон", Smartphone],
];
export function Ide({ storageKey = "sandbox" }) {
  const initial = [...starter, plainBase];
  const [text, set] = useLocal("atlas-file-" + storageKey, initial);
  const [tab, pick] = useState(1),
    [split, setSplit] = useLocal("atlas-ide-split", true),
    [size, setSize] = useLocal("atlas-ide-size", 15),
    [share, setShare] = useLocal("atlas-ide-share", 50),
    [panel, open] = useState(() => (innerWidth > 1100 ? "files" : "")),
    [width, resize] = useState(0),
    [full, expand] = useState(false),
    [paused, pause] = useState(false),
    [restart, replay] = useState(0),
    [plain, strip] = useState(false),
    [fit, setFit] = useState(null),
    [spot, show] = useState(""),
    [cursor, setCursor] = useState({ line: 1, col: 1 }),
    [undo, remember] = useState(null),
    [picking, setPicking] = useState(false),
    [picked, setPicked] = useState(null),
    [back, rewind] = useState(null),
    [note, say] = useState("");
  // Телефон: сверху просмотр, снизу один файл. Высоту просмотра меняют пальцем, до нуля.
  const phone = usePhone(),
    typing = useKeyboard(phone),
    [peek, setPeek] = useLocal("atlas-ide-peek", 36),
    [solo, watch] = useState(false);
  const steps = usePast(text);
  // Пока листаем историю, редактор хранит настоящую страницу, а результат показывает прошлую.
  const shownText = back === null ? text : (steps[back]?.text ?? text);
  const views = useRef({}),
    frame = useRef();
  function pull(e) {
    e.preventDefault();
    const handle = e.currentTarget,
      box = frame.current.getBoundingClientRect(),
      top = frame.current
        .querySelector(".ide-stage")
        .getBoundingClientRect().top;
    handle.setPointerCapture(e.pointerId);
    frame.current.classList.add("dragging");
    const go = (x) => {
      const part = ((x.clientY - top) / box.height) * 100;
      setPeek(part < 9 ? 0 : Math.round(Math.min(66, part)));
    };
    const stop = () => {
      handle.removeEventListener("pointermove", go);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
      frame.current?.classList.remove("dragging");
    };
    handle.addEventListener("pointermove", go);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  }
  const clamp = (v) => Math.round(Math.min(75, Math.max(25, v)));
  // Граница между кодом и результатом: мышь, палец или стрелки.
  function drag(e) {
    e.preventDefault();
    const handle = e.currentTarget,
      box = frame.current.querySelector(".ide-editor").getBoundingClientRect(),
      end = frame.current.querySelector(".ide-view").getBoundingClientRect();
    handle.setPointerCapture(e.pointerId);
    const go = (x) =>
      setShare(clamp(((x.clientX - box.left) / (end.right - box.left)) * 100));
    const stop = () => {
      handle.removeEventListener("pointermove", go);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
      frame.current?.classList.remove("dragging");
    };
    // Без этого класса просмотр перехватил бы указатель.
    frame.current.classList.add("dragging");
    handle.addEventListener("pointermove", go);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  }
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
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => say(""), 6000);
    return () => clearTimeout(timer);
  }, [note]);
  // Человек остановился, а ошибка осталась: помощник подскажет один раз.
  const told = useRef("");
  useEffect(() => {
    const error = issues.find((x) => x.severity === "error");
    if (!error || told.current === error.message) return;
    const timer = setTimeout(() => {
      told.current = error.message;
      tell({
        mood: "think",
        text: "Кажется, здесь ошибка. " + error.message + ".",
        actions: [["Показать место", () => go(error)]],
      });
    }, 4000);
    return () => clearTimeout(timer);
  }, [issues]);
  const edit = (i) => (v) => {
    // Номер выбранного тега сдвигается вместе с текстом перед ним.
    if (i === 1 && picked !== null) {
      const old = text[1];
      let same = 0;
      while (same < old.length && old[same] === v[same]) same++;
      if (same <= picked) setPicked(picked + v.length - old.length);
    }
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
  function select(file, from, to) {
    watch(false);
    pick(file === 0 && split && !phone ? 1 : file);
    setTimeout(() => {
      const view = views.current[file];
      if (!view?.dom.isConnected) return;
      const max = view.state.doc.length;
      view.dispatch({
        selection: { anchor: Math.min(from, max), head: Math.min(to, max) },
        scrollIntoView: true,
      });
    }, 60);
  }
  // Нажали на элемент в результате: выделяем его тег и главное правило.
  function found(at) {
    const el = elementAt(text[1], at);
    if (!el) return;
    setPicking(false);
    setPicked(at);
    open("tune");
    const rule = rulesFor(el, text[0]).at(-1);
    if (rule && split) select(0, rule.from, rule.to + 1);
    select(1, ...tagRange(text[1], at));
  }
  async function sendLink() {
    try {
      const url =
        location.href.split("#")[0] + "#/play?code=" + (await pack(text));
      await navigator.clipboard.writeText(url);
      say(
        url.length > 8000
          ? "Ссылка скопирована. Она длинная: некоторые чаты её обрежут, тогда отправьте файл"
          : "Ссылка скопирована. По ней откроется копия страницы",
      );
    } catch {
      say("Не удалось скопировать ссылку. Скачайте страницу файлом");
    }
  }
  function go(issue) {
    // Рядом видны HTML и CSS, поэтому для CSS достаточно вкладки HTML.
    watch(false);
    pick(issue.file === 0 && split && !phone ? 1 : issue.file);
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
      {both && (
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
  const both = split && !phone && tab !== 2;
  const shown = both ? [1, 0] : [tab];
  const css = text[2] + "\n" + text[0];
  return (
    <>
      <div
        ref={frame}
        style={{
          "--share": share + "fr",
          "--rest": 100 - share + "fr",
          "--code": size + "px",
          "--peek": peek + "%",
        }}
        className={
          "ide" +
          (full ? " expanded" : "") +
          (panel ? " with-side" : "") +
          (phone ? " phone" : "") +
          (phone && solo ? " solo" : "") +
          (typing && !solo ? " typing" : "")
        }
        onKeyDown={(e) =>
          e.key === "Escape" &&
          !e.defaultPrevented &&
          !e.target.closest(".cm-editor") &&
          expand(false)
        }
      >
        <nav className="ide-rail" aria-label="Панели песочницы">
          {panels.map(([id, label, Icon, short]) => (
            <button
              key={id}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={panel === id}
              onClick={() => open(panel === id ? "" : id)}
            >
              <Icon />
              <small aria-hidden="true">{short}</small>
              {id === "issues" && issues.length > 0 && (
                <b className={errors ? "bad" : ""}>{issues.length}</b>
              )}
            </button>
          ))}
        </nav>
        {panel && (
          <aside className="ide-side">
            <div className="side-head">
              <h2>{panels.find((p) => p[0] === panel)[1]}</h2>
              {phone && (
                <button
                  type="button"
                  className="icon"
                  aria-label={tr("Закрыть")}
                  onClick={() => open("")}
                >
                  <X />
                </button>
              )}
            </div>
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
            {panel === "projects" && (
              <Projects current={storageKey} text={text} />
            )}
            {panel === "tune" && (
              <Tune
                html={text[1]}
                css={text[0]}
                at={picked}
                picking={picking}
                pick={setPicking}
                change={edit(0)}
                go={select}
              />
            )}
            {panel === "past" && (
              <Past
                steps={steps}
                at={back}
                show={rewind}
                restore={(old) => {
                  rewind(null);
                  replace(old, "Страница из истории");
                }}
              />
            )}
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
        <section className="ide-editor" aria-label={tr("Редактор")}>
          <div className="ide-tabs">
            {files.map(([i, name, Icon]) => (
              <button
                type="button"
                key={i}
                className={
                  (!solo && shown.includes(i) ? "on" : "") +
                  (i === 2 && tab !== 2 ? " spare" : "")
                }
                aria-pressed={!solo && shown.includes(i)}
                onClick={() => {
                  watch(false);
                  pick(i);
                }}
              >
                <Icon />
                {name}
                {issues.some((x) => x.file === i && x.severity === "error") && (
                  <i className="dot-bad" aria-label="есть ошибки" />
                )}
              </button>
            ))}
            {phone && (
              <button
                type="button"
                className={solo ? "on" : ""}
                aria-pressed={solo}
                onClick={() => watch(!solo)}
              >
                <Eye />
                {tr("Результат")}
              </button>
            )}
            <span className="grow" />
            <button
              type="button"
              className="icon wide-only"
              title={tr("HTML и CSS рядом")}
              aria-label={tr("HTML и CSS рядом")}
              aria-pressed={split}
              onClick={() => setSplit(!split)}
            >
              <Columns2 />
            </button>
            <Copy text={text[tab]} />
            <button
              type="button"
              className="icon"
              title={tr("Начать заново")}
              aria-label={tr("Начать заново")}
              onClick={() => replace(initial, "Пример восстановлен")}
            >
              <RotateCcw />
            </button>
          </div>
          <div className={"ide-code" + (shown.length > 1 ? " two" : "")}>
            {shown.map(pane)}
          </div>
        </section>
        {phone && (
          <button
            type="button"
            className="ide-pull"
            aria-label={peek ? "Убрать просмотр" : "Показать просмотр"}
            title="Потяните, чтобы изменить высоту"
            onPointerDown={pull}
            onDoubleClick={() => setPeek(peek ? 0 : 36)}
            onKeyDown={(e) => {
              const by = { ArrowUp: -6, ArrowDown: 6 }[e.key];
              if (by) setPeek(Math.max(0, Math.min(66, peek + by)));
              if (e.key === "Enter") setPeek(peek ? 0 : 36);
            }}
          />
        )}
        {phone && !solo && (
          <Keys
            kind={tab === 1 ? "html" : "css"}
            view={() => views.current[tab]}
          />
        )}
        <div
          className="ide-divider"
          role="separator"
          tabIndex={0}
          aria-label="Ширина редактора"
          aria-orientation="vertical"
          aria-valuemin={25}
          aria-valuemax={75}
          aria-valuenow={share}
          title="Потяните, чтобы изменить ширину. Двойной щелчок вернёт половину"
          onPointerDown={drag}
          onDoubleClick={() => setShare(50)}
          onKeyDown={(e) => {
            const by = { ArrowLeft: -4, ArrowRight: 4 }[e.key];
            if (by) setShare(clamp(share + by));
          }}
        />
        <section className="ide-view" aria-label={tr("Результат")}>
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
              ) : picking ? (
                "Нажмите на элемент"
              ) : back !== null ? (
                "Из истории"
              ) : (
                "Результат"
              )}
            </span>
            <span className="grow" />
            <button
              type="button"
              className="icon"
              title="Найти код: нажмите на элемент"
              aria-label="Найти код элемента"
              aria-pressed={picking}
              onClick={() => setPicking(!picking)}
            >
              <MousePointerClick />
            </button>
            <span className="device-keys" role="group" aria-label="Ширина окна">
              {devices.map(([size, label, Icon], i) => (
                <button
                  type="button"
                  key={size}
                  className="icon"
                  title={label}
                  aria-label={"Ширина: " + label}
                  aria-pressed={width === i}
                  onClick={() => resize(i)}
                >
                  <Icon />
                </button>
              ))}
            </span>
            <button
              type="button"
              className="icon"
              title={tr("Показать без CSS")}
              aria-label={tr("Показать без CSS")}
              aria-pressed={plain}
              onClick={() => strip(!plain)}
            >
              <Contrast />
            </button>
            <button
              type="button"
              className="icon"
              title={
                paused ? tr("Продолжить анимацию") : tr("Остановить анимацию")
              }
              aria-label={
                paused ? tr("Продолжить анимацию") : tr("Остановить анимацию")
              }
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
              title={tr("Поделиться ссылкой")}
              aria-label={tr("Поделиться ссылкой")}
              onClick={sendLink}
            >
              <Share2 />
            </button>
            <button
              type="button"
              className="icon"
              title={tr("Скачать страницу")}
              aria-label={tr("Скачать страницу")}
              onClick={() => download(css, text[1])}
            >
              <Download />
            </button>
            <button
              type="button"
              className="icon"
              title={full ? tr("Свернуть") : tr("На весь экран")}
              aria-label={full ? tr("Свернуть") : tr("На весь экран")}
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
                picking={picking}
                onPick={found}
                html={picking ? withPlaces(text[1]) : shownText[1]}
                baseStyle={plain ? "" : shownText[2]}
                style={
                  (plain
                    ? ""
                    : back === null
                      ? (fit?.text ?? text[0])
                      : shownText[0]) + outline(spot)
                }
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
          {note && (
            <span className="ide-note" role="status">
              {note}
            </span>
          )}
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
          <button
            type="button"
            className="letter-size"
            title="Мельче"
            aria-label="Уменьшить буквы в коде"
            disabled={size <= 12}
            onClick={() => setSize(size - 1)}
          >
            <AArrowDown />
          </button>
          <button
            type="button"
            className="letter-size"
            title="Крупнее"
            aria-label="Увеличить буквы в коде"
            disabled={size >= 22}
            onClick={() => setSize(size + 1)}
          >
            <AArrowUp />
          </button>
          <span className="position">
            Строка {cursor.line}, столбец {cursor.col}
          </span>
          <span className="saved-note">Сохраняется в браузере</span>
          <CopyText className="copy-all" text={() => fullPage(css, text[1])}>
            {tr("Скопировать весь код")}
          </CopyText>
        </footer>
      </div>
      <AllCode css={css.trim()} html={text[1]} />
    </>
  );
}
