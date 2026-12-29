import { ValueScene } from "./ValueScene";
import { codeFor } from "../../utils/lesson";

const equivalents = {
  "box-align": "align-items",
  "box-pack": "justify-content",
  "box-orient": "flex-direction",
  "box-ordinal-group": "order",
  "box-flex": "flex-grow",
  "-ms-user-select": "user-select",
  "-moz-appearance": "appearance",
  "-ms-grid-columns": "grid-template-columns",
  "-ms-grid-rows": "grid-template-rows",
  "line-clamp": "-webkit-line-clamp",
  "-moz-outline-radius": "border-radius",
  "-ms-hyphenate-limit-chars": "hyphenate-limit-chars",
  "stroke-color": "stroke",
  "font-width": "font-stretch",
  "-ms-high-contrast-adjust": "forced-color-adjust",
  "-webkit-mask-repeat-x": "mask-repeat",
  "-webkit-mask-repeat-y": "mask-repeat",
};
export function UnsupportedExample({ lesson }) {
  const { primary, a, v } = lesson;
  const alternative = equivalents[a.n];
  const css = codeFor(lesson, []);
  return (
    <div className="unsupported">
      <p>
        Этот браузер пропускает{" "}
        <code>
          {primary.key}: {v}
        </code>
        . Ниже показана схема для изучения свойства.
      </p>
      <ValueScene lesson={lesson} hint={false} />
      <pre>{css}</pre>
      {alternative && (
        <p>
          Для похожей задачи изучите{" "}
          <a className="crumb" href={"#/article/properties~" + alternative}>
            {alternative}
          </a>
          . Синтаксис может отличаться.
        </p>
      )}
    </div>
  );
}
