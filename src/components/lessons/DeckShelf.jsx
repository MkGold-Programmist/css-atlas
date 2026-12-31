import { useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import { shuffle } from "../../data/deck.js";
import { Memory } from "./FlashCard.jsx";

const filters = {
  all: ["Все", () => true],
  fresh: ["Новые", (w) => !w],
  going: ["Учу", (w, ok) => w && !ok],
  known: ["Выучено", (w, ok) => ok],
};
// Все карточки колоды: нажатие переворачивает.
export function DeckShelf({ deck, words, onPlay }) {
  const [filter, choose] = useState("all"),
    [limit, more] = useState(12),
    [open, flip] = useState([]);
  const fits = (key) =>
    deck.filter((c) => filters[key][1](words.words[c.id], words.learned(c.id)));
  const list = fits(filter);
  return (
    <section className="shelf">
      <h2>Все карточки</h2>
      <div className="row" role="group" aria-label="Какие карточки показать">
        {Object.entries(filters).map(([k, [label]]) => (
          <button
            type="button"
            key={k}
            className={"chip" + (k === filter ? " selected" : "")}
            aria-pressed={k === filter}
            onClick={() => {
              choose(k);
              more(12);
              flip([]);
            }}
          >
            {label} <small>{fits(k).length}</small>
          </button>
        ))}
        {filter !== "all" && list.length > 0 && (
          <button
            type="button"
            className="chip"
            onClick={() => onPlay(shuffle(list).slice(0, 10))}
          >
            <Play />
            Учить эти
          </button>
        )}
      </div>
      {list.length ? (
        <ul className="shelf-list">
          {list.slice(0, limit).map((c, i) => {
            const on = open.includes(c.id);
            return (
              <li key={c.id} style={{ "--i": i % 12 }}>
                <button
                  type="button"
                  className={"tile" + (on ? " back" : "")}
                  aria-expanded={on}
                  onClick={() =>
                    flip(on ? open.filter((x) => x !== c.id) : [...open, c.id])
                  }
                >
                  <span className="tile-front">
                    <code>{c.face}</code>
                    <Memory step={words.words[c.id]?.[0] ?? 0} />
                  </span>
                  <span className="tile-back" aria-hidden={!on}>
                    {c.desc}
                  </span>
                </button>
                {on && (
                  <a href={c.url} aria-label={"Подробнее: " + c.face}>
                    <ArrowRight />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="dim">Здесь пока пусто.</p>
      )}
      {list.length > limit && (
        <button type="button" className="btn" onClick={() => more(limit + 24)}>
          Показать ещё
        </button>
      )}
    </section>
  );
}
