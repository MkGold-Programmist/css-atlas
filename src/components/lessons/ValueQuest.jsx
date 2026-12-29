import { useState, useLayoutEffect, useRef, useMemo } from "react";
import { X, Check, Gamepad2, RotateCcw, Lightbulb, Trophy } from "lucide-react";
import { buildLesson } from "../../utils/lesson";
import { optionsFor } from "../../utils/lessonOptions";
import { gameURL, shuffled, valueGames } from "../../utils/valueGames";
import { withNumbers } from "../../utils/numeric";
import { Preview } from "../editor/Preview";
import { Range } from "../editor/Range";
import { ValueScene } from "./ValueScene";
import { useScores } from "../../hooks/useScores";

export function ValueQuest({ lesson, close, classic, requested }) {
  const { a, v, primary } = lesson;
  const [scores, write] = useScores();
  const [attempt, replay] = useState(0);
  const steps = useMemo(() => valueGames(lesson, attempt), [lesson, attempt]);
  const [index, pick] = useState(() => {
    const asked = steps.findIndex((s) => s.id === requested);
    const pending = steps.findIndex(
      (step) => !scores.some((s) => s.id === step.id && (s.ok || s.mastered)),
    );
    return asked >= 0 ? asked : Math.max(pending, 0);
  });
  const step = steps[index],
    { field } = step;
  const [guess, choose] = useState(null),
    [result, finish] = useState(null),
    [help, hint] = useState(false);
  const [chosen, assemble] = useState([]);
  const [number, adjust] = useState(null);
  const [typed, type] = useState(null);
  const dialog = useRef(null);
  const solved = result !== null;
  const parts = step.pieces || [];
  const pieces = shuffled(
    parts.map((_, i) => i),
    step.id + attempt,
  );
  if (pieces.length && pieces.every((x, i) => x === i)) pieces.reverse();
  const target =
    field && (number ?? (field.value === field.min ? field.max : field.min));
  const answer = field
    ? target
    : parts.length
      ? chosen.map((i) => parts[i]).join("\n")
      : guess;
  const completed = (id) =>
    scores.some((s) => s.id === id && (s.mastered || s.ok));
  const wins = steps.filter((x) => completed(x.id)).length;
  const values = optionsFor(a).all;
  const other = values[(values.indexOf(v) + 1) % values.length];
  function reset(next) {
    pick(next);
    finish(null);
    choose(null);
    hint(false);
    assemble([]);
    adjust(null);
    type(null);
    replay((n) => n + 1);
    dialog.current.scrollTop = 0;
  }
  function check(x) {
    if (solved) return;
    const ok = field ? Math.abs(x - step.answer) < 0.0001 : x === step.answer;
    finish(ok);
    const old = scores.find((s) => s.id === step.id);
    write([
      {
        id: step.id,
        mode: [6, 2, 3, field ? 4 : step.type === "supports" ? 3 : 0][index],
        label: a.n + " · " + v + " · " + step.name,
        url: gameURL(a, v, index),
        ok,
        mastered: ok || completed(step.id),
        recovered: !!old?.recovered || (!!old && !old.ok && ok),
      },
      ...scores.filter((s) => s.id !== step.id),
    ]);
  }
  useLayoutEffect(() => {
    const d = dialog.current;
    d.showModal();
    return () => d.close();
  }, []);
  useLayoutEffect(() => {
    if (solved)
      dialog.current
        .querySelector(".arc-answer")
        ?.scrollIntoView({ block: "nearest" });
  }, [solved]);
  const sample = field
    ? {
        ...lesson,
        primary: {
          ...primary,
          val: withNumbers(v, { [field.index]: target + field.unit }),
        },
      }
    : null;
  const match = step.type === "match",
    reason = step.type === "reason";
  const clue = v.length > 2 ? primary.help.replaceAll(v, "…") : primary.help;
  const mark = step.type === "supports";
  const detailed = step.options?.some((o) => o.length > 32);
  const next = steps.findIndex((s, i) => i > index && !completed(s.id));
  const revisit = steps.findIndex((s, i) => i !== index && !completed(s.id));
  return (
    <dialog
      className="arcade quest"
      ref={dialog}
      aria-label="Игры по значению"
      onCancel={close}
    >
      <div className="row quest-top">
        <Gamepad2 />
        <strong>{primary.key}</strong>
        <span className="grow" />
        <a className="crumb" href="#/awards">
          <Trophy /> {wins} / {steps.length}
        </a>
        <button className="icon" aria-label="Закрыть игру" onClick={close}>
          <X />
        </button>
      </div>
      <div className="quest-tabs">
        {steps.map((s, i) => (
          <button
            key={s.id}
            aria-pressed={i === index}
            onClick={() => reset(i)}
          >
            {completed(s.id) ? <Check /> : i + 1} {s.name}
          </button>
        ))}
      </div>
      <h2>{step.prompt}</h2>
      {!step.code && !lesson.supported && (
        <small>
          Синтаксис не поддерживается в этом браузере. Схема поясняет назначение
          правила.
        </small>
      )}
      {step.code ? (
        <pre className="quest-code">{step.code}</pre>
      ) : (
        <div className={field ? "quest-twin" : ""}>
          <ValueScene
            lesson={lesson}
            hint={solved}
            title={match ? "Угадайте значение" : "Образец"}
          />
          {field && (
            <ValueScene lesson={sample} hint={false} title="Ваш вариант" />
          )}
        </div>
      )}
      {match && <p className="quest-clue">{clue}</p>}
      {reason && (
        <code className="quest-code">
          {primary.key}: {v};
        </code>
      )}
      {step.options && (
        <div className={"arc-answers" + (detailed ? " long" : "")}>
          {step.options.map((x) => (
            <button
              key={x}
              disabled={solved}
              className={solved && x === step.answer ? "correct" : ""}
              aria-pressed={guess === x}
              onClick={() => {
                choose(x);
                check(x);
              }}
            >
              {x}
            </button>
          ))}
        </div>
      )}
      {parts.length > 0 && (
        <>
          <p className="quest-clue">{primary.help}</p>
          <div className="quest-assembly">
            <code>
              {primary.sel} {"{"}
            </code>
            <div>
              {chosen.map((p, i) => (
                <button
                  disabled={solved}
                  key={p}
                  onClick={() => assemble(chosen.filter((_, j) => j !== i))}
                >
                  {parts[p]}
                </button>
              ))}
              {!solved && chosen.length < parts.length && <b>…</b>}
            </div>
            <code>{"}"}</code>
          </div>
          <div className="quest-tabs">
            {pieces.map((i) => (
              <button
                key={i}
                disabled={solved || chosen.includes(i)}
                onClick={() => assemble([...chosen, i])}
              >
                {parts[i]}
              </button>
            ))}
          </div>
        </>
      )}
      {field && (
        <>
          <code className="quest-code">
            {primary.key}: {sample.primary.val};
          </code>
          <Range
            {...field}
            value={target}
            onChange={(x) => {
              if (!solved) {
                type(null);
                adjust(x);
              }
            }}
          />
          <input
            key={step.id + "-" + attempt}
            className="quest-number"
            aria-label="Точное число"
            type="number"
            min={field.min}
            max={field.max}
            step="any"
            value={typed ?? target}
            disabled={solved}
            onChange={(e) => {
              const num = e.target.valueAsNumber;
              type(e.target.value);
              if (Number.isFinite(num) && num >= field.min && num <= field.max)
                adjust(num);
            }}
          />
        </>
      )}
      {!solved && (
        <div className="row quest-bottom">
          {!step.options && (
            <button
              className="btn primary"
              disabled={
                (parts.length > 0 && chosen.length !== parts.length) ||
                (field &&
                  typed !== null &&
                  (typed === "" || Number(typed) !== target))
              }
              onClick={() => check(answer)}
            >
              Проверить
            </button>
          )}
          <button
            className="chip"
            aria-expanded={help}
            onClick={() => hint(!help)}
          >
            <Lightbulb />
            Подсказка
          </button>
          <button className="crumb" onClick={classic}>
            Другие мини-игры
          </button>
        </div>
      )}
      {help && !solved && (
        <p className="lab-note">
          {step.code
            ? mark
              ? "Условие @supports проверяет, принимает ли браузер объявление. Слово not меняет ответ на противоположный."
              : "Сначала сравните важность, затем специфичность селекторов, затем порядок."
            : parts.length
              ? "Сначала имя, потом двоеточие. Значение ставится перед точкой с запятой. Нажмите на добавленный фрагмент, чтобы убрать его."
              : field
                ? primary.help + " Исходная запись — " + v
                : reason
                  ? a.desc
                  : lesson.note ||
                    "Для этого примера нужна запись " +
                      primary.key +
                      ": " +
                      v +
                      "."}
        </p>
      )}
      {solved && (
        <section className="arc-answer" role="status">
          <strong>{result ? "Верно!" : "Разберём ответ"}</strong>
          <code className="quest-code">
            {primary.key}: {v};
          </code>
          {(reason || step.code) && <b>{step.answer}</b>}
          {mark && (
            <div className="quest-probe">
              <Preview
                html='<b class="tag">CSS Atlas</b>'
                title="Проверка условия"
                baseStyle="body{display:grid;place-content:center;margin:0;height:100vh;background:#fff;font:bold 25px sans-serif}"
                style={step.code}
              />
            </div>
          )}
          <p>{step.why}</p>
          {!result && match && (
            <>
              <ValueScene
                lesson={buildLesson(a, guess)}
                title={"Ваш ответ · " + guess}
              />
              <p>{buildLesson(a, guess).primary.help}</p>
            </>
          )}
          <div className="row">
            {next >= 0 || revisit >= 0 ? (
              <button
                className="btn primary"
                onClick={() => reset(next >= 0 ? next : revisit)}
              >
                Дальше
              </button>
            ) : (
              result && (
                <a className="btn primary" href={gameURL(a, other)}>
                  Следующее значение · {other}
                </a>
              )
            )}
            <button className="chip" onClick={() => reset(index)}>
              <RotateCcw />
              Ещё раз
            </button>
            <button className="crumb" onClick={close}>
              К примеру
            </button>
          </div>
        </section>
      )}
    </dialog>
  );
}
