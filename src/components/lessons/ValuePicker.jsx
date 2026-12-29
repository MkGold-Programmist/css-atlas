import { guide } from "../../data/guide";
import { UnsupportedExample } from "./UnsupportedExample";
import { describe } from "../../data/lessonHelp";
import { Range } from "../editor/Range";
import { numericFields, withNumbers } from "../../utils/numeric";
import { Palette, RotateCcw } from "lucide-react";
import { useState, useRef, useLayoutEffect } from "react";
import {
  CircleCheck,
  Search,
  ArrowRight,
  Braces,
  BookOpen,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Preview } from "../editor/Preview";
import { Copy } from "../editor/Copy";
import {
  lessonLink,
  trainingId,
  buildLesson,
  codeFor,
} from "../../utils/lesson";
import { optionsFor } from "../../utils/lessonOptions";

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
  return (
    <span className="value-mark">
      <Braces />
    </span>
  );
}

function MeasuredExample({ lesson, before }) {
  const frame = useRef(null);
  function transition() {
    const doc = frame.current;
    const update = () => doc.querySelector(".stage").classList.toggle("moved");
    if (doc?.startViewTransition) doc.startViewTransition(update);
    else if (doc) update();
  }
  const [result, setResult] = useState("");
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
    return () => win.removeEventListener("resize", measureStyle);
  }
  return (
    <>
      <Preview
        title="Пример значения"
        html={lesson.html}
        baseStyle={lesson.base}
        style={codeFor(lesson, lesson.active, before)}
        inspectLesson={inspect}
      />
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
export function ValuePicker({ a, initial }) {
  const { done } = useApp();
  const { main, globals, all } = optionsFor(a);
  const [choice, choose] = useState(
    initial || (a.n === "border-radius" ? "24px" : all[0]),
  );
  const [q, search] = useState("");
  const [before, compare] = useState(false);
  const visible = all.filter((v) =>
    v.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const value = visible.includes(choice) ? choice : visible[0];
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
  const [sceneWidth, setSceneWidth] = useState(220);
  const [edits, adjust] = useState({});
  const lesson = value && buildLesson(a, value);
  const controls = lesson?.supported
    ? numericFields(lesson.primary.key, value)
    : [];
  const current = lesson && withNumbers(value, edits);
  const edited = current !== value;
  const example = lesson && {
    ...lesson,
    primary: { ...lesson.primary, val: current },
    base:
      a.n === "text-overflow"
        ? lesson.base + " .box{width:" + sceneWidth + "px;max-width:100%}"
        : lesson.base,
  };
  const studio = [
    "background",
    "background-image",
    "background-color",
    "box-shadow",
    "border-radius",
  ].includes(a.n);
  function resetNumbers() {
    adjust({});
    compare(false);
  }
  const finished = (v) => done.includes(trainingId(a, v));
  function pick(v) {
    choose(v);
    resetNumbers();
    history.replaceState(
      history.state,
      "",
      location.hash.split("?")[0] + "?preview=" + encodeURIComponent(v),
    );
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
    <section className="explore">
      <aside className="panel">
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
              resetNumbers();
            }}
          />
        </label>
        <div ref={list} className="value-list" key={q}>
          {main.filter((v) => visible.includes(v)).map(option)}
          {globals.some((v) => visible.includes(v)) && (
            <small>Общие значения CSS</small>
          )}
          {globals.filter((v) => visible.includes(v)).map(option)}
        </div>
      </aside>
      {!lesson ? (
        <div className="panel empty-value">
          <p>Нет подходящих значений</p>
          <button
            className="btn"
            onClick={() => {
              search("");
              resetNumbers();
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
            <Copy text={lesson.primary.key + ": " + current + ";"} />
          </div>
          <p aria-live="polite">
            {edited ? describe(a, current) : lesson.primary.help}
          </p>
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
                      CSS.supports(lesson.primary.key, withNumbers(value, next))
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
                <button aria-pressed={!before} onClick={() => compare(false)}>
                  Свойство включено
                </button>
                <button aria-pressed={before} onClick={() => compare(true)}>
                  Без свойства
                </button>
              </div>
              <MeasuredExample lesson={example} before={before} />
              {lesson.note && <p>{lesson.note}</p>}
            </>
          ) : (
            <UnsupportedExample lesson={lesson} />
          )}
          <details className="field-guide">
            <summary>Когда применять и что проверить</summary>
            <p>{guide[a.n] || guide[a.cat] || guide["Другое"]}</p>
            {lesson.active.map(({ key, val, help }) => (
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

              onClick={() => pick(value)}
              href={lessonLink(a, value)}
            >
              {edited
                ? "Урок по исходному значению"
                : lesson.supported
                  ? "Редактор и практика"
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
                <BookOpen /> Код примера
              </summary>
              <pre>{codeFor(example, lesson.active)}</pre>
              <small>Базовые стили CSS</small>
              <pre>{example.base}</pre>
              <small>Разметка HTML</small>
              <pre>{lesson.html}</pre>
            </details>
          </div>
        </section>
      )}
    </section>
  );
}
