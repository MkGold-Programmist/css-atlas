import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Eye,
  Flame,
  Keyboard,
  Layers,
  RotateCcw,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { useLocal } from "../hooks/useLocal.js";
import { FlashCard } from "../components/lessons/FlashCard.jsx";
import { DeckShelf } from "../components/lessons/DeckShelf.jsx";
import { decks, options, plan, shuffle, visible } from "../data/deck.js";
import { Mini } from "../components/editor/Mini.jsx";

const modes = {
  smart: [
    "Умный подход",
    "Новое на карточках, знакомое угадываете, выученное печатаете",
    Sparkles,
  ],
  cards: [
    "Карточки",
    "Вспомните значение, переверните и отметьте честно",
    Layers,
  ],
  guess: [
    "Угадай по примеру",
    "Посмотрите на результат и выберите тег или свойство",
    Eye,
  ],
  type: ["Напечатай сам", "Прочитайте описание и введите имя", Keyboard],
  blitz: ["Блиц", "Сколько верных ответов успеете за 60 секунд", Timer],
};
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
function Choice({ card, deck, quick, picture, onAnswer }) {
  const [list] = useState(() => options(card, deck)),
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
function Typing({ card, onAnswer }) {
  const [text, write] = useState(""),
    [state, set] = useState("");
  const input = useRef();
  function submit(e) {
    e.preventDefault();
    if (state) return onAnswer(state === "right");
    const answer = text
      .trim()
      .toLowerCase()
      .replace(/[<>/:;\s]/g, "");
    if (!answer) return;
    set(answer === card.name ? "right" : "wrong");
  }
  return (
    <form className="typing" onSubmit={submit}>
      <div className="flash">
        <small>
          {card.kind === "html" ? "Введите имя тега" : "Введите имя свойства"}
        </small>
        <strong className="words">{card.desc}</strong>
        {card.text && <p>{card.text}</p>}
      </div>
      <div className={"type-line " + state}>
        {card.kind === "html" && <span>&lt;</span>}
        <input
          ref={input}
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoComplete="off"
          aria-label="Ответ"
          readOnly={!!state}
          value={text}
          onChange={(e) => write(e.target.value)}
          placeholder={card.name[0] + "…"}
        />
        {card.kind === "html" && <span>&gt;</span>}
        <button className="btn primary">
          {state ? "Дальше" : "Проверить"}
        </button>
      </div>
      <p className="verdict-text" role="status">
        {state === "right"
          ? "Верно!"
          : state
            ? "Правильно: " + card.face
            : "Первая буква уже подсказана."}
      </p>
    </form>
  );
}
function Blitz({ deck, onEnd }) {
  const [left, tick] = useState(60),
    [score, add] = useState(0),
    [queue] = useState(() => shuffle(deck.filter((c) => c.rank < 2))),
    [at, go] = useState(0);
  const wrong = useRef([]);
  useEffect(() => {
    const end = Date.now() + 60000;
    const timer = setInterval(
      () => tick(Math.max(0, Math.ceil((end - Date.now()) / 1000))),
      200,
    );
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (left === 0) onEnd(score, wrong.current);
  }, [left]);
  const card = queue[at % queue.length];
  return (
    <>
      <div className="blitz-bar">
        <span>
          <Timer /> {left} с
        </span>
        <progress max={60} value={left} aria-label="Осталось времени" />
        <strong>{score}</strong>
      </div>
      <Choice
        key={at}
        card={card}
        deck={deck}
        quick
        onAnswer={(ok) => {
          if (ok) add((n) => n + 1);
          else wrong.current.push(card);
          go(at + 1);
        }}
      />
    </>
  );
}
export function Trainer({ query }) {
  const { words, journey } = useApp();
  const params = new URLSearchParams(query);
  const [name, setDeck] = useState(
      Object.hasOwn(decks, params.get("deck") ?? "")
        ? params.get("deck")
        : "html",
    ),
    [mode, setMode] = useState("smart");
  const [round, start] = useState(null),
    [at, go] = useState(0),
    [log, write] = useState([]),
    [end, finish] = useState(null);
  const [best, setBest] = useLocal("atlas-blitz", 0);
  const deck = decks[name][1];
  const stats = useMemo(() => {
    const today = journey.today;
    const now = deck.filter((c) => words.words[c.id]?.[1] <= today).length;
    return [
      [deck.filter((c) => words.learned(c.id)).length, "выучено"],
      [
        deck.filter((c) => words.words[c.id] && !words.learned(c.id)).length,
        "в процессе",
      ],
      [now, "пора повторить"],
      [deck.filter((c) => !words.words[c.id]).length, "новых"],
    ];
  }, [deck, words, journey.today]);
  function play(cards) {
    const pool =
      mode === "guess"
        ? deck.filter((c) => c.kind === "css" || visible.has(c.name))
        : deck;
    write([]);
    go(0);
    finish(null);
    start(
      mode === "blitz"
        ? "blitz"
        : cards || plan(pool, words.words, journey.today),
    );
  }
  const again = Array.isArray(round) && round.indexOf(round[at]) < at;
  // В умном подходе вид вопроса зависит от того, насколько слово знакомо.
  function kindOf(card) {
    if (mode !== "smart") return mode;
    const step = words.words[card.id]?.[0] ?? 0;
    if (step >= 3) return "type";
    return again || words.words[card.id] ? "guess" : "cards";
  }
  function answer(ok) {
    const card = round[at];
    words.answer(card.id, ok);
    const next = [...log, [card, ok]];
    write(next);
    // Забытое слово один раз возвращается в конце этого же подхода.
    const more = !ok && !again;
    if (more) start([...round, card]);
    if (more || at + 1 < round.length) go(at + 1);
    else {
      // Счёт идёт по первой попытке.
      const first = next.filter(
        ([c], i) => next.findIndex((x) => x[0] === c) === i,
      );
      finish({
        good: first.filter((x) => x[1]).length,
        total: first.length,
        missed: first.filter((x) => !x[1]).map((x) => x[0]),
      });
    }
  }
  const leave = () => {
    start(null);
    finish(null);
  };
  if (end)
    return (
      <div className="page trainer finish">
        {!end.blitz && (
          <div
            className="score"
            style={{ "--part": end.good / end.total }}
            aria-hidden="true"
          >
            <span>{Math.round((end.good / end.total) * 100)}%</span>
          </div>
        )}
        <h1>
          {end.blitz
            ? "Верных ответов: " + end.good
            : end.good + " из " + end.total}
        </h1>
        <p className="lead">
          {end.blitz
            ? end.record
              ? "Новый рекорд!"
              : "Ваш рекорд — " + best + "."
            : end.missed.length
              ? "Трудные слова вернутся сегодня же."
              : "Без единой ошибки. Слова вернутся, когда начнут забываться."}
        </p>
        {end.missed.length > 0 && (
          <>
            <h2>Стоит перечитать</h2>
            <div className="missed">
              {[...new Set(end.missed)].map((c) => (
                <a key={c.id} href={c.url}>
                  <code>{c.face}</code>
                  {c.desc}
                  <ArrowRight />
                </a>
              ))}
            </div>
          </>
        )}
        <div className="row">
          <button
            type="button"
            className="btn primary"
            autoFocus
            onClick={() => play()}
          >
            <RotateCcw />
            Ещё раз
          </button>
          <button type="button" className="btn" onClick={leave}>
            Сменить режим
          </button>
        </div>
      </div>
    );
  if (round) {
    const card = round[at];
    const kind = round === "blitz" ? "" : kindOf(card);
    let combo = 0;
    while (log[log.length - 1 - combo]?.[1]) combo++;
    return (
      <div className="page trainer">
        <div className="row trainer-top">
          <button type="button" className="crumb" onClick={leave}>
            <X />
            Закончить
          </button>
          {round !== "blitz" && (
            <>
              <span
                className="round-line"
                role="img"
                aria-label={"Пройдено карточек: " + at}
              >
                {round.map((_, i) => (
                  <i
                    key={i}
                    className={
                      i < at
                        ? log[i]?.[1]
                          ? "good"
                          : "bad"
                        : i === at
                          ? "now"
                          : ""
                    }
                  />
                ))}
              </span>
              {combo > 2 && (
                <span className="combo" key={combo}>
                  <Flame />
                  {combo} подряд
                </span>
              )}
              <small>
                {at + 1} из {round.length}
              </small>
            </>
          )}
        </div>
        {round === "blitz" ? (
          <Blitz
            deck={deck}
            onEnd={(good, missed) => {
              const record = good > best;
              if (record) setBest(good);
              finish({ blitz: true, good, missed, record });
            }}
          />
        ) : kind === "type" ? (
          <Typing key={at} card={card} onAnswer={answer} />
        ) : kind === "guess" ? (
          <Choice
            key={at}
            card={card}
            deck={deck}
            picture={card.kind === "html" && visible.has(card.name)}
            onAnswer={answer}
          />
        ) : (
          <FlashCard
            key={at}
            card={card}
            again={again}
            step={words.words[card.id]?.[0] ?? 0}
            onAnswer={answer}
          />
        )}
      </div>
    );
  }
  const Icon = modes[mode][2];
  return (
    <div className="page trainer">
      <h1>
        Тренажёр <em>памяти</em>
      </h1>
      <p className="lead">
        По десять слов за подход. Что знаете, вернётся позже. Что забыли,
        вернётся сегодня.
      </p>
      <div className="row" role="group" aria-label="Что учим">
        {Object.entries(decks).map(([k, [label, list]]) => (
          <button
            type="button"
            key={k}
            className={"chip" + (k === name ? " selected" : "")}
            aria-pressed={k === name}
            onClick={() => setDeck(k)}
          >
            {label} <small>{list.length}</small>
          </button>
        ))}
      </div>
      <div className="word-stats">
        {stats.map(([n, label]) => (
          <div key={label}>
            <strong>{n}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="deck-bar" aria-hidden="true">
        <i className="known" style={{ flexGrow: stats[0][0] }} />
        <i className="going" style={{ flexGrow: stats[1][0] }} />
        <i style={{ flexGrow: stats[3][0] }} />
      </div>
      <div className="modes" role="group" aria-label="Режим">
        {Object.entries(modes).map(([k, [label, note, Symbol]]) => (
          <button
            type="button"
            key={k}
            aria-pressed={k === mode}
            onClick={() => setMode(k)}
          >
            <Symbol />
            <span>
              <strong>{label}</strong>
              <small>{note}</small>
            </span>
            {k === "blitz" && best > 0 && <em>Рекорд {best}</em>}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="btn primary start"
        onClick={() => play()}
      >
        <Icon />
        Начать
      </button>
      <p className="dim">
        Слово считается выученным после трёх верных ответов в разные дни. За
        каждое выученное слово +5 XP.
      </p>
      <DeckShelf key={name} deck={deck} words={words} onPlay={play} />
    </div>
  );
}
