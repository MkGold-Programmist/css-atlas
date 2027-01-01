import { Arcade } from "./Arcade";
import { ValueActions } from "./ValueActions";
import { LabTools, Difference } from "./LabTools";
import { inspectBox } from "../../utils/measure";
import { useExperiment } from "../../hooks/useExperiment";

import { snapshot, renderExperiment } from "../../utils/experiment";
import { Inspector, PaintPicker } from "./Inspector";
import {
  modes,
  colorKey,
  settingsFor,
  startRules,
  updateRules,
} from "../../utils/workshop";
import { byName } from "../../data/catalog";

import { CodeXml, Gamepad2, SplitSquareHorizontal } from "lucide-react";
import { guide } from "../../data/guide";
import { UnsupportedExample } from "./UnsupportedExample";
import { describe } from "../../data/lessonHelp";
import { Range } from "../editor/Range";
import { numericFields, withNumbers } from "../../utils/numeric";
import { Palette, RotateCcw } from "lucide-react";
import { useState, useRef, useLayoutEffect } from "react";
import {
  CircleCheck,
  ChevronLeft,
  ChevronRight,
  Search,
  ArrowRight,
  Braces,
  BookOpen,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Preview } from "../editor/Preview";
import { Copy } from "../editor/Copy";
import { trainingId, buildLesson, codeFor } from "../../utils/lesson";
import { optionsFor } from "../../utils/lessonOptions";
import { valueGroups } from "../../utils/valueInfo";
import { ValueBook } from "./ValueBook";
import { ValueArt, canDraw } from "../catalog/ValueArt";

function ValueMark({ a, v }) {
  if (a.n === "display")
    return (
      <span aria-hidden className={"value-mark vm-" + v.replaceAll(" ", "-")}>
        <i />
        <i />
        <i />
        <i />
      </span>
    );
  if (CSS.supports("color", v) && a.n.includes("color"))
    return <span className="value-mark paint" style={{ backgroundColor: v }} />;
  if (a.n === "border-radius")
    return <span className="value-mark shape" style={{ borderRadius: v }} />;
  if (canDraw(a, v))
    return (
      <span className="value-live" aria-hidden>
        <ValueArt a={a} v={v} />
      </span>
    );
  return (
    <span className="value-mark">
      <Braces />
    </span>
  );
}

