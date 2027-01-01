import { tr } from "../../utils/lang.js";
import { useState } from "react";
import { Check, Undo2, Wrench } from "lucide-react";
import { Mini } from "../editor/Mini.jsx";

const whole = (code) => /^<[\s\S]*>$/.test(code.trim());
// Показываем результат, только если на экране есть на что посмотреть.
function visible(code) {
  if (
    !whole(code) ||
    /<(html|head|body|title|meta|link|script|!--)/i.test(code)
  )
    return false;
  const { body } = new DOMParser().parseFromString(code, "text/html");
  return !!(
    body.textContent.trim() || body.querySelector("img,input,textarea")
  );
}
// Общие начало и конец строк: подсвечиваем только то, что изменилось.
function split(a, b) {
  let from = 0;
  while (from < a.length && a[from] === b[from]) from++;
  let end = 0;
  while (
    end < Math.min(a.length, b.length) - from &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  )
    end++;
  // Не разрываем скобки тега.
  if (b[from - 1] === "<") from--;
  if (b[b.length - end] === ">") end--;
  return [
    b.slice(0, from),
    b.slice(from, b.length - end),
    b.slice(b.length - end),
  ];
}
export function Mistake({ bad: [bad, good, why] }) {
  const [fixed, fix] = useState(false);
  const [start, changed, end] = fixed ? split(bad, good) : split(good, bad);
  const show = visible(bad) && visible(good);
  return (
    <section className={"fix-it panel" + (fixed ? " fixed" : "")}>
      <div className="fix-head">
        <h2>{fixed ? tr("Так правильно") : tr("Найдите ошибку")}</h2>
        <button
          type="button"
          className={"btn" + (fixed ? "" : " primary")}
          onClick={() => fix(!fixed)}
        >
          {fixed ? <Undo2 /> : <Wrench />}
          {fixed ? tr("Вернуть ошибку") : tr("Починить")}
        </button>
      </div>
      <div className={"fix-body" + (show ? " two" : "")}>
        <pre aria-live="polite">
          {start}
          <mark key={String(fixed)}>{changed}</mark>
          {end}
        </pre>
        {show && (
          <Mini
            key={String(fixed)}
            html={(fixed ? good : bad).replaceAll("…", "#")}
            title={fixed ? "После исправления" : "С ошибкой"}
          />
        )}
      </div>
      <p>
        {fixed ? (
          <>
            <Check />
            {why}
          </>
        ) : (
          tr("Посмотрите на выделенное место и подумайте, что здесь не так.")
        )}
      </p>
    </section>
  );
}
