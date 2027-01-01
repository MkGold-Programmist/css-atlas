import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  Layers2,
  Pencil,
  RotateCcw,
} from "lucide-react";
import { matches } from "../../data/matches.js";
import { compare, matchBase } from "../../utils/match.js";
import { useLocal } from "../../hooks/useLocal.js";
import { calm } from "../../utils/motion.js";
import { Code } from "./Editor.jsx";
import { Preview } from "./Preview.jsx";
import { LevelMaker } from "./LevelMaker.jsx";
import { isLevel, levelOf } from "../../utils/level.js";
import { unpack } from "../../utils/share.js";
import { tr } from "../../utils/lang.js";

// Уровень из ссылки запоминаем, чтобы к нему можно было вернуться.
function Received({ code }) {
  const [level, set] = useState(null);
  const [, keep] = useLocal("atlas-own-levels", []);
  useEffect(() => {
    let live = true;
    unpack(code, isLevel).then(
      (raw) => {
        if (!live) return;
        const { id, title, author } = levelOf(raw);
        set(levelOf(raw));
        keep((old) =>
          [
            { id, title, author, code },
            ...old.filter((x) => x?.id !== id),
          ].slice(0, 20),
        );
      },
      () => live && set(false),
    );
    return () => {
      live = false;
    };
  }, [code]);
  if (level) return <Board task={level} />;
  return (
    <p className="notice" role="status">
      {level === null
        ? "Открываем уровень…"
        : "Ссылка повреждена или обрезана. Попросите прислать её ещё раз."}
    </p>
  );
}
export function Match({ id, own, make }) {
  if (make) return <LevelMaker />;
  if (own) return <Received key={own} code={own} />;
  return <Board task={matches.find((m) => m.id === id) || matches[0]} />;
}
function OwnLevels({ now, best }) {
  const [list] = useLocal("atlas-own-levels", []);
  const levels = list.filter((x) => x && typeof x.code === "string");
  return (
    <section className="own-levels">
      <h2>Уровни от учеников</h2>
      <div className="row">
        {levels.map((x) => (
          <a
            className={"chip" + (x.id === now ? " selected" : "")}
            key={x.id}
            href={"#/play?mode=match&own=" + x.code}
          >
            {best[x.id] === 100 && <Check />}
            {x.title}
            {x.author && <small>{x.author}</small>}
          </a>
        ))}
        <a className="btn" href="#/play?mode=match&make=1">
          <Pencil />
          Придумать уровень
        </a>
      </div>
      {!levels.length && (
        <p>Сюда попадут уровни, которые вы откроете по ссылкам друзей.</p>
      )}
    </section>
  );
}
function Board({ task }) {
  const at = matches.indexOf(task),
    next = at < 0 ? null : matches[at + 1];
  const [best, save] = useLocal("atlas-match", {});
  const [css, write] = useState(task.start),
    [over, cover] = useState(false),
    [answer, reveal] = useState(false);
  const score = useMemo(() => compare(task, css), [task, css]);
  const done = score === 100;
  useEffect(() => {
    // Подсмотренный ответ не засчитываем.
    if (!answer && score > (best[task.id] || 0))
      save((old) => ({ ...old, [task.id]: score }));
    if (done && !answer && !calm())
      import("canvas-confetti").then(({ default: fire }) =>
        fire({ particleCount: 70, spread: 75, origin: { y: 0.7 } }),
      );
  }, [score]);
  return (
    <div className="match">
      <ol className="match-levels" aria-label="Уровни">
        {matches.map((m, i) => (
          <li key={m.id}>
            <a
              href={"#/play?mode=match&level=" + m.id}
              aria-current={m === task ? "step" : undefined}
              aria-label={
                "Уровень " +
                (i + 1) +
                ": " +
                m.title +
                (best[m.id] === 100 ? ", пройден" : "")
              }
              title={m.title}
              className={best[m.id] === 100 ? "done" : ""}
            >
              {best[m.id] === 100 ? <Check /> : i + 1}
            </a>
          </li>
        ))}
      </ol>
      <div className="match-head">
        <h2>
          {task.own ? "" : at + 1 + ". "}
          {task.title}
          {task.author && <small> · {task.author}</small>}
        </h2>
        <span className={"match-score" + (done ? " done" : "")} role="status">
          <i style={{ transform: "scaleX(" + score / 100 + ")" }} />
          <b>{score}%</b>
        </span>
      </div>
      <div className={"match-view" + (over ? " over" : "")}>
        <section className="panel">
          <div className="paneltop">{tr("Образец")}</div>
          <Preview
            title={tr("Образец")}
            html={task.html}
            baseStyle={matchBase}
            style={task.answer}
          />
        </section>
        <section className="panel mine">
          <div className="paneltop">
            {over ? "Разница: чёрное совпало" : "У вас"}
            <span className="grow" />
            <button
              type="button"
              aria-pressed={over}
              onClick={() => cover(!over)}
            >
              <Layers2 />
              Наложить
            </button>
          </div>
          <div className="match-stack">
            {over && (
              <Preview
                title="Образец под вашим"
                html={task.html}
                baseStyle={matchBase}
                style={task.answer}
              />
            )}
            <Preview
              title="Ваш результат"
              html={task.html}
              baseStyle={matchBase}
              style={css}
            />
          </div>
        </section>
      </div>
      <div className="match-code">
        <section className="panel">
          <div className="paneltop">
            CSS
            <span className="grow" />
            <button
              type="button"
              className="icon"
              title="Начать уровень заново"
              aria-label="Начать уровень заново"
              onClick={() => {
                write(task.start);
                reveal(false);
              }}
            >
              <RotateCcw />
            </button>
          </div>
          <Code text={css} other={task.html} change={write} height="290px" />
        </section>
        <section className="panel match-help">
          <h3>HTML, его менять не нужно</h3>
          <pre>{task.html}</pre>
          {task.hint && (
            <p>
              Пригодится: <code>{task.hint}</code>
            </p>
          )}
          {done && !answer ? (
            <p className="match-win">
              <Check /> Точное совпадение!
            </p>
          ) : (
            <button
              type="button"
              className="chip"
              onClick={() => {
                reveal(true);
                write(task.answer);
              }}
            >
              <Eye />
              {tr("Показать ответ")}
            </button>
          )}
          {done &&
            (next ? (
              <a
                className="btn primary"
                href={"#/play?mode=match&level=" + next.id}
              >
                Дальше: {next.title}
                <ArrowRight />
              </a>
            ) : (
              <a className="btn primary" href="#/play?mode=match&make=1">
                Придумать свой уровень
                <ArrowRight />
              </a>
            ))}
        </section>
      </div>
      <OwnLevels now={task.id} best={best} />
    </div>
  );
}
