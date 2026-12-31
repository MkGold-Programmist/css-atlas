import { useEffect, useRef, useState } from "react";
import { Check, RotateCw, X } from "lucide-react";
import { gaps } from "../../hooks/useWords.js";
import { Mini } from "../editor/Mini.jsx";

const days = (n) =>
  n === 0
    ? "сегодня"
    : n === 1
      ? "завтра"
      : "через " +
        n +
        (n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? " дня" : " дней");
// Насколько прочно слово сидит в памяти: шесть делений.
export function Memory({ step }) {
  return (
    <span
      className="memory"
      role="img"
      aria-label={"Память: " + step + " из " + (gaps.length - 1)}
    >
      {gaps.slice(1).map((_, i) => (
        <i key={i} className={i < step ? "on" : ""} />
      ))}
    </span>
  );
}
// Карточка с двумя сторонами. После ответа её можно смахнуть: влево «не помню», вправо «помню».
export function FlashCard({ card, step, again, onAnswer }) {
  const [seen, see] = useState(false),
    [back, turn] = useState(false),
    [away, leave] = useState(""),
    [reverse] = useState(() => Math.random() < 0.35);
  const box = useRef(),
    drag = useRef(null),
    timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function show() {
    see(true);
    turn(true);
  }
  function answer(ok) {
    if (away) return;
    leave(ok ? "right" : "left");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => onAnswer(ok), still ? 0 : 240);
  }
  useEffect(() => {
    const key = (e) => {
      if (e.repeat || e.target.closest("input,button,a,select")) return;
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        seen ? turn(!back) : show();
      }
      if (seen && ["1", "ArrowLeft"].includes(e.key)) answer(false);
      if (seen && ["2", "ArrowRight"].includes(e.key)) answer(true);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });
  function move(e) {
    if (!drag.current) return;
    const x = e.clientX - drag.current.x;
    drag.current.far = Math.max(drag.current.far, Math.abs(x));
    if (!seen || drag.current.far < 6) return;
    box.current.style.setProperty("--x", x + "px");
    box.current.dataset.side = x > 60 ? "yes" : x < -60 ? "no" : "";
  }
  function drop(e) {
    if (!drag.current) return;
    const { x, far } = drag.current;
    drag.current = null;
    delete box.current.dataset.side;
    const way = e.type === "pointerup" ? e.clientX - x : 0;
    if (seen && Math.abs(way) > 110) return answer(way > 0);
    box.current.style.removeProperty("--x");
    // Короткое нажатие переворачивает карточку.
    if (e.type === "pointerup" && far < 6 && !e.target.closest("button,a"))
      seen ? turn(!back) : show();
  }
  const name = <strong className="mono">{card.face}</strong>,
    words = <strong className="words">{card.desc}</strong>;
  return (
    <>
      <div
        className={"flip" + (back ? " back" : "") + (away ? " go-" + away : "")}
        ref={box}
        onPointerDown={(e) => {
          if (e.button === 0) drag.current = { x: e.clientX, far: 0 };
        }}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
        onPointerLeave={drop}
      >
        <div className="flip-body">
          <div className="side side-front" inert={back}>
            <div className="side-top">
              <small>{again ? "Ещё раз" : step ? "Повторение" : "Новое"}</small>
              <Memory step={step} />
            </div>
            <div className="side-main">
              <small>
                {reverse ? "Как это называется?" : "Что это делает?"}
              </small>
              {reverse ? words : name}
            </div>
            {!seen && (
              <button
                type="button"
                className="btn primary"
                autoFocus
                onClick={show}
              >
                <RotateCw />
                Показать ответ
              </button>
            )}
          </div>
          <div className="side side-back" inert={!back}>
            {/* Обратная сторона появляется вместе с ответом, чтобы её нельзя было подсмотреть. */}
            {seen && (
              <>
                {name}
                {words}
                {card.text && <p>{card.text}</p>}
                <Mini
                  html={card.view()[0]}
                  style={card.view()[1]}
                  title="Пример"
                />
              </>
            )}
          </div>
        </div>
      </div>
      <div className="verdict" data-ready={seen || undefined}>
        {seen ? (
          <>
            <button
              type="button"
              className="btn no"
              onClick={() => answer(false)}
            >
              <X />
              Не помню
              <small>{again ? "повторим позже" : "покажем ещё раз"}</small>
            </button>
            <button
              type="button"
              className="btn yes"
              onClick={() => answer(true)}
            >
              <Check />
              Помню
              <small>{days(gaps[Math.min(step + 1, gaps.length - 1)])}</small>
            </button>
          </>
        ) : (
          <p>Сначала вспомните сами, потом переверните.</p>
        )}
      </div>
    </>
  );
}
