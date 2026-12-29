import { specialLessons } from "./specialLessons";
import { legacyName } from "./legacy.js";
import { rareSubject } from "./rareProperties.js";
import { data as reference } from "./reference.js";
import { examples } from "./examples.js";
import { groups, notes, hint, hints } from "./descriptions.js";
const data = {
  ...reference,
  functions: [...reference.functions],
  units: [...reference.units],
};
data.functions.push(
  [
    "repeat()",
    "repeat( <positive-integer> | auto-fill | auto-fit, <track-list> )",
    null,
    null,
    "standard",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/repeat",
    "CSS Grid Layout",
  ],
  [
    "url()",
    "url( <string> | <url-token> )",
    null,
    null,
    "standard",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/url_function",
    "CSS Values and Units",
  ],
);
Object.assign(notes, {
  "repeat()": "Повторяет шаблон дорожек в сетке Grid",
  "url()": "Указывает путь к ресурсу, например к фоновому изображению",
  top: "Задаёт смещение от верхнего края для позиционируемого элемента",
  bottom: "Задаёт смещение от нижнего края для позиционируемого элемента",
  left: "Задаёт смещение от левого края для позиционируемого элемента",
  right: "Задаёт смещение от правого края для позиционируемого элемента",
});
for (let [u, t] of Object.entries({
  w: "ширины",
  h: "высоты",
  i: "размера по оси строки",
  b: "размера по оси блока",
  min: "меньшей стороны",
  max: "большей стороны",
})) {
  for (let [prefix, kind] of Object.entries({
    v: "",
    sv: "малой ",
    lv: "большой ",
    dv: "динамической ",
  }))
    notes[prefix + u] = "1% " + t + " " + kind + "области просмотра";
  notes["cq" + u] = "1% " + t + " контейнера запроса";
}
for (let u of ["cap", "ch", "ic", "ex"])
  notes["r" + u] = notes[u] + " (относительно корня)";
for (let u of [
  "%",
  "lh",
  "rlh",
  "rcap",
  "rch",
  "ric",
  "rex",
  ...Object.keys(notes).filter((k) =>
    /^(cq|[sld]?v)(w|h|b|i|min|max)$/.test(k),
  ),
]) {
  if (!data.units.some((r) => r[0] === u))
    data.units.push([
      u,
      null,
      null,
      null,
      "standard",
      null,
      "CSS Values and Units",
    ]);
}
Object.assign(hints, notes);
for (let [name] of data.functions) {
  let property = name.slice(0, -2);
  if (!notes[name] && examples[property]) notes[name] = examples[property][0];
}

const types = {
    properties: "Свойства",
    selectors: "Селекторы",
    functions: "Функции",
    atRules: "@-правила",
    units: "Единицы",
  },
  levels = ["Начальный", "Средний", "Продвинутый"],
  statusName = {
    standard: "Стандарт",
    experimental: "Экспериментальное",
    obsolete: "Устаревшее",
    nonstandard: "Нестандартное",
    "non-standard": "Нестандартное",
  };
const db = Object.entries(types).flatMap(([type, label]) =>
    data[type].map((row) => {
      let [n, s, i, h, status, url, g] = row,
        group = groups.find((a) => a[0].test(n)),
        cat = type === "properties" ? group[1] : label,
        desc =
          specialLessons[n]?.help.split(". ")[0] ||
          examples[n]?.[0] ||
          (type === "properties" && (rareSubject(n) || legacyName(n))) ||
          notes[n] ||
          (type === "properties"
            ? hint(n) || group[2]
            : type === "selectors"
              ? n.startsWith("::")
                ? "Псевдоэлемент"
                : n.startsWith(":")
                  ? "Псевдокласс"
                  : "Селектор CSS"
              : type === "units"
                ? "Единица измерения"
                : type === "atRules"
                  ? "Управляющее правило CSS"
                  : "Функция CSS"),
        level =
          /^(border-radius|background|color|width|height|padding|margin|font-size|display|opacity|border|background-color|font-weight|font-family|text-align|:hover|px|em|rem|vh|vw|cursor|text-decoration|line-height|font-style|gap|visibility|letter-spacing|text-transform|rgb\(\))$/.test(
            n,
          )
            ? 0
            : (status && status != "standard") ||
                /^(anchor|scroll|mask|offset|clip|animation|timeline|view|container|@|--|:has|grid-template-areas|backdrop|mix-|perspective|isolation)/.test(
                  n,
                ) ||
                cat === "SVG"
              ? 2
              : 1;
      return {
        n,
        s:
          n === "param()" ? "param( <dashed-ident>, <declaration-value>? )" : s,
        i,
        h,
        status,
        url,
        g,
        type,
        cat,
        desc,
        level,
        row,
        id: type + "~" + n,
      };
    }),
  ),
  popular = Object.keys(examples);
db.sort(
  (a, b) =>
    (popular.includes(a.n) ? popular.indexOf(a.n) : 999) -
    (popular.includes(b.n) ? popular.indexOf(b.n) : 999),
);
const entryByName = new Map(db.map((a) => [a.n, a]));
export const byName = (name) => entryByName.get(name);
export { db, types, levels, statusName };
