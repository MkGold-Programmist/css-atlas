import { useMemo, useState } from "react";
import { ArrowRight, Check, Delete, Lightbulb } from "lucide-react";
import { selectorLevels } from "../../data/selectors.js";
import { shuffle } from "../../data/deck.js";
import { useLocal } from "../../hooks/useLocal.js";
import { Preview } from "../editor/Preview.jsx";
import { tagBase } from "../editor/Mini.jsx";
import { tr } from "../../utils/lang.js";

const look =
  "i{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:10px;background:#e4dbff;font-style:normal}li,p,h2{margin:10px 0;width:fit-content;min-width:90px}.card,.menu{padding:10px 16px;border-radius:12px;background:#fff}";
const catches = (html, selector) => {
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return [...doc.body.querySelectorAll("*")].map((el) =>
      el.matches(selector),
    );
  } catch {
    return null;
  }
};
// Плитка-пробел без подписи выглядела бы пустой.
const face = (part) => (part === " " ? "пробел" : part.trim());
function Level({ level, at, done, win, next }) {
  const [tiles] = useState(() =>
      shuffle([...new Set([...level.parts, ...level.extra])]),
    ),
    [mine, put] = useState([]),
    [hint, tip] = useState(false);
  const text = mine.join("");
  const [goal, got] = useMemo(
    () => [
      catches(level.html, level.answer),
      text.trim() ? catches(level.html, text) : [],
    ],
    [level, text],
  );
  const right = !!got?.length && got.every((x, i) => x === goal[i]);
  const extra = got?.filter((x, i) => x && !goal[i]).length,
    missed = goal.filter((x, i) => x && !got?.[i]).length;
  function add(part) {
    const now = [...mine, part];
    put(now);
    const hit = catches(level.html, now.join(""));
    if (hit?.every((x, i) => x === goal[i])) win(at);
  }
  return (
    <div className="selector-body">
      <section className="panel">
        <div className="paneltop">Выберите то, что обведено пунктиром</div>
        <Preview
          title="Что выбрано"
          html={level.html}
          baseStyle={tagBase + look}
          style={
            level.answer +
            "{outline:3px dashed #2aa884;outline-offset:3px}" +
            (got?.length && text.trim()
              ? "\n" + text + "{background:#ffd0df!important}"
              : "")
          }
        />
        <pre>{level.html}</pre>
      </section>
      <section className="panel selector-build">
        <div className={"selector-line" + (right ? " right" : "")}>
          <output aria-label="Ваш селектор">{text || "…"}</output>
          <button
            type="button"
            className="icon"
            aria-label="Убрать последнюю плитку"
            title="Убрать последнюю плитку"
            disabled={!mine.length}
            onClick={() => put(mine.slice(0, -1))}
          >
            <Delete />
          </button>
        </div>
        <div className="tiles" role="group" aria-label="Плитки">
          {tiles.map((part) => (
            <button
              type="button"
              key={part}
              disabled={right || mine.length > 5}
              onClick={() => add(part)}
            >
              {face(part)}
            </button>
          ))}
        </div>
        <p role="status" className={right ? "good" : ""}>
          {right ? (
            <>
              <Check />
              {level.why}
            </>
          ) : !text.trim() ? (
            "Нажимайте плитки по порядку. Розовым зальётся то, что выбрано."
          ) : !got ? (
            "Такой селектор пока не закончен."
          ) : (
            [missed && "не хватает: " + missed, extra && "лишних: " + extra]
              .filter(Boolean)
              .join(", ")
              .replace(/^./, (c) => c.toUpperCase()) + "."
          )}
        </p>
        {right ? (
          <button
            type="button"
            className="btn primary"
            autoFocus
            onClick={next}
          >
            {at + 1 < selectorLevels.length ? tr("Дальше") : "К началу"}
            <ArrowRight />
          </button>
        ) : (
          <button type="button" className="chip" onClick={() => tip(!hint)}>
            <Lightbulb />
            {hint ? level.why : tr("Подсказка")}
          </button>
        )}
        {done && !right && <small>Этот уровень вы уже проходили.</small>}
      </section>
    </div>
  );
}
export function SelectorGame() {
  const [done, save] = useLocal("atlas-selectors", []);
  const [at, go] = useState(() => {
    const first = selectorLevels.findIndex((_, i) => !done.includes(i));
    return Math.max(0, first);
  });
  const level = selectorLevels[at];
  return (
    <section className="selector-game">
      <ol className="match-levels" aria-label="Уровни">
        {selectorLevels.map((x, i) => (
          <li key={x.title}>
            <button
              type="button"
              className={done.includes(i) ? "done" : ""}
              aria-current={i === at ? "step" : undefined}
              aria-label={"Уровень " + (i + 1) + ": " + x.title}
              title={x.title}
              onClick={() => go(i)}
            >
              {done.includes(i) ? <Check /> : i + 1}
            </button>
          </li>
        ))}
      </ol>
      <h2>
        {at + 1}. {level.title}
      </h2>
      <Level
        key={at}
        at={at}
        level={level}
        done={done.includes(at)}
        win={(i) => save((old) => (old.includes(i) ? old : [...old, i]))}
        next={() => go((at + 1) % selectorLevels.length)}
      />
    </section>
  );
}
