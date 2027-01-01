// Карта ученика. Шаг острова — это обычное задание с проверкой, последний шаг — маленький проект.
import { tasks } from "./tasks.js";
import { htmlTasks } from "./htmlTasks.js";
import { projectById, projectURL } from "./projects.js";
import { taskURL } from "../utils/routes.js";

const all = new Map([...tasks, ...htmlTasks].map((t) => [t.id, t]));
const island = (id, title, about, ids, project) => ({
  id,
  title,
  about,
  steps: [
    ...ids.split(" ").map((key) => {
      const t = all.get(key);
      return { id: key, title: t.title, brief: t.brief, url: taskURL(t) };
    }),
    {
      id: "project-" + project,
      project,
      title: projectById(project).title,
      brief: projectById(project).brief,
      url: projectURL(project),
    },
  ],
});
export const islands = [
  island(
    "html",
    "HTML",
    "Из чего состоит страница",
    "html-hello html-shopping html-link html-photo html-page",
    "card",
  ),
  island(
    "text",
    "Текст",
    "Цвет, размер и характер букв",
    "ink type bold path-1-0 poster",
    "menu",
  ),
  island(
    "layout",
    "Раскладка",
    "Как поставить блоки туда, куда нужно",
    "inset space path-4-0 path-4-1 path-5-0",
    "city",
  ),
];
export const road = islands.flatMap((x, i) =>
  x.steps.map((s, k) => ({ ...s, island: i, at: k })),
);
