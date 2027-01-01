import { X } from "lucide-react";
import { Preview } from "../editor/Preview.jsx";
import { buildLesson, codeFor } from "../../utils/lesson.js";
import { describe } from "../../data/lessonHelp.js";
const still = () => () => {};
// Два или три значения рядом на одном и том же примере.
export function Compare({ a, values, drop, clear }) {
  return (
    <section className="compare-tray panel" aria-label="Сравнение значений">
      <div className="book-head">
        <h3>
          {values.length < 2 ? "Выберите ещё одно значение" : "Сравнение"}
        </h3>
        <button type="button" className="chip" onClick={clear}>
          Убрать всё
        </button>
      </div>
      <div className="compare-grid">
        {values.map((v) => {
          const lesson = buildLesson(a, v);
          return (
            <figure key={v}>
              <figcaption>
                <code>{v}</code>
                <button
                  type="button"
                  className="icon"
                  aria-label={"Убрать из сравнения: " + v}
                  onClick={() => drop(v)}
                >
                  <X />
                </button>
              </figcaption>
              {lesson.supported ? (
                <Preview
                  title={a.n + ": " + v}
                  html={lesson.html}
                  baseStyle={lesson.base}
                  style={codeFor(lesson, lesson.active)}
                  inspectLesson={still}
                />
              ) : (
                <p>Ваш браузер это значение не показывает.</p>
              )}
              <p>{describe(a, v)}</p>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
