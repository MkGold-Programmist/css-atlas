import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { buildLesson, codeFor } from "../../utils/lesson.js";
import { optionsFor } from "../../utils/lessonOptions.js";
import { describe } from "../../data/lessonHelp.js";
import { usedIn } from "../../data/usage.js";
import { lessonLink, articleURL } from "../../utils/routes.js";
import { Preview } from "../editor/Preview.jsx";
import { Copy } from "../editor/Copy.jsx";
import { Save } from "../common/Controls.jsx";

const still = () => () => {};
// Быстрый просмотр: значения свойства прямо поверх каталога.
export default function Peek({ a, rows, show, close }) {
  const box = useRef();
  const all = optionsFor(a).main.slice(0, 10);
  const [chosen, pick] = useState("");
  // Начинаем со значения, которое что-то меняет: ноль и none показать нечем.
  const value = all.includes(chosen)
    ? chosen
    : all.find((v) => !/^(0|none|normal|auto|static|visible)$/.test(v)) ||
      all[0];
  const lesson = value ? buildLesson(a, value) : null;
  const at = rows.indexOf(a);
  useEffect(() => {
    const before = document.activeElement;
    box.current.showModal();
    return () => before?.focus?.({ preventScroll: true });
  }, []);
  const turn = (by) => rows[at + by] && show(rows[at + by]);
  return (
    <dialog
      ref={box}
      className="peek"
      aria-label={"Быстрый просмотр: " + a.n}
      onClose={close}
      onClick={(e) => e.target === box.current && box.current.close()}
      onKeyDown={(e) => {
        if (
          e.target.closest("button, a") &&
          !["ArrowLeft", "ArrowRight"].includes(e.key)
        )
          return;
        if (e.key === "ArrowLeft") turn(-1);
        if (e.key === "ArrowRight") turn(1);
      }}
    >
      <header>
        <button
          type="button"
          className="icon"
          aria-label="Предыдущее свойство"
          disabled={at < 1}
          onClick={() => turn(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          className="icon"
          aria-label="Следующее свойство"
          disabled={at >= rows.length - 1}
          onClick={() => turn(1)}
        >
          <ChevronRight />
        </button>
        <span className="grow" />
        <Save a={a} />
        <button
          type="button"
          className="icon"
          aria-label="Закрыть просмотр"
          onClick={() => box.current.close()}
        >
          <X />
        </button>
      </header>
      <h2>{a.n}</h2>
      <p>{a.desc}.</p>
      {lesson?.supported ? (
        <div className="peek-stage">
          <Preview
            title={"Пример " + a.n}
            html={lesson.html}
            baseStyle={lesson.base}
            style={codeFor(lesson, lesson.active)}
            inspectLesson={still}
            glide
          />
        </div>
      ) : (
        <p className="notice">
          Живой пример этого свойства есть на его странице.
        </p>
      )}
      {value && (
        <>
          <div className="peek-values" role="group" aria-label="Значения">
            {all.map((v) => (
              <button
                type="button"
                key={v}
                aria-pressed={v === value}
                onPointerEnter={(e) => e.pointerType === "mouse" && pick(v)}
                onClick={() => pick(v)}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="peek-code">
            <code>
              {a.n}: <b>{value}</b>;
            </code>
            <Copy text={a.n + ": " + value + ";"} />
          </div>
          <p className="peek-text">
            {describe(a, value)}
            {usedIn(a, value) && (
              <small>Где встречается: {usedIn(a, value).toLowerCase()}</small>
            )}
          </p>
        </>
      )}
      <a
        className="btn primary"
        href={value ? lessonLink(a, value) : articleURL(a)}
        onClick={() => box.current.close()}
      >
        Открыть урок
        <ArrowRight />
      </a>
      <a
        className="peek-all"
        href={articleURL(a)}
        onClick={() => box.current.close()}
      >
        Все значения и настройки
      </a>
    </dialog>
  );
}
