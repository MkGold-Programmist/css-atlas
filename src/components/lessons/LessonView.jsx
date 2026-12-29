import { useState } from "react";
import { restore, renderExperiment } from "../../utils/experiment";
import { settingsFor } from "../../utils/workshop";
import { codeFor } from "../../utils/lesson";
import { Preview } from "../editor/Preview";
import { Copy } from "../editor/Copy";
import { LessonWorkbench } from "./LessonWorkbench";

export function LessonView({ lesson, raw }) {
  const [showMine, show] = useState(true);
  const state = restore(lesson.a, lesson.v, raw);
  if (!state?.rules) return <LessonWorkbench lesson={lesson} />;
  const { example, active } = renderExperiment(
    lesson,
    settingsFor(lesson),
    state,
    state.rules,
    state.count || 3,
  );
  const css = codeFor(example, active);
  return (
    <>
      <div className="lab-ab">
        <button aria-pressed={showMine} onClick={() => show(true)}>
          Мой пример
        </button>
        <button aria-pressed={!showMine} onClick={() => show(false)}>
          Эталон урока
        </button>
      </div>
      {showMine ? (
        <section className="panel lab-mine">
          <div>
            <div className="row">
              <strong>CSS</strong>
              <Copy text={css} />
            </div>
            <pre>{css}</pre>
          </div>
          <div className="lab-stage">
            <div style={{ width: state.device || "100%" }}>
              <Preview
                title="Мой пример"
                html={example.html}
                baseStyle={example.base}
                style={css}
              />
            </div>
          </div>
          <details>
            <summary>Как читать мой код</summary>
            <p>
              <code>{example.primary.sel}</code> — селектор. В фигурных скобках
              перечислены стили выбранного элемента.
            </p>
            {[example.primary, ...active].map((e) => (
              <p key={e.key}>
                <code>
                  {e.sel} {e.key}: {e.val}
                </code>{" "}
                — {e.help}
              </p>
            ))}
          </details>
          <p>
            Для проверки в заданиях используется эталон урока. Настройки вашего
            примера сохранятся.
          </p>
        </section>
      ) : (
        <LessonWorkbench lesson={lesson} />
      )}
    </>
  );
}
