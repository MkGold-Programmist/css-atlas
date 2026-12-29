import { dailyTask } from "../src/data/daily";
import { db, byName } from "../src/data/catalog";
import {
  contextFor,
  groupedURL,
  settingsFor,
  startRules,
  tuneScene,
} from "../src/utils/workshop";
import { buildLesson, codeFor } from "../src/utils/lesson";
import { optionsFor } from "../src/utils/lessonOptions";
import { verify } from "../src/utils/check";

export async function checkWorkshop(days = 32) {
  const errors = [],
    result = { errors, days, groups: 0, examples: 0 };
  for (let i = 0; i < days; i++) {
    const task = dailyTask(21000 + i);
    if (
      verify(task, task.starter).every((r) => r.ok) ||
      verify(task, task.solution).some((r) => !r.ok)
    )
      errors.push(["daily", task.id]);
    if (!(i % 24)) await new Promise((resolve) => setTimeout(resolve, 1));
  }
  for (const a of db.filter((a) => a.type === "properties")) {
    const group = contextFor(a);
    if (group) {
      const parent = byName(group.parent);
      const params = new URLSearchParams(groupedURL(a).split("?")[1]);
      const lesson = buildLesson(parent, params.get("preview"));
      const fields = settingsFor(lesson);
      const rules = startRules(lesson, fields, a.n);
      if (
        !rules[a.n] ||
        !fields.some((f) => f.key === a.n) ||
        !CSS.supports(a.n, rules[a.n])
      )
        errors.push(["group", a.n, lesson.v]);
      result.groups++;
    }
    for (const v of optionsFor(a).all) {
      const lesson = buildLesson(a, v);
      if (!lesson.supported) continue;
      const fields = settingsFor(lesson);
      const rules = startRules(lesson, fields);
      const example = tuneScene(lesson, rules, 3);
      const css = codeFor(
        example,
        fields.filter((f) => rules[f.key]),
      );
      if (!css || css.includes("undefined") || !example.html)
        errors.push([a.n, v]);
      result.examples++;
    }
  }
  return result;
}
