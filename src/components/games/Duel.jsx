import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Swords, Trophy, X } from "lucide-react";
import { useLocal } from "../../hooks/useLocal.js";
import { linkTo, pack, unpack } from "../../utils/share.js";
import {
  isDuel,
  newDuel,
  points,
  question,
  size,
  winner,
} from "../../utils/duel.js";
import { Choice } from "../lessons/Choice.jsx";
import { CopyText } from "../editor/CopyText.jsx";
import { tr } from "../../utils/lang.js";

function Marks({ p, upTo = size }) {
  return (
    <span className="round-line" aria-hidden="true">
      {p.a.map((ok, i) => (
        <i key={i} className={i >= upTo ? "" : ok ? "good" : "bad"} />
      ))}
    </span>
  );
}
function Round({ duel, name, end }) {
  const [at, go] = useState(0),
    [log, write] = useState([]);
  const began = useRef(0);
  useEffect(() => {
    began.current = performance.now();
  }, []);
  const rival = duel.p[0];
  const q = question(duel.q[at]);
  return (
    <section className="duel-round trainer">
      <div className="duel-score">
        <div>
          <b>{name || "Вы"}</b>
          <Marks
            p={{ a: [...log, ...Array(size - log.length).fill(0)] }}
            upTo={log.length}
          />
          <strong>{points({ a: log })}</strong>
        </div>
        {rival && (
          <div>
            <b>{rival.n}</b>
            <Marks p={rival} upTo={log.length} />
            <strong>{points({ a: rival.a.slice(0, log.length) })}</strong>
          </div>
        )}
      </div>
      <Choice
        key={at}
        {...q}
        onAnswer={(ok) => {
          const next = [...log, ok ? 1 : 0];
          write(next);
          if (next.length < size) return go(at + 1);
          end({
            n: name,
            a: next,
            t: Math.round((performance.now() - began.current) / 1000),
          });
        }}
      />
      <small>
        {at + 1} / {size}
      </small>
    </section>
  );
}
function Result({ duel, mine }) {
  const [link, set] = useState("");
  useEffect(() => {
    let live = true;
    pack(duel).then((code) => live && set(linkTo("#/games?duel=" + code)));
    return () => {
      live = false;
    };
  }, [duel]);
  const both = duel.p.length === 2,
    who = both && winner(duel.p),
    won = who < 0 ? 0 : who > 0 ? 1 : -1;
  return (
    <section className="duel-end panel">
      <Trophy />
      <h2>
        {!both
          ? "Верных ответов: " + points(duel.p[0]) + " из " + size
          : won < 0
            ? "Ничья!"
            : mine === won
              ? "Вы победили!"
              : "Победа: " + duel.p[won].n}
      </h2>
      <ol>
        {duel.p.map((p, i) => (
          <li key={i} className={i === won ? "won" : ""}>
            <b>{p.n}</b>
            <Marks p={p} />
            <span>{p.t} с</span>
            <strong>{points(p)}</strong>
          </li>
        ))}
      </ol>
      {both && (
        <details>
          <summary>Посмотреть все вопросы</summary>
          <ul className="duel-list">
            {duel.q.map((q, i) => {
              const { card } = question(q);
              return (
                <li key={q[0]}>
                  {duel.p.map((p, k) =>
                    p.a[i] ? (
                      <Check key={k} aria-label={p.n + ": верно"} />
                    ) : (
                      <X key={k} aria-label={p.n + ": мимо"} />
                    ),
                  )}
                  <a href={card.url}>
                    <code>{card.face}</code> {card.desc}
                  </a>
                </li>
              );
            })}
          </ul>
        </details>
      )}
      {mine !== undefined && (
        <p>
          {both
            ? "Отправьте ссылку обратно, чтобы " + duel.p[0].n + " увидел счёт."
            : "Отправьте ссылку сопернику. Вопросы у него будут те же, а ваш счёт он увидит по ходу игры."}
        </p>
      )}
      <div className="row">
        {mine !== undefined && (
          <CopyText className="btn primary" text={link}>
            {tr("Скопировать ссылку")}
          </CopyText>
        )}
        {(both || mine === undefined) && (
          <a className="btn" href="#/games?play=duel">
            <Swords />
            Новая дуэль
          </a>
        )}
      </div>
    </section>
  );
}
export function Duel({ code }) {
  const [duel, set] = useState(code ? null : { q: [], p: [] }),
    [phase, turn] = useState("start"),
    [deck, choose] = useState("html"),
    [mine, me] = useState();
  const [name, rename] = useLocal("atlas-name", "");
  useEffect(() => {
    if (!code) return;
    let live = true;
    unpack(code, isDuel).then(
      (x) => {
        if (!live) return;
        set(x);
        if (x.p.length === 2) turn("end");
      },
      () => live && set(false),
    );
    return () => {
      live = false;
    };
  }, [code]);
  if (duel === null) return <p role="status">Открываем дуэль…</p>;
  if (!duel)
    return (
      <p className="notice" role="status">
        Ссылка повреждена или обрезана. Попросите прислать её ещё раз.
      </p>
    );
  const sign = name.trim().slice(0, 30);
  if (phase === "play")
    return (
      <Round
        duel={duel}
        name={sign}
        end={(p) => {
          me(duel.p.length);
          set({ ...duel, p: [...duel.p, p] });
          turn("end");
        }}
      />
    );
  if (phase === "end") return <Result duel={duel} mine={mine} />;
  return (
    <form
      className="game-start panel"
      onSubmit={(e) => {
        e.preventDefault();
        if (!code) set(newDuel(deck));
        turn("play");
      }}
    >
      <Swords />
      <h2>
        {code ? duel.p[0].n + " вызывает вас на дуэль" : "Дуэль по ссылке"}
      </h2>
      <p>
        {code
          ? "Десять вопросов. Соперник ответил верно на " +
            points(duel.p[0]) +
            " за " +
            duel.p[0].t +
            " с. При равном счёте побеждает тот, кто быстрее."
          : "Ответьте на десять вопросов и отправьте ссылку другу. Он получит те же вопросы и увидит ваш счёт."}
      </p>
      <label>
        Ваше имя
        <input
          className="control"
          required
          pattern=".*\S.*"
          maxLength={30}
          value={name.slice(0, 30)}
          onChange={(e) => rename(e.target.value)}
        />
      </label>
      {!code && (
        <div className="row" role="group" aria-label="О чём вопросы">
          {[
            ["html", "HTML"],
            ["css", "CSS"],
            ["all", "Вперемешку"],
          ].map(([id, label]) => (
            <button
              type="button"
              key={id}
              className={"chip" + (deck === id ? " selected" : "")}
              aria-pressed={deck === id}
              onClick={() => choose(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <button className="btn primary">
        {code ? "Принять вызов" : tr("Начать")}
        <ArrowRight />
      </button>
    </form>
  );
}
