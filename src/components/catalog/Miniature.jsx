import { optionsFor } from "../../utils/lessonOptions";
import { buildLesson, codeFor } from "../../utils/lesson";
import { Preview } from "../editor/Preview";

// Живой пример на карточке. Отдельный файл: нужен только после наведения.
export default function Miniature({ a }) {
  const values = optionsFor(a).main;
  const v = values.find((x) => CSS.supports(a.n, x));
  if (!v)
    return (
      <code>
        {a.n}: {values[0] || "initial"}
      </code>
    );
  const lesson = buildLesson(a, v);
  return (
    <div className="mini-scene" inert>
      <Preview
        html={lesson.html}
        style={codeFor(lesson, lesson.active)}
        baseStyle={lesson.base}
        title={a.n + " · " + v}
      />
    </div>
  );
}
