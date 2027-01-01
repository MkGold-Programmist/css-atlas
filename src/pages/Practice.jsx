import { tr } from "../utils/lang.js";
import { Daily } from "../components/common/Daily";
import { useState } from "react";
import { Trophy, CodeXml, Target } from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { Select, Progress } from "../components/common/Controls.jsx";
import { TaskLine } from "../components/common/TaskLine.jsx";
import { htmlTasks } from "../data/htmlTasks.js";
import { tasks as cssTasks, tiers } from "../data/tasks.js";
import { medals } from "../data/achievements.js";
import { taskURL } from "../utils/routes.js";
export function Practice({ query = "" }) {
  const subject =
    new URLSearchParams(query).get("subject") === "html" ? "html" : "css";
  const tasks = subject === "html" ? htmlTasks : cssTasks;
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
      <nav className="subject" aria-label="Предмет">
        {[
          ["html", "HTML", htmlTasks],
          ["css", "CSS", cssTasks],
        ].map(([id, label, list]) => (
          <a
            key={id}
            href={"#/practice?subject=" + id}
            aria-current={id === subject ? "page" : undefined}
          >
            {label}
            <small>
              {list.filter((t) => done.includes(t.id)).length} из {list.length}
            </small>
          </a>
        ))}
        <a href="#/trainer">
          Тренажёр памяти<small>слова и теги</small>
        </a>
        <a href="#/games">
          Игры<small>на пару минут</small>
        </a>
      </nav>
      <div className="banner">
        <div>
          <div className="row kicker">
            <Target /> {count} из {tasks.length} задач
          </div>
          <h1>
            {tr("Практика")} {subject === "html" ? "HTML" : "CSS"}
          </h1>
          <p>
            {next
              ? "Дальше — " + next.title
              : "Все задания решены! Повторите любое."}
          </p>
          <Progress max={tasks.length} value={count} />
          <div className="row">
            {next && (
              <a className="btn primary" href={taskURL(next)}>
                {count ? tr("Продолжить") : "Начать практику"}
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
      {subject === "css" && <Daily />}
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
