import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bug, Check, RotateCcw, Timer, X } from "lucide-react";
import { bugs } from "../../data/bugs.js";
import { shuffle } from "../../data/deck.js";
import { useLocal } from "../../hooks/useLocal.js";
import { tr } from "../../utils/lang.js";

const total = 60;
// «Найди ошибку»: минута на поиск. Пока читаешь объяснение, часы стоят.
export function BugHunt() {
  const [best, save] = useLocal("atlas-bugs", 0);
  const [queue, deal] = useState(null),
    [at, go] = useState(0),
    [picked, pick] = useState(null),
    [score, add] = useState(0),
    [left, tick] = useState(total);
  const clock = useRef(total * 1000),
    record = useRef(false);
  const over = left <= 0 || (queue && at >= queue.length);
  const running = !!queue && !over && picked === null;
  function start() {
    clock.current = total * 1000;
    record.current = false;
    tick(total);
    add(0);
    go(0);
    pick(null);
    deal(shuffle(bugs));
  }
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      clock.current -= now - last;
      last = now;
      tick(Math.max(0, Math.ceil(clock.current / 1000)));
    }, 200);
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (queue && over && score > best) {
      record.current = true;
      save(score);
    }
  }, [over]);
  function answer(i) {
    if (picked !== null) return;
    pick(i);
    if (i === queue[at].bad) add((n) => n + 1);
    else {
      clock.current = Math.max(0, clock.current - 5000);
      tick(Math.ceil(clock.current / 1000));
    }
  }
  if (!queue || (over && picked === null))
    return (
      <section className="game-start panel">
        <Bug />
        <h2>{queue ? "Найдено ошибок: " + score : "Найди ошибку"}</h2>
        <p>
          {queue
            ? record.current
              ? "Новый рекорд!"
              : "Ваш рекорд: " + best + "."
            : "В каждом кусочке кода ошибка в одной строке. Нажмите на неё. За промах минус пять секунд, объяснения читайте спокойно: часы в это время стоят."}
        </p>
        <button type="button" className="btn primary" autoFocus onClick={start}>
          {queue ? <RotateCcw /> : <Timer />}
          {queue ? tr("Ещё раз") : tr("Начать")}
        </button>
      </section>
    );
  const bug = queue[at],
    right = picked === bug.bad;
  return (
    <section className="hunt">
      <div className="blitz-bar">
        <span>
          <Timer /> {left} с
        </span>
        <progress max={total} value={left} aria-label="Осталось времени" />
        <strong>{score}</strong>
      </div>
      <div className="panel hunt-code" key={at}>
        <div className="paneltop">
          {bug.lang === "css" ? "style.css" : "index.html"}
          <span className="grow" />
          Где ошибка?
        </div>
        <ol>
          {bug.lines.map((line, i) => (
            <li key={i}>
              <button
                type="button"
                disabled={picked !== null}
                className={
                  picked === null
                    ? ""
                    : i === bug.bad
                      ? "right"
                      : i === picked
                        ? "wrong"
                        : ""
                }
                onClick={() => answer(i)}
              >
                <small>{i + 1}</small>
                <code>{line}</code>
              </button>
              {picked !== null && i === bug.bad && (
                <code className="fixed-line">{bug.good}</code>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="hunt-why" role="status">
        {picked !== null && (
          <>
            <p className={right ? "good" : "bad"}>
              {right ? <Check /> : <X />}
              {bug.why}
            </p>
            <button
              type="button"
              className="btn primary"
              autoFocus
              onClick={() => {
                pick(null);
                go(at + 1);
              }}
            >
              {tr("Дальше")}
              <ArrowRight />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
