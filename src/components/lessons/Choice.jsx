import { useEffect, useState } from "react";
import { Mini } from "../editor/Mini.jsx";
import { options } from "../../data/deck.js";

function Result({ card, spot = false }) {
  const [html, style] = card.view();
  return (
    <Mini
      key={card.id}
      html={html}
      style={
        style +
        (spot
          ? "\n" + card.name + "{outline:3px dashed #ff4f87;outline-offset:4px}"
          : "")
      }
      title="Пример"
    />
  );
}
// Один вопрос и варианты ответа. Дуэль передаёт готовые варианты, чтобы у обоих они совпали.
export function Choice({ card, deck, quick, picture, variants, onAnswer }) {
  const [list] = useState(() => variants || options(card, deck)),
    [picked, pick] = useState(null);
  function choose(c) {
    if (picked) return;
    pick(c);
    setTimeout(
      () => onAnswer(c === card),
      c === card ? (quick ? 180 : 650) : quick ? 650 : 2100,
    );
  }
  useEffect(() => {
    const key = (e) => {
      if (!e.repeat && list[+e.key - 1]) choose(list[+e.key - 1]);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });
  return (
    <>
      <div className="flash">
        {picture ? (
          <Result card={card} spot />
        ) : (
          <strong className="words">{card.desc}</strong>
        )}
        <small>
          {picture
            ? "Какой тег обведён?"
            : card.kind === "html"
              ? "Какой это тег?"
              : "Какое это свойство?"}
        </small>
      </div>
      <div className="choices">
        {list.map((c, i) => (
          <button
            type="button"
            key={c.id}
            disabled={!!picked && c !== picked && c !== card}
            className={
              picked ? (c === card ? "right" : c === picked ? "wrong" : "") : ""
            }
            onClick={() => choose(c)}
          >
            <kbd>{i + 1}</kbd>
            <code>{c.face}</code>
          </button>
        ))}
      </div>
      <p className="verdict-text" role="status">
        {picked &&
          (picked === card
            ? "Верно!"
            : card.face +
              " — " +
              card.desc.toLowerCase() +
              ". А " +
              picked.face +
              " — " +
              picked.desc.toLowerCase() +
              ".")}
      </p>
    </>
  );
}
