import { optionsFor } from "../../utils/lessonOptions";
import { buildLesson, codeFor } from "../../utils/lesson";
import { Preview } from "../editor/Preview";
import { useState } from "react";
function Miniature({ a }) {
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
export function Art({ a }) {
  const [live, show] = useState(false);
  const map = {
    "border-radius": "round",
    "box-shadow": "shadow",
    background: "gradient",
    display: "flex",
    transform: "turn",
    border: "border",
    animation: "animate",
    filter: "blur",
    opacity: "fade",
    "clip-path": "clip",
    padding: "pad",
    margin: "margin",
    "background-image": "gradient",
    "background-color": "round",
  };
  const style =
    map[a.n] ||
    {
      Типографика: "text",
      "Flexbox и Grid": "flex",
      Границы: "border",
      "Размеры и отступы": "margin",
      Эффекты: "turn",
      "Цвет и фон": "text",
      Анимации: "animate",
    }[a.cat] ||
    "symbol";
  return (
    <div
      className={"art " + style}
      aria-hidden="true"
      onMouseEnter={() => show(true)}
      onMouseLeave={() => show(false)}
    >
      {live && a.type === "properties" ? (
        <Miniature a={a} />
      ) : (
        <i>
          {style === "text" ? (
            "Aa"
          ) : style === "flex" ? (
            <>
              <b />
              <b />
              <b />
            </>
          ) : style === "symbol" ? (
            a.n
          ) : null}
        </i>
      )}
    </div>
  );
}
