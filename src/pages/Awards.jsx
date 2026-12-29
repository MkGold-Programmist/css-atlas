import {
  GraduationCap,
  Trophy,
  Zap,
  Rocket,
  Palette,
  Crown,
  Gem,
  Compass,
  Boxes,
  Footprints,
  Tags,
  LayoutTemplate,
  Award,
  Wrench,
  BookOpen,
} from "lucide-react";
import { GameProgress } from "../components/lessons/Arcade";
import { Backup } from "../components/common/Backup.jsx";
import { useApp } from "../context/AppContext.js";
import { Progress } from "../components/common/Controls.jsx";
import { TaskLine } from "../components/common/TaskLine.jsx";
import { achievements, medals } from "../data/achievements.js";
import { findTask } from "../utils/exercises.js";

const symbols = [
  Footprints,
  Rocket,
  Zap,
  Gem,
  Compass,
  Palette,
  Boxes,
  Crown,
  Trophy,
  Tags,
  LayoutTemplate,
  Award,
  Wrench,
  BookOpen,
];
export function Awards() {
  const { done, journey, words } = useApp();
  const recent = done.slice(-5).reverse().map(findTask).filter(Boolean);
  return (
    <div className="page">
      <div className="row">
        <a href="#/practice" className="crumb">
          Практика
        </a>
        <span className="points">
          <Zap />
          {journey.xp} XP
        </span>
      </div>
      <h1>Мои достижения</h1>
      <p className="lead">
        Открыто {medals(done).length} из {achievements.length}. Решено задач —{" "}
        {done.length}.
      </p>
      <div className="row kicker">
        <Trophy />
        Ежедневные бонусы · {journey.days.length} за всё время · Серия в днях ·{" "}
        {journey.streak}
      </div>
      <a className="row kicker" href="#/trainer">
        <GraduationCap />
        Выучено слов · {words.count}
      </a>
      <GameProgress />
      <div className="awards">
        {achievements.map(([name, desc, count, max], i) => {
          let Icon = symbols[i] ?? Trophy,
            n = Math.min(count(done), max);
          return (
            <section
              key={name}
              className={"panel award " + (n === max ? "unlocked" : "")}
            >
              <span className="medal">
                <Icon />
              </span>
              <h3>{name}</h3>
              <p>{desc}</p>
              <small>{n === max ? "Получено" : n + " из " + max}</small>
              <Progress max={max} value={n} />
            </section>
          );
        })}
      </div>
      {recent.length ? (
        <>
          <h2>Недавние решения</h2>
          {recent.map((t) => (
            <TaskLine key={t.id} t={t} />
          ))}
        </>
      ) : (
        <a className="btn primary" href="#/practice">
          Перейти к задачам
        </a>
      )}
      <Backup />
    </div>
  );
}
