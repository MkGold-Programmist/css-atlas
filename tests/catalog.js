import { sample } from "../src/utils/samples.js";
import { specialLessons } from "../src/data/specialLessons.js";
import { group } from "../src/data/browse.js";
import { cssIssue } from "../src/utils/cssIssue.js";
import { combinations } from "../src/data/combinations.js";
import {
  renderRecipe,
  defaults,
  stageStyle,
} from "../src/utils/combinations.js";
import { numericFields, withNumbers } from "../src/utils/numeric.js";
import { describe } from "../src/data/lessonHelp.js";
import { db } from "../src/data/catalog.js";
import { optionsFor } from "../src/utils/lessonOptions.js";
import { buildLesson, codeFor, training } from "../src/utils/lesson.js";
import { verify } from "../src/utils/check.js";
import { tasks } from "../src/data/tasks.js";

export async function checkCatalog({ exercises = true } = {}) {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.style.cssText = "position:fixed;left:-2000px;width:480px;height:255px";
  document.body.append(frame);
  const d = frame.contentDocument;
  const base = d.createElement("style"),
    rule = d.createElement("style");
  d.head.append(base, rule);
  const errors = [],
    same = {},
    unsupported = {},
    generic = {},
    results = {
      properties: 0,
      articles: 0,
      contextual: 0,
      recipes: 0,
      controls: 0,
      live: 0,
      quizzes: 0,
      solutions: 0,
      errors,
      same,
      unsupported,
      generic,
    };
  function check(t) {
    if (!exercises) return;
    results.solutions++;
    const failed = verify(t, t.solution).filter((r) => !r.ok);
    if (failed.length) errors.push([t.id, failed.map((r) => r.key).join()]);
  }
  try {
    for (const a of db.filter((a) => a.type !== "properties")) {
      if (!group(a)) errors.push([a.id, "missing group"]);
      const [html, css] = sample(a);
      if (!css) {
        results.contextual++;
        const lesson = specialLessons[a.n];
        if (
          !lesson?.help ||
          !lesson.code ||
          !lesson.before ||
          !lesson.after ||
          lesson.before === lesson.after
        )
          errors.push([a.id, "missing interactive example"]);
        continue;
      }
      results.articles++;
      d.body.innerHTML = html;
      rule.textContent = css;
      if (
        !d.body.firstElementChild ||
        !rule.sheet.cssRules.length ||
        cssIssue(css)
      )
        errors.push([a.id, cssIssue(css) || "empty sample"]);
    }
    for (const recipe of combinations) {
      for (const edge of ["min", "initial", "max"]) {
        const values = defaults(recipe);
        for (const [name, control] of Object.entries(recipe.controls))
          values[name] = control[edge];
        const { html, css } = renderRecipe(recipe, values);
        base.textContent = stageStyle;
        d.body.innerHTML = html;
        rule.textContent = css;
        if (
          !d.body.firstElementChild?.getBoundingClientRect().width ||
          cssIssue(css) ||
          (recipe.en &&
            !d.getAnimations().length &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches) ||
          !rule.sheet.cssRules.length ||
          /undefined|NaN|{{/.test(css + html)
        )
          errors.push([recipe.id, edge]);
        results.recipes++;
      }
    }
    for (const t of tasks) {
      check(t);
      if (cssIssue(t.solution) || verify(t, t.starter).every((r) => r.ok))
        errors.push([t.id, "invalid exercise"]);
    }
    for (const a of db.filter((a) => a.type === "properties")) {
      results.properties++;
      if (exercises && results.properties % 4 === 0)
        await new Promise((resolve) => setTimeout(resolve, 10));
      const { all, main } = optionsFor(a);
      for (const v of all) {
        try {
          const l = buildLesson(a, v);
          const { key, sel, help } = l.primary;
          if (!help || /undefined|NaN|\[object Object\]/.test(help))
            throw Error("invalid help");
          if (
            /Отключает эффект или|Браузер выбирает поведение|Включает обычный режим|в этом примере используется|Значение «|записано без единицы|использует (проценты|пиксели|размер шрифта)/.test(
              help,
            )
          )
            (generic[a.n] ??= []).push(v);
          const t = training(l);
          d.body.innerHTML = l.html;
          if (!d.querySelector(sel.split("::")[0]))
            throw Error("missing target");
          if (!l.supported) {
            results.quizzes++;
            if (t.options.filter((x) => x === t.answer).length !== 1)
              throw Error("quiz");
            if (main.includes(v)) (unsupported[a.n] ??= []).push(v);
            continue;
          }
          results.live++;
          for (const f of numericFields(key, v)) {
            results.controls++;
            for (const val of [f.min, f.max]) {
              const custom = withNumbers(v, { [f.index]: val + f.unit });
              if (
                !CSS.supports(key, custom) ||
                /NaN|undefined/.test(describe(a, custom))
              )
                throw Error("slider " + custom);
            }
          }
          base.textContent = l.base;
          const [selector, pseudo] = sel.split("::");
          const el = d.querySelector(selector);

          function read(skip) {
            rule.textContent = codeFor(l, l.active, skip);
            const style = d.defaultView.getComputedStyle(
              el,
              pseudo ? "::" + pseudo : null,
            );
            return [
              style.getPropertyValue(key),
              el.offsetWidth,
              el.offsetHeight,
              style.display,
              style.color,
              style.backgroundColor,
              style.fontSize,
            ].join("|");
          }
          if (cssIssue(codeFor(l, l.active)) || cssIssue(l.base))
            throw Error("editor rejects example");
          const before = read(true),
            after = read(false);
          if (before === after) (same[a.n] ??= []).push(v);
          if (!rule.sheet.cssRules[0]?.style?.length) throw Error("empty rule");
          check(t);
          if (t.continuation) check(t.continuation);
        } catch (e) {
          errors.push([a.n, v, String(e)]);
        }
      }
    }
    return results;
  } finally {
    frame.remove();
  }
}
