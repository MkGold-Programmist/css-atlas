import { useApp } from "../context/AppContext";
import { TopicList } from "./Topics.jsx";
import { currentTags } from "../data/htmlTags.js";
import { goals } from "../hooks/useJourney";
import { Progress } from "../components/common/Controls";
import { Daily } from "../components/common/Daily";
import { ArrowRight, Compass } from "lucide-react";
import { tiers } from "../data/tasks";
import { taskURL } from "../utils/routes";
import { TaskLine } from "../components/common/TaskLine.jsx";
import { byName } from "../data/catalog.js";
import { tasks } from "../data/tasks.js";
import { courses } from "../data/courses.js";
import { SkillMap } from "../components/lessons/SkillMap.jsx";
import { Journey } from "../components/path/Journey.jsx";
import { useLocal } from "../hooks/useLocal.js";
import { passed, readSet } from "../utils/taskSet.js";
import { tr } from "../utils/lang.js";
import { Today } from "../components/lessons/Today.jsx";
import { articleURL } from "../utils/routes.js";

// Последняя подборка учителя, которую открывали на этом устройстве.
function FromTeacher() {
  const app = useApp();
  const [link] = useLocal("atlas-set", ""),
    [match] = useLocal("atlas-match", {});
  const { title, items } = readSet(link);
  if (!items.length) return null;
  const count = items.filter((x) => passed(x, { ...app, match })).length;
  return (
    <a className="from-teacher" href={"#/set?" + link}>
      <strong>{title || "Подборка заданий"}</strong>
      <span>
        Задания от учителя · {count} из {items.length}
      </span>
      <ArrowRight />
    </a>
  );
}
export function Learn() {
  const {
    done,
    words,
    journey: { goal, setGoal, start, setStart, route, next },
  } = useApp();
  const count = route.filter((t) => done.includes(t.id)).length;
  return (
    <div className="page">
      <h1>
        {tr("Обучение")} <em>{tr("с нуля")}</em>
      </h1>
      <p className="lead">
        {tr("Три острова, на каждом пять заданий и свой маленький проект.")}
      </p>
      <FromTeacher />
      <Journey />
      <h2>{tr("Сегодня")}</h2>
      <Today />
      <h2>Карта навыков</h2>
      <p>
        Восемь навыков по три шага. Нажмите на кружок, чтобы увидеть задания.
      </p>
      <SkillMap />
      <Daily />
      <h2>Темы простыми словами</h2>
      <TopicList />
      <div className="start-path">
        <a href="#/birth">
          <strong>Рождение страницы</strong>
          <span>Как текст превращается в сайт за девять шагов</span>
          <ArrowRight />
        </a>
        <a href="#/html">
          <strong>Теги HTML</strong>
          <span>
            Выучено {currentTags.filter((t) => words.learned(t.id)).length} из{" "}
            {currentTags.length}
          </span>
          <ArrowRight />
        </a>
        <a href="#/combinations">
          <strong>Готовые примеры</strong>
          <span>Как свойства работают вместе</span>
          <ArrowRight />
        </a>
      </div>
      <details className="all-steps">
        <summary>Все задания CSS списком</summary>
        <section className="panel path-card">
          <div>
            <div className="kicker">
              <Compass /> Мой маршрут · {count} из {route.length}
            </div>
            <h2>{next ? next.title : "Маршрут пройден!"}</h2>
            <p>
              {next
                ? next.brief
                : "Выберите новую цель или повторите пройденные задачи."}
            </p>
            <Progress value={count} max={route.length} />
            {next && (
              <a className="btn primary" href={taskURL(next)}>
                {count ? "Продолжить" : "Начать"}
                <ArrowRight />
              </a>
            )}
          </div>
          <div className="path-settings">
            <label>
              Моя цель
              <select value={goal} onChange={(e) => setGoal(e.target.value)}>
                {Object.entries(goals).map(([k, [label]]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Начать с уровня
              <select
                value={start}
                onChange={(e) => setStart(Number(e.target.value))}
              >
                {tiers.map((t, i) => (
                  <option key={t} value={i}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <small>При смене маршрута решения сохраняются.</small>
          </div>
        </section>
        <h2>Этапы маршрута</h2>
        {tiers.map((tier, i) => {
          const items = route.filter((t) => t.tier === i);
          const complete = items.filter((t) => done.includes(t.id)).length;
          return (
            items.length > 0 && (
              <details
                key={goal + start + tier}
                open={next?.tier === i}
                className="panel path-stage"
              >
                <summary>
                  {i + 1}. {tier}{" "}
                  <small>
                    {complete} из {items.length}
                  </small>
                </summary>
                {items.map((t) => (
                  <TaskLine key={t.id} t={t} />
                ))}
              </details>
            )
          );
        })}
      </details>
      <h2>Библиотека тем</h2>
      <div className="lessons">
        {courses.map(([title, desc, names, id]) => (
          <section className="panel lesson" key={id}>
            <h3>{title}</h3>
            <p>{desc}</p>
            <div className="row">
              {names.split(" ").map((n) => (
                <a className="chip" key={n} href={articleURL(byName(n))}>
                  {n}
                </a>
              ))}
            </div>
            <TaskLine t={tasks.find((t) => t.id === id)} />
          </section>
        ))}
      </div>
    </div>
  );
}
