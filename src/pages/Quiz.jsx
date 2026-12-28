import { useState } from "react";
import { useApp } from "../context/AppContext.js";
import { Badge } from "../components/common/Controls.jsx";
import { medals } from "../data/achievements.js";
import { articleURL } from "../utils/routes.js";

export function Quiz({ task: t }) {
  const { done, setDone } = useApp();
  const [answer, pick] = useState(null),
    [bonus, setBonus] = useState("");
  const won = answer === t.answer;
  function choose(option) {
    pick(option);
    if (option === t.answer && !done.includes(t.id)) {
      const next = [...done, t.id],
        newNames = medals(next)
          .filter((m) => !medals(done).includes(m))
          .map((m) => m[0]);
      setDone(next);
      setBonus(
        " +10 XP" + (newNames.length ? " · " + newNames.join(", ") : ""),
      );
    }
  }
  return (
    <div className="page quiz">
      <div className="row">
        <a className="crumb" href={t.lessonLink || articleURL(t.article)}>
          К статье
        </a>
        <Badge task level={t.tier} />
        <span className="points">
          {done.includes(t.id) ? "Решено" : "10 XP"}
        </span>
      </div>
      <h1>{t.title}</h1>
      <p className="lead">{t.brief}</p>
      {t.options.map((o, i) => (
        <button
          key={i}
          disabled={won}
          className={
            "question " + (answer === o ? (won ? "right" : "wrong") : "")
          }
          onClick={() => choose(o)}
        >
          <span>{"ABC"[i]}</span>
          <code>{o}</code>
        </button>
      ))}
      <p aria-live="polite">
        {answer
          ? won
            ? "Верно!" + bonus
            : "Попробуйте ещё раз. Сравните варианты с синтаксисом в статье."
          : ""}
      </p>
      {won && (
        <div className="row">
          <a className="btn primary" href="#/practice">
            К заданиям
          </a>
          <a className="btn" href="#/awards">
            Мои достижения
          </a>
        </div>
      )}
    </div>
  );
}
