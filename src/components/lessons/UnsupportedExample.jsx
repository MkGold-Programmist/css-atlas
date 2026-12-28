import { Preview } from "../editor/Preview";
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
  const { primary, html, base, a, v } = lesson;
  const alternative = equivalents[a.n];
  const css = codeFor(lesson, []);
  const markup =
    "<section><small>Исходный вид</small>" +
    html +
    '</section><section class="trial"><small>С объявлением</small>' +
    html +
    "</section>";
  return (
    <div className="unsupported">
      <p>
        Этот браузер пропускает{" "}
        <code>
          {primary.key}: {v}
        </code>
        . Сравните две копии элемента. Справа к исходному оформлению добавлено
        неподдерживаемое правило.
      </p>
      <Preview
        title="Проверка поддержки CSS"
        html={markup}
        baseStyle={
          base +
          " body{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:8px}body>section{width:100%;overflow:hidden;text-align:center}body>section>small{display:block;margin-bottom:10px}.stage{max-width:100%;overflow-wrap:anywhere}.box{max-width:100%}"
        }
        style={".trial " + css}
      />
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
