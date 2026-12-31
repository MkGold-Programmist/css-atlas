import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Hammer,
  Repeat2,
  Wrench,
} from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { tracks } from "../../data/tasks.js";
import { byName } from "../../data/catalog.js";
import { articleURL, taskURL } from "../../utils/routes.js";

const steps = [
  ["Повторить", "Сделайте как в примере", Repeat2],
  ["Исправить", "Найдите ошибку в чужом коде", Wrench],
  ["Собрать", "Сделайте сами, без образца", Hammer],
];
// Карта из восьми навыков: кольцо показывает, сколько шагов пройдено.
export function SkillMap() {
  const { done } = useApp();
  const passed = (t) => t.units.filter((u) => done.includes(u.id)).length;
  const now = tracks.findIndex((t) => passed(t) < 3);
  const [at, open] = useState(Math.max(0, now));
  const track = tracks[at];
  const current = track.units.findIndex((u) => !done.includes(u.id));
  return (
    <section className="skills">
      <ol className="skill-road">
        {tracks.map((t, i) => {
          const n = passed(t);
          return (
            <li
              key={t.topic}
              className={n === 3 ? "done" : i === now ? "now" : ""}
              style={{ "--i": i, "--part": n / 3 }}
            >
              <button
                type="button"
                aria-pressed={at === i}
                onClick={() => open(i)}
              >
                <span className="ring">
                  {n === 3 ? <Check aria-hidden="true" /> : i + 1}
                </span>
                <strong>{t.name}</strong>
                <small>{n} из 3</small>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="skill-open panel" key={at}>
        <div className="skill-about">
          <h3>{track.name}</h3>
          <p>{track.description}</p>
          <a className="chip" href={articleURL(byName(track.topic))}>
            <BookOpen />
            Разобрать {track.topic}
          </a>
        </div>
        <ol className="skill-steps">
          {track.units.map((u, i) => {
            const [name, note, Icon] = steps[i],
              ok = done.includes(u.id);
            return (
              <li key={u.id} style={{ "--i": i }}>
                <a
                  href={taskURL(u)}
                  className={ok ? "done" : i === current ? "now" : ""}
                >
                  <span className="step-icon">{ok ? <Check /> : <Icon />}</span>
                  <small>{name}</small>
                  <strong>{u.title}</strong>
                  <span className="step-note">
                    {ok ? "Решено, можно повторить" : note}
                  </span>
                  <ArrowRight className="step-go" />
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
