import { tasks } from "./tasks.js";
import { htmlTasks } from "./htmlTasks.js";
const solvedHTML = (s) => htmlTasks.filter((t) => s.includes(t.id)).length;
export const achievements = [
  [
    "Следопыт",
    "Завершите восемь тем от основ до анимаций",
    (s) => s.filter((id) => id.startsWith("path-")).length,
    24,
  ],
  ["Старт", "Решите первую задачу", (s) => s.length, 1],
  ["Набираю ход", "Решите пять разных задач", (s) => s.length, 5],
  ["Коллекционер", "Решите 15 разных задач", (s) => s.length, 15],
  [
    "Исследователь",
    "Пройдите 3 упражнения из статей",
    (s) =>
      s.filter((id) => id.startsWith("drill-") || id.startsWith("lesson:"))
        .length,
    3,
  ],
  [
    "Дизайнер",
    "Завершите первый уровень",
    (s) => tasks.filter((t) => !t.tier && s.includes(t.id)).length,
    tasks.filter((t) => !t.tier).length,
  ],
  [
    "Архитектор",
    "Решите задачи «Ритм сетки», «Мозаика» и «Автосетка»",
    (s) =>
      ["tracks", "mosaic", "elastic"].filter((id) => s.includes(id)).length,
    3,
  ],
  [
    "Эксперт",
    "Пройдите все экспертные задачи",
    (s) => tasks.filter((t) => t.tier === 4 && s.includes(t.id)).length,
    4,
  ],
  [
    "Мастер CSS",
    "Завершите весь маршрут",
    (s) => tasks.filter((t) => s.includes(t.id)).length,
    tasks.length,
  ],
  ["Первый тег", "Решите задание по HTML", solvedHTML, 1],
  ["Верстальщик", "Решите 10 заданий по HTML", solvedHTML, 10],
  ["Мастер HTML", "Решите все задания по HTML", solvedHTML, htmlTasks.length],
  [
    "Мастерская",
    "Почините три чужих кода",
    (s) =>
      ["html-broken-list", "html-broken-page", "html-access"].filter((id) =>
        s.includes(id),
      ).length,
    3,
  ],
  [
    "Книгочей",
    "Ответьте на вопросы шести тем",
    (s) => s.filter((id) => id.startsWith("topic-")).length,
    6,
  ],
];
export const medals = (done) =>
  achievements.filter(([, , count, max]) => count(done) >= max);
export const experience = (done) =>
  done.reduce(
    (sum, id) =>
      sum + ([...tasks, ...htmlTasks].find((t) => t.id === id)?.xp || 10),
    0,
  );