const still = () => () => {};
function MeasuredExample({
  lesson,
  before,
  overlay,
  onPick,
  device,
  changeRule,
  active,
  showA,
  split,
}) {
  const [info, report] = useState({});
  const pick = useRef(onPick);
  pick.current = onPick;
  const [compact, fold] = useState(false);
  const frame = useRef(null);
  function transition() {
    const doc = frame.current;
    const update = () => doc.querySelector(".stage").classList.toggle("moved");
    if (doc?.startViewTransition) doc.startViewTransition(update);
    else if (doc) update();
  }
  const [result, setResult] = useState("");
  const [edge, slide] = useState(50);
  const { key, sel } = lesson.primary;
  function inspect(doc) {
    frame.current = doc;
    const [target, pseudo] = sel.split("::");
    const box = doc?.querySelector(target);
    if (!box) return;
    const declaration =
      doc.styleSheets[doc.styleSheets.length - 1]?.cssRules[0]?.style;
    const read = () =>
      doc.defaultView
        .getComputedStyle(box, pseudo ? "::" + pseudo : null)
        .getPropertyValue(key);
    function measureStyle() {
      const computed = read();
      const compare =
        !before &&
        computed &&
        computed.length < 60 &&
        declaration &&
        !/^(animation|transition|scroll|view-|timeline|offset)/.test(key);
      let original;
      if (compare) {
        const saved = declaration.cssText;
        declaration.removeProperty(key);
        original = read();
        declaration.cssText = saved;
      }
      const size = box.getBoundingClientRect();
      const measure =
        Math.round(size.width) + " × " + Math.round(size.height) + " px";
      setResult(
        computed && computed.length < 116
          ? key +
              ": " +
              (original && original !== computed ? original + " → " : "") +
              computed +
              (original === computed ? " · совпадает с базой" : "")
          : "Размер на экране · " + measure,
      );
    }
    measureStyle();
    const win = doc.defaultView;
    win.addEventListener("resize", measureStyle);
    const dispose = inspectBox(
      box,
      doc,
      overlay,
      (t) => pick.current(t),
      report,
    );
    return () => {
      dispose();
      win.removeEventListener("resize", measureStyle);
    };
  }
  return (
    <>
      <div
        className={
          "lab-stage" +
          (compact ? " compact" : "") +
          (lesson.a.n === "display" ? " layout" : "")
        }
      >
        <div
          className={split ? "curtain" : ""}
          style={{ width: device || "100%", "--edge": edge + "%" }}
        >
          <Preview
            key={String(overlay)}
            title="Пример значения"
            html={lesson.html}
            baseStyle={lesson.base}
            style={codeFor(lesson, lesson.active, before)}
            inspectLesson={inspect}
            glide={
              !overlay &&
              !/^(transform|translate|rotate|scale|offset|animation|transition|perspective|view-)/.test(
                key,
              )
            }
          />
          {split && (
            <>
              <div className="curtain-old" aria-hidden="true">
                <Preview
                  title="Без свойства"
                  html={lesson.html}
                  baseStyle={lesson.base}
                  style={codeFor(lesson, lesson.active, true)}
                  inspectLesson={still}
                />
              </div>
              <span className="curtain-tag left">Без свойства</span>
              <span className="curtain-tag right">{key}</span>
              <input
                type="range"
                min="0"
                max="100"
                value={edge}
                aria-label="Граница между «без свойства» и «со свойством»"
                onChange={(e) => slide(+e.target.value)}
              />
            </>
          )}
        </div>
      </div>
      <div className="lab-measures">
        {info.size && <span>{info.size} px</span>}
        {info.gap != null && <span>Интервал {info.gap} px</span>}
        {overlay && <span>Родитель {info.parent} px</span>}
        <button onClick={() => fold(!compact)}>
          {compact ? "Развернуть" : "Свернуть"}
        </button>
      </div>
      {overlay && (
        <div className="lab-key">
          <span>margin</span>
          <span>border</span>
          <span>padding</span>
        </div>
      )}
      {!before &&
        !showA &&
        info.axis &&
        info.justify === "space-between" &&
        info.gap != null &&
        active["justify-content"] && (
          <div className="lab-note">
            При space-between свободное место добавляется к gap.{" "}
            <button onClick={() => changeRule("justify-content", "flex-start")}>
              Показать с flex-start
            </button>
          </div>
        )}
      {info.lines && active["align-content"] && (
        <div className="lab-note">
          Для align-content разрешите перенос строк и оставьте место по
          поперечной оси.
        </div>
      )}
      {info.position === "sticky" &&
        info.top === "auto" &&
        info.bottom === "auto" && (
          <div className="lab-note">
            Для прилипания по вертикали укажите top или bottom.
          </div>
        )}
      {key === "text-overflow" && !info.overflow && (
        <div className="lab-note">
          Текст помещается целиком. Уменьшите ширину строки.
        </div>
      )}
      {key.startsWith("view-transition") && (
        <button className="chip" onClick={transition}>
          Запустить переход
        </button>
      )}
      {result.includes("совпадает с базой") && (
        <small className="dim">
          В этом состоянии браузер уже вычисляет такое же значение. Выберите
          другой вариант для сравнения.
        </small>
      )}
      {result && (
        <div className="measurement">
          <small>{before ? "Без объявления" : "В браузере"}</small>
          <code>{result}</code>
        </div>
      )}
    </>
  );
}
export function ValuePicker({ a, initial, focus, setting, raw }) {
  const { done } = useApp();
  const { main, all } = optionsFor(a);
  const groups = valueGroups(a);

  const [storageError, setError] = useState(false);
  const [choice, choose] = useState(
    initial || (a.n === "border-radius" ? "24px" : all[0]),
  );
  const [more, toggleMore] = useState(false);
  const [q, search] = useState("");
  const [folded, fold] = useState({});
  const [before, compare] = useState(false);
  const [split, part] = useState(false);
  const visible = all.filter((v) =>
    v.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const value = visible.includes(choice) ? choice : visible[0];
  const display = a.n === "display";
  const list = useRef(null);
  useLayoutEffect(() => {
    const container = list.current;
    const selected = container.querySelector('[aria-pressed="true"]');
    if (!selected) return;
    if (container.scrollWidth > container.clientWidth) {
      const x =
        selected.getBoundingClientRect().left -
        container.getBoundingClientRect().left;
      if (x < 0 || x + selected.offsetWidth > container.clientWidth)
        container.scrollLeft += x;
    }
    const top =
      selected.getBoundingClientRect().top -
      container.getBoundingClientRect().top;
    if (top < 0 || top + selected.offsetHeight > container.clientHeight)
      container.scrollTop += top;
  }, [value, q]);
  const lab = useExperiment(a, value, initial, raw, focus, setting);
  const { session } = lab;
  const [overlay, scan] = useState(false),
    [pin, setPin] = useState(null),
    [showA, displayA] = useState(false);
  const [game, openGame] = useState(() =>
    new URLSearchParams(location.hash.split("?")[1]).has("game"),
  );
  const sceneWidth = session.sceneWidth || 220;
  const setSceneWidth = (sceneWidth) => update({ sceneWidth });
  const lastCss = useRef("");
  const lesson = value && buildLesson(a, value);
  const entries = lesson ? settingsFor(lesson) : [];
  const focusKey = entries.some((e) => e.key === focus) ? focus : null;
  const initialRules = lesson
    ? startRules(lesson, entries, focusKey, setting)
    : {};

  const defaultCount =
    lesson?.kind === "grid"
      ? 6
      : ["flex-wrap", "flex-flow", "align-content", "row-gap"].includes(
            focusKey,
          )
        ? 5
        : 3;
  const {
    edits = {},
    paint,
    rules = initialRules,
    count = defaultCount,
  } = session;
  const controls =
    lesson?.supported && !paint ? numericFields(lesson.primary.key, value) : [];
  const { current, active, example, edited } = renderExperiment(
    lesson,
    entries,
    session,
    rules,
    count,
  );
  const css = lesson && codeFor(example, active, before);
  const shared = value
    ? snapshot(a, value, {
        ...session,
        rules,
        count,
        mode: lab.mode,
        tab:
          session.tab ||
          (entries.some((e) => e.key === focusKey && e.sel !== ".box")
            ? "item"
            : "box"),
      })
    : "";
  const visibleExample = showA && pin ? pin : example;
  function update(patch) {
    lab.commit(patch);
    compare(false);
    displayA(false);
  }
  function openEditor() {
    const id = "workshop-" + a.id + "-" + Date.now();
    try {
      localStorage.setItem(
        "atlas-file-" + id,
        JSON.stringify(
          showA && pin
            ? [pin.css, pin.html, pin.base]
            : [css, example.html, example.base],
        ),
      );
      location.hash = "#/play?draft=" + encodeURIComponent(id);
    } catch {
      setError(true);
    }
  }
  function changeRule(k, v) {
    const next = updateRules(rules, k, v);
    if (
      lesson.kind === "flex" &&
      v &&
      ["align-content", "row-gap"].includes(k) &&
      !next["flex-wrap"]
    )
      next["flex-wrap"] = "wrap";
    if (
      a.n === "position" &&
      v &&
      ["top", "bottom", "left", "right"].includes(k)
    )
      delete next[
        { top: "bottom", bottom: "top", left: "right", right: "left" }[k]
      ];
    const wrapping =
      lesson.kind === "flex" &&
      ["wrap", "wrap-reverse"].includes(next["flex-wrap"]);
    update({
      rules: next,
      chosen: k,
      last: { ...session.last, [k]: v || rules[k] },
      ...(wrapping &&
      count < 5 &&
      ["flex-wrap", "flex-flow", "align-content"].includes(k)
        ? { count: 5 }
        : {}),
    });
  }
  function adjust(edits) {
    update({ edits, paint: null });
  }
  const hasPanel = entries.length > 0;
  const palette = lesson?.supported && colorKey(a.n);
  const studio = [
    "background",
    "background-image",
    "background-color",
    "box-shadow",
    "border-radius",
  ].includes(a.n);
  function resetNumbers() {
    update({ edits: {}, paint: null, inks: {} });
    compare(false);
  }
  const finished = (v) => done.includes(trainingId(a, v));
  function pick(v) {
    if (display) {
      toggleMore(false);
      search("");
    }
    displayA(false);
    choose(v);
    compare(false);
  }
  const previous = useRef("");
  if (css && css !== lastCss.current) {
    previous.current = lastCss.current;
    lastCss.current = css;
  }
  function step(by) {
    pick(all[(all.indexOf(value) + by + all.length) % all.length]);
  }
  function open(g) {
    return q || g.values.includes(value) || (folded[g.id] ?? g.id === "basic");
  }
  function show(v) {
    search("");
    pick(v);
    document.querySelector(".explore")?.scrollIntoView({ block: "start" });
  }
  function option(v) {
    return (
      <button key={v} aria-pressed={value === v} onClick={() => pick(v)}>
        <ValueMark a={a} v={v} />
        <code>{v}</code>
        {finished(v) && (
          <CircleCheck className="solved" aria-label="Пройдено" />
        )}
      </button>
    );
  }
  return (
    <>
      <section
        className={
          "explore" +
          (hasPanel ? " with-rules" : "") +
          (display ? " displays" : "")
        }
      >
        {a.n === "display" && (
          <div className="mode-bar" aria-label="Быстрый выбор display">
            {modes
              .filter((v) => main.includes(v))
              .map((v) => (
                <button
                  key={v}
                  aria-pressed={value === v}
                  onClick={() => {
                    search("");
                    pick(v);
                  }}
                >
                  <ValueMark a={a} v={v} />
                  {v}
                </button>
              ))}
            <button
              aria-expanded={more}
              onClick={() => {
                search("");
                toggleMore(!more);
              }}
            >
              {more
                ? "Скрыть"
                : modes.includes(value)
                  ? "Ещё " + (all.length - modes.length)
                  : value || "Все"}
            </button>
          </div>
        )}
        <aside className="panel" hidden={display && !more}>
          <h2>
            Значения{" "}
            <span title="Пройдено заданий">
              {all.filter(finished).length} / {all.length}
            </span>
          </h2>
          <label className="control">
            <Search />
            <input
              type="search"
              placeholder="Найти значение"
              aria-label="Найти значение"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                compare(false);
              }}
            />
          </label>
          <div ref={list} className="value-list" key={q}>
            {groups.map((g) => {
              const items = g.values.filter((v) => visible.includes(v));
              if (!items.length) return null;
              return (
                <details className="value-group" key={g.id} open={!!open(g)}>
                  <summary
                    title={g.note}
                    onClick={(e) => {
                      e.preventDefault();
                      fold({ ...folded, [g.id]: !open(g) });
                    }}
                  >
                    <span>{g.title}</span>
                    {items.length}
                  </summary>
                  {items.map(option)}
                </details>
              );
            })}
          </div>
        </aside>
        {!lesson ? (
          <div className="panel empty-value">
            <p>Нет подходящих значений</p>
            <button
              className="btn"
              onClick={() => {
                search("");
                compare(false);
              }}
            >
              Очистить поиск
            </button>
          </div>
        ) : (
          <section className="panel experiment">
            <div className="row">
              <code>
                {lesson.primary.key}: <em>{current}</em>;
              </code>
              <span className="value-step">
                <button
                  type="button"
                  className="icon"
                  title="Предыдущее значение"
                  aria-label="Предыдущее значение"
                  onClick={() => step(-1)}
                >
                  <ChevronLeft />
                </button>
                <button
                  type="button"
                  className="icon"
                  title="Следующее значение"
                  aria-label="Следующее значение"
                  onClick={() => step(1)}
                >
                  <ChevronRight />
                </button>
                <Copy text={lesson.primary.key + ": " + current + ";"} />
              </span>
            </div>
            <p aria-live="polite">
              {paint
                ? "Выбран цвет " + paint + ". " + a.desc + "."
                : edited
                  ? describe(a, current)
                  : lesson.primary.help}
            </p>
            {palette && (
              <PaintPicker
                key={value}
                name={a.n}
                value={current}
                change={(paint) => update({ paint })}
              />
            )}
            {/shadow|background|border$|outline$/.test(a.n) &&
              !paint &&
              value.match(/#[0-9a-f]{6}/i) && (
                <div className="ink-row">
                  {[...value.matchAll(/#[0-9a-f]{6}/gi)].map((match, i) => {
                    const offset = match.index,
                      ink = match[0];
                    return (
                      <label key={offset}>
                        <input
                          type="color"
                          value={session.inks?.[offset] || ink}
                          onChange={(e) =>
                            update({
                              inks: {
                                ...session.inks,
                                [offset]: e.target.value,
                              },
                            })
                          }
                        />{" "}
                        Цвет {i + 1}
                      </label>
                    );
                  })}
                </div>
              )}
            {a.n === "text-overflow" && (
              <Range
                label="Ширина строки"
                min={120}
                max={420}
                value={sceneWidth}
                unit="px"
                onChange={setSceneWidth}
              />
            )}
            {controls.length > 0 && (
              <div className="ranges adjust">
                {controls.map(({ index, ...field }) => (
                  <Range
                    key={index}
                    {...field}
                    value={
                      edits[index] !== undefined
                        ? parseFloat(edits[index])
                        : field.value
                    }
                    onChange={(num) => {
                      const next = { ...edits, [index]: num + field.unit };
                      if (
                        CSS.supports(
                          lesson.primary.key,
                          withNumbers(value, next),
                        )
                      ) {
                        adjust(next);
                        compare(false);
                      }
                    }}
                  />
                ))}
                {edited && (
                  <button className="chip" onClick={resetNumbers}>
                    <RotateCcw />
                    Вернуть {value}
                  </button>
                )}
              </div>
            )}
            {lesson.supported ? (
              <>
                <div className="row compare">
                  <button
                    aria-pressed={!before && !split}
                    onClick={() => {
                      part(false);
                      compare(false);
                    }}
                  >
                    Свойство включено
                  </button>
                  <button
                    aria-pressed={before && !split}
                    onClick={() => {
                      part(false);
                      displayA(false);
                      compare(true);
                    }}
                  >
                    Без свойства
                  </button>
                  <button
                    aria-pressed={split}
                    onClick={() => {
                      part(!split);
                      compare(false);
                    }}
                  >
                    <SplitSquareHorizontal />
                    Шторка
                  </button>
                  <button
                    className="lab-game"
                    aria-label="Мини-игры"
                    onClick={() => openGame(true)}
                  >
                    <Gamepad2 />
                    <span>Мини-игры</span>
                  </button>
                </div>
                {pin && (
                  <div className="lab-ab">
                    <button
                      aria-pressed={showA}
                      onClick={() => {
                        displayA(true);
                        compare(false);
                      }}
                    >
                      A · {pin.primary.val}
                    </button>
                    <button
                      aria-pressed={!showA}
                      onClick={() => displayA(false)}
                    >
                      B · {current}
                    </button>
                  </div>
                )}
                <MeasuredExample
                  lesson={visibleExample}
                  before={before}
                  overlay={overlay}
                  showA={showA}
                  split={split && !before}
                  device={session.device}
                  active={rules}
                  changeRule={changeRule}
                  onPick={(tab) => {
                    if (display && entries.some((e) => e.sel !== ".box"))
                      update({ tab });
                  }}
                />
                <LabTools
                  key={showA ? "saved:" + pin?.v : value}
                  lab={{ ...lab, share: showA && pin ? pin.share : shared }}
                  example={visibleExample}
                  update={update}
                  css={css}
                  overlay={overlay}
                  scan={scan}
                  pin={pin}
                  setPin={(p) => {
                    setPin(
                      p
                        ? { ...p, share: shared, css: codeFor(example, active) }
                        : null,
                    );
                    displayA(false);
                    compare(false);
                  }}
                  game={game}
                  openGame={openGame}
                />

                {lesson.note && <p>{lesson.note}</p>}
                {display &&
                  lesson.kind === "flex" &&
                  rules["align-content"] &&
                  !/wrap/.test(
                    (rules["flex-wrap"] || rules["flex-flow"] || "").replace(
                      "nowrap",
                      "",
                    ),
                  ) && (
                    <p className="hint">
                      Для align-content включите перенос строк через flex-wrap.
                    </p>
                  )}
                {lesson.supported && (
                  <div className="live-code">
                    <div className="row">
                      <strong>CSS</strong>
                      <span className="grow" />
                      <button onClick={openEditor}>
                        <CodeXml />В редактор
                      </button>
                      <Copy text={showA && pin ? pin.css : css} />
                    </div>
                    <Difference
                      css={showA && pin ? pin.css : css}
                      previous={
                        pin?.css ||
                        (previous.current?.includes(a.n + ": " + current + ";")
                          ? previous.current
                          : css)
                      }
                    />
                    {storageError && (
                      <small>
                        Не удалось сохранить копию. Скопируйте код кнопкой выше.
                      </small>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="row compare">
                  <button
                    className="lab-game"
                    aria-label="Мини-игры"
                    onClick={() => openGame(true)}
                  >
                    <Gamepad2 />
                    Мини-игры
                  </button>
                </div>
                {game && (
                  <Arcade lesson={lesson} close={() => openGame(false)} />
                )}
                <UnsupportedExample lesson={lesson} />
              </>
            )}
            <ValueActions key={value} lesson={lesson} />
            <details className="field-guide">
              <summary>Когда применять и что проверить</summary>
              <p>{guide[a.n] || guide[a.cat] || guide["Другое"]}</p>
              {active.map(({ key, val, help }) => (
                <p key={key}>
                  <code>
                    {key}: {val}
                  </code>{" "}
                  — {help}
                </p>
              ))}
              <p>
                Выберите «Без свойства» и сравните результат. Если разницы нет,
                проверьте начальное значение, наследование и размер контейнера.
              </p>
            </details>
            <div className="row experiment-foot">
              <a
                className="btn primary"

                href={shared.replace("?preview=", "?value=")}
              >
                {edited
                  ? "Урок по исходному значению"
                  : lesson.supported
                    ? "Урок и практика"
                    : "Разбор и тест"}{" "}
                <ArrowRight />
              </a>
              {studio && (
                <a
                  className="chip"
                  href={
                    "#/play?mode=" +
                    (a.n === "box-shadow" ? "shadow" : "gradient")
                  }
                >
                  <Palette />
                  Градиенты и тени
                </a>
              )}
              <details>
                <summary>
                  <BookOpen /> HTML и базовые стили
                </summary>

                <small>Базовые стили CSS</small>
                <pre>{visibleExample.base}</pre>
                <small>Разметка HTML</small>
                <pre>{visibleExample.html}</pre>
              </details>
            </div>
          </section>
        )}
        {hasPanel && (
          <Inspector
            key={value}
            lesson={lesson}
            session={session}
            update={update}
            mode={lab.mode}
            entries={entries}
            last={session.last}
            rules={rules}
            focus={focusKey}
            count={count}
            setCount={(count) => update({ count })}
            change={changeRule}
            reset={() => {
              update({
                rules: initialRules,
                chosen: focusKey || "",
                sceneWidth: 220,
                preset: -1,
                tab: "box",
                last: {},
                inks: {},
                paint: null,
                edits: {},
                count: defaultCount,
              });
            }}
          />
        )}
      </section>
      <ValueBook a={a} current={value} pick={show} />
    </>
  );
}
