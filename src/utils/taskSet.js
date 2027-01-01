import { tasks } from "../data/tasks.js";
import { htmlTasks } from "../data/htmlTasks.js";
import { matches } from "../data/matches.js";
import { projects, projectURL } from "../data/projects.js";
import { taskURL } from "./routes.js";
// Всё, что учитель может положить в подборку. Номер задания хранится прямо в ссылке.
export const shelves = [
  ["html", "HTML", htmlTasks.map((t) => [t.id, t.title, t.tier, taskURL(t)])],
  ["css", "CSS", tasks.map((t) => [t.id, t.title, t.tier, taskURL(t)])],
  [
    "match",
    "Повтори картинку",
    matches.map((m, i) => [
      "match-" + m.id,
      m.title,
      i < 4 ? 0 : i < 8 ? 1 : 2,
      "#/play?mode=match&level=" + m.id,
    ]),
  ],
  [
    "project",
    "Проекты",
    projects.map((p, i) => ["project-" + p.id, p.title, i, projectURL(p.id)]),
  ],
].map(([id, name, list]) => [
  id,
  name,
  list.map(([key, title, tier, url]) => ({
    id: key,
    title,
    tier,
    url,
    kind: name,
  })),
]);
const all = new Map(
  shelves.flatMap(([, , list]) => list.map((x) => [x.id, x])),
);
export const maxTasks = 30;
export const setURL = ({ title, note, ids }) =>
  "#/set?" +
  new URLSearchParams({
    ...(title.trim() ? { title: title.trim() } : {}),
    ...(note.trim() ? { note: note.trim() } : {}),
    tasks: ids.join("."),
  });
export function readSet(query) {
  const params = new URLSearchParams(query);
  const ids = [...new Set((params.get("tasks") || "").split("."))];
  return {
    title: (params.get("title") || "").slice(0, 80),
    note: (params.get("note") || "").slice(0, 400),
    items: ids
      .map((id) => all.get(id))
      .filter(Boolean)
      .slice(0, maxTasks),
  };
}
export const itemById = (id) => all.get(id);
export const passed = (x, { done, works, match }) =>
  x.id.startsWith("match-")
    ? match[x.id.slice(6)] === 100
    : x.id.startsWith("project-")
      ? works.made.includes(x.id.slice(8))
      : done.includes(x.id);
