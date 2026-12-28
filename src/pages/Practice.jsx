import { Daily } from "../components/common/Daily";
import { useState } from "react";
import { Trophy, CodeXml, Target } from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { Select, Progress } from "../components/common/Controls.jsx";
import { TaskLine } from "../components/common/TaskLine.jsx";
import { tasks, tiers } from "../data/tasks.js";
import { medals } from "../data/achievements.js";
import { taskURL } from "../utils/routes.js";
export function Practice() {
  const { done } = useApp();
  const [tier, setTier] = useState(""),
    [status, setStatus] = useState(""),
    [q, search] = useState("");
  const next = tasks.find((t) => !done.includes(t.id)),
    count = tasks.filter((t) => done.includes(t.id)).length;
  const visible = tasks.filter(
    (t) =>
      (!tier || tier === tiers[t.tier]) &&
      (!status || done.includes(t.id) === (status === "Решённые")) &&
      [t.title, ...t.topics]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="page">
      <div className="banner">
        <div>
          <div className="row kicker">
            <Target /> {count} из {tasks.length} задач
          </div>
          <h1>Практика CSS</h1>
          <p>
            {next
              ? "Дальше — " + next.title
              : "Маршрут завершён! Повторите любую тему."}
          </p>
          <Progress max={tasks.length} value={count} />
          <div className="row">
            {next && (
              <a className="btn primary" href={taskURL(next)}>
                {count ? "Продолжить" : "Начать практику"}
              </a>
            )}
            <a href="#/awards" className="btn">
              <Trophy />
              Достижения · {medals(done).length}
            </a>
          </div>
        </div>
        <div className="orbit">
          <div>
            <CodeXml />
          </div>
        </div>
      </div>
      <Daily />
      <div className="toolbar">
        <h2>
          Задачи <span>{visible.length}</span>
        </h2>
        <div className="filters">
          <input
            className="control"
            placeholder="Поиск по теме"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <Select
            value={tier}
            onChange={setTier}
            items={tiers}
            name="Все уровни"
          />
          <Select
            value={status}
            onChange={setStatus}
            items={["Решённые", "Нерешённые"]}
            name="Все статусы"
          />
        </div>
      </div>
      {visible.map((t) => (
        <TaskLine t={t} key={t.id} />
      ))}
      {!visible.length && (
        <p>
          Подходящих задач нет.{" "}
          <button
            className="chip"
            onClick={() => {
              setStatus("");
              setTier("");
              search("");
            }}
          >
            Сбросить фильтры
          </button>
        </p>
      )}
    </div>
  );
}
