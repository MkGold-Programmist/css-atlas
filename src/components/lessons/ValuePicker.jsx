import { useState } from "react";
import {
  CircleCheck,
  Search,
  ChevronDown,
  Braces,
  BookOpen,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { describe } from "../../data/lessonHelp";
import { lessonLink, trainingId } from "../../utils/lesson";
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
export function ValuePicker({ a }) {
  const { done } = useApp();
  const { main, globals, supported } = optionsFor(a);
  const [all, expand] = useState(false);
  const [q, search] = useState("");
  const choices = main.length ? main : globals;
  const finished = (v) => done.includes(trainingId(a, v));
  const visible = choices.filter((v) =>
    v.toLowerCase().includes(q.toLowerCase().trim()),
  );
  const card = (v) => (
    <a
      className={"choice " + (finished(v) ? "complete" : "")}
      key={v}
      href={lessonLink(a, v)}
    >
      <span className="choice-head">
        <ValueMark a={a} v={v} />
        <code>{v}</code>
        {finished(v) && (
          <CircleCheck className="solved" aria-label="Пройдено" />
        )}
      </span>
      <span className="choice-help">{describe(a, v)}</span>
    </a>
  );
  return (
    <section className="picker">
      {!supported && (
        <p className="notice">
          Браузер не распознаёт это свойство. Для выбранного значения доступен
          разбор записи и мини-тест.
        </p>
      )}
      <div className="picker-head">
        <h2>
          Выберите значение{" "}
          <span>
            {choices.filter(finished).length} / {choices.length}
          </span>
        </h2>
        {choices.length > 8 && (
          <label className="control row">
            <Search />
            <input
              type="search"
              placeholder="Найти значение"
              aria-label="Найти значение"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        )}
      </div>
      <p>
        Откройте значение, чтобы разобрать код и потренироваться. Для чисел,
        цветов и функций приведены примеры.
      </p>
      <div className="choices">
        {visible.slice(0, all || q ? undefined : 9).map(card)}
      </div>
      {!visible.length && (
        <p>
          Нет совпадений.{" "}
          <button className="chip" onClick={() => search("")}>
            Очистить поиск
          </button>
        </p>
      )}
      {choices.length > 9 && !q && (
        <button
          className="btn expand-values"
          onClick={() => expand(!all)}
          aria-expanded={all}
        >
          {all ? "Свернуть" : "Показать ещё " + (choices.length - 9)}{" "}
          <ChevronDown />
        </button>
      )}
      {main.length > 0 && (
        <details
          className="value-global"
          open={
            q.trim() && globals.some((v) => v.includes(q.trim()))
              ? true
              : undefined
          }
        >
          <summary>Общие значения CSS</summary>
          <div className="choices">{globals.map(card)}</div>
        </details>
      )}
    </section>
  );
}
