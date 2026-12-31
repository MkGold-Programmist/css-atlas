import { typedKey, withNumbers } from "./numeric";
import { tuneScene } from "./workshop";
import { dress } from "../data/experiments";
import { describe } from "../data/lessonHelp";
import { buildLesson } from "./lesson";
import { settingsFor, colorKey } from "./workshop";
import { optionsFor } from "./lessonOptions";
import { byName } from "../data/catalog";
import { numericFields } from "./numeric";
import { articleURL } from "./routes";

const hex = (v) => typeof v === "string" && /^#[\da-f]{6}$/i.test(v);
export function snapshot(a, value, state) {
  const {
    count,
    tab,
    rules,
    paint,
    inks,
    edits,
    sceneWidth,
    device,
    chosen,
    preset,
    mode,
  } = state;
  return (
    articleURL(a) +
    "?" +
    new URLSearchParams({
      preview: value,
      lab: JSON.stringify({
        version: 1,
        count,
        tab,
        rules,
        paint,
        inks,
        edits,
        sceneWidth,
        device,
        chosen,
        preset,
        mode,
      }),
    })
  );
}
export function restore(a, value, raw) {
  if (!raw || raw.length > 12000 || !optionsFor(a).all.includes(value))
    return null;
  try {
    const data = JSON.parse(raw);
    if (data.version !== 1) return null;
    const lesson = buildLesson(a, value),
      list = settingsFor(lesson),
      out = { inks: {}, edits: {} };
    if (data.rules) {
      out.rules = {};
      for (const { key, val } of list) {
        const v = data.rules[key];
        if (typeof v !== "string" || v.length > 512 || !CSS.supports(key, v))
          continue;
        const choices = [val, ...optionsFor(byName(key)).all];
        // Only allow known templates, color picks and changes to numeric tokens.
        const pattern = (s) =>
          s.replace(/(?<![\w.#])-?\d*\.?\d+(?![\d.])/g, "#");
        if (
          choices.includes(v) ||
          (colorKey(key) && hex(v)) ||
          (!/[;{}\\]|url\s*\(/i.test(v) &&
            (typedKey(key) || choices.some((c) => pattern(c) === pattern(v))))
        )
          out.rules[key] = v;
      }
    }
    if (Number.isInteger(data.count) && data.count >= 2 && data.count <= 8)
      out.count = data.count;
    if (
      Number.isInteger(data.sceneWidth) &&
      data.sceneWidth >= 120 &&
      data.sceneWidth <= 420
    )
      out.sceneWidth = data.sceneWidth;
    if ([360, 768, 1200].includes(data.device)) out.device = data.device;
    if (data.tab === "item" && list.some((e) => e.sel !== ".box"))
      out.tab = "item";
    if (list.some((e) => e.key === data.chosen)) out.chosen = data.chosen;
    if (data.mode === "simple" || data.mode === "pro") out.mode = data.mode;
    if (hex(data.paint) && colorKey(a.n)) out.paint = data.paint;
    if (
      a.n === "display" &&
      lesson.kind === "flex" &&
      Number.isInteger(data.preset) &&
      data.preset >= 0 &&
      data.preset < 7
    )
      out.preset = data.preset;
    for (const m of value.matchAll(/#[0-9a-f]{6}/gi))
      if (hex(data.inks?.[m.index])) out.inks[m.index] = data.inks[m.index];
    for (const { index, min, max, unit } of numericFields(
      lesson.primary.key,
      value,
    )) {
      const v = data.edits?.[index],
        n = parseFloat(v);
      if (n >= min && n <= max && v === n + unit) out.edits[index] = v;
    }
    return out;
  } catch {
    return null;
  }
}
export function renderExperiment(lesson, entries, session, rules, count) {
  if (!lesson) return {};
  const { a, v: value } = lesson;
  const { edits = {}, paint, sceneWidth = 220 } = session;
  const current =
    lesson &&
    (paint ||
      withNumbers(
        value.replace(
          /#[0-9a-f]{6}/gi,
          (color, offset) => session.inks?.[offset] || color,
        ),
        edits,
      ));
  const edited = current !== value;
  const active = entries
    .filter((e) => rules[e.key])
    .map((e) => ({
      ...e,
      val: rules[e.key],
      help: describe(byName(e.key), rules[e.key]),
    }));
  const example =
    lesson &&
    dress(
      tuneScene(
        {
          ...lesson,
          active,
          primary: {
            ...lesson.primary,
            val: current,
            help: edited ? describe(a, current) : lesson.primary.help,
          },
          base:
            a.n === "text-overflow"
              ? lesson.base + " .box{width:" + sceneWidth + "px;max-width:100%}"
              : lesson.base,
        },
        rules,
        count,
      ),
      session.preset,
    );

  return { current, active, example, edited };
}
