import { useEffect, lazy } from "react";
import { findTask } from "../utils/exercises.js";
import { Quiz } from "./Quiz.jsx";

const Challenge = lazy(() =>
  import("./Challenge.jsx").then(({ Challenge }) => ({ default: Challenge })),
);
const HtmlTask = lazy(() =>
  import("./HtmlTask.jsx").then(({ HtmlTask }) => ({ default: HtmlTask })),
);

// Все задания и проверки живут здесь, чтобы главная страница не загружала их заранее.
export default function TaskRoute({ id, query }) {
  const task = findTask(id);
  useEffect(() => {
    if (task) document.title = task.title + " · CSS Atlas";
  }, [task?.title]);
  if (!task)
    return (
      <div className="page">
        <h1>Страница не найдена</h1>
        <a className="btn" href="#/">
          Каталог
        </a>
      </div>
    );
  if (task.kind === "html") return <HtmlTask key={id} task={task} />;
  const lab = new URLSearchParams(query).get("lab");
  const bound =
    task.lessonLink && lab
      ? {
          ...task,
          lessonLink: task.lessonLink + "&lab=" + encodeURIComponent(lab),
        }
      : task;
  if (task.options) return <Quiz key={id} task={bound} />;
  return (
    <Challenge key={id + query} task={bound} dailyMode={query === "daily=1"} />
  );
}
