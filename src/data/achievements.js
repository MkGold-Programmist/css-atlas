import { tasks } from "./tasks.js";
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
];
export const medals = (done) =>
  achievements.filter(([, , count, max]) => count(done) >= max);
export const experience = (done) =>
  done.reduce((sum, id) => sum + (tasks.find((t) => t.id === id)?.xp || 10), 0);
