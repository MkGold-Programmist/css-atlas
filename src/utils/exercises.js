import { htmlTasks } from "../data/htmlTasks.js";
import { dailyTask } from "../data/daily";
import { findTraining } from "./lesson.js";
import { tasks } from "../data/tasks.js";
import { db } from "../data/catalog.js";
import { value } from "./samples.js";
export function drill(a) {
  if (!a || a.type !== "properties") return null;
  let key = a.n === "--*" ? "--accent" : a.n;
  let choices = [
    value(a.row),
    ...String(a.s)
      .split(" | ")
      .filter((s) => /^[a-z-]+$/.test(s)),
    "12px",
    "2",
    "50%",
    "auto",
    "none",
    "inherit",
  ];
  let v = choices.find(
    (v) => v && v !== "initial" && v !== a.i && CSS.supports(key, v),
  );
  if (!v || !CSS.supports(key, "initial")) return null;
  let start = [
    "initial",
    "inherit",
    "none",
    "auto",
    "0",
    "1",
    "block",
    "normal",
    "red",
    "8px",
    "solid",
    "center",
    ...choices,
  ].find((x) => x !== v && x !== a.i && CSS.supports(key, x));
  return {
    id: "drill-" + a.id,
    article: a,
    requested: v,
    tier: a.level,
    title: key,
    topics: [a.n],
    brief: "Задайте элементу .box свойство " + key + " со значением " + v + ".",
    hint: "После названия свойства поставьте двоеточие, затем значение и точку с запятой.",
    starter: ".box {\n  \n}",
    solution: ".box {\n  " + key + ": " + v + ";\n}",
    extra: ".box{" + key + ": " + (start || "initial") + "}",
    checks: [{ sel: ".box", key }],
    xp: 10,
  };
}
export const findTask = (id) =>
  (/^day-[0-9]{1,7}$/.test(id) && dailyTask(Number(id.slice(4)))) ||
  (id.startsWith("lesson:") && findTraining(id)) ||
  tasks.find((t) => t.id === id) ||
  htmlTasks.find((t) => t.id === id) ||
  drill(db.find((a) => "drill-" + a.id === id)) ||
  quiz(db.find((a) => "quiz-" + a.id === id));
export function quiz(a) {
  if (!a) return null;
  const pos = db.indexOf(a);
  const field = a.type === "units" ? "desc" : "s";
  const answer = a[field];
  if (!answer) return null;
  const candidates = [
    ...new Set(
      db
        .filter((x) => x.type === a.type && x[field] && x[field] !== answer)
        .map((x) => x[field]),
    ),
  ];
  const options = [
    candidates[pos % candidates.length],
    candidates[(pos + 9) % candidates.length],
  ];
  options.splice((pos * 7 + 1) % 3, 0, answer);
  return {
    id: "quiz-" + a.id,
    article: a,
    title: a.n,
    topics: [a.n],
    brief:
      field === "desc"
        ? "Что означает эта единица измерения?"
        : "Какая запись синтаксиса приведена для этой темы в справочнике?",
    options,
    answer,
    xp: 10,
    tier: a.level,
  };
}
