import { byName } from "../data/catalog";
import { partners, demoValues, layoutKind } from "../data/companions";
import { optionsFor } from "./lessonOptions";
import { articleURL } from "./routes";

export const modes = [
  "flex",
  "grid",
  "block",
  "inline",
  "inline-block",
  "none",
];
const bundles = [
  ["display", "flex"],
  ["display", "grid"],
  ["position", "relative", ["top", "right", "bottom", "left", "z-index"]],
  [
    "background",
    "linear-gradient(120deg, #8055ef, #29cbb1)",
    [
      "background-position",
      "background-size",
      "background-repeat",
      "background-blend-mode",
    ],
  ],
  ["border", null, ["border-color", "border-width", "border-style"]],
  [
    "outline",
    null,
    ["outline-width", "outline-color", "outline-style", "outline-offset"],
  ],
  [
    "animation",
    null,
    [...partners(byName("animation"), "").flat(), "animation-play-state"],
  ],
  ["transition", null],
  ["transform", null, ["transform-origin"]],
  ["object-fit", "cover", ["object-position"]],
  ["list-style-type", "disc", ["list-style-position"]],
  ["column-count", "2", ["column-rule", "column-width"]],
  [
    "scroll-snap-type",
    "x mandatory",
    ["scroll-snap-align", "scroll-snap-stop"],
  ],
];
const relations = new Map();
for (const [parent, preview, subset] of bundles) {
  const a = byName(parent);
  for (const key of subset || partners(a, preview).flat()) {
    if (
      !byName(key) ||
      key === parent ||
      (parent === "animation" && !key.startsWith("animation-")) ||
      (parent === "transition" && !key.startsWith("transition-"))
    )
      continue;
    if (!relations.has(key)) relations.set(key, []);
    relations.get(key).push({ parent, preview });
  }
}
export function contextFor(a, category) {
  const groups = a.type === "properties" && relations.get(a.n);
  if (!groups) return;
  return groups.find((g) => g.preview === category?.toLowerCase()) || groups[0];
}
export function groupedURL(a, category, val) {
  const bundle = contextFor(a, category);
  if (!bundle) return;
  const { parent, preview } = bundle;
  const main = optionsFor(byName(parent)).main;
  const selected = main.includes(preview) ? preview : main[0];
  const args = new URLSearchParams({ preview: selected, focus: a.n });
  if (val) args.set("setting", val);
  return articleURL(byName(parent)) + "?" + args;
}
export function displayURL(mode) {
  return articleURL(byName("display")) + "?preview=" + mode;
}
export function colorKey(key) {
  return (
    /(^color$|-color$|^fill$|^stroke$|^background$)/.test(key) &&
    CSS.supports(key, "#0284c7")
  );
}
const pairs = {
  border: ["border-color", "border-width", "border-style"],
  outline: ["outline-width", "outline-color", "outline-style"],
  background: [
    "background-color",
    "background-blend-mode",
    "background-origin",
    "background-clip",
  ],
  color: ["background-color", "text-shadow", "font-family", "font-style"],
  "box-shadow": ["border-radius", "background-color", "width"],
  "column-count": ["column-rule", "column-width"],
  animation: ["animation-play-state"],
  "list-style-type": ["list-style-position"],
  "text-decoration": [
    "text-decoration-color",
    "text-decoration-style",
    "text-decoration-thickness",
  ],
  "scroll-snap-type": ["scroll-snap-align", "scroll-snap-stop"],
};
const presets = {
  "border-style": "dashed",
  "outline-style": "dotted",
  "border-width": "6px",
  "outline-width": "4px",
  "border-color": "#157c84",
  "outline-color": "#df4f75",
  "animation-play-state": "paused",
  "scroll-snap-align": "center",
  "scroll-snap-stop": "always",
  "text-shadow": "2px 2px 0 #ffb6cd",
};
export function settingsFor(lesson) {
  const { a, extras, v } = lesson;
  if (!lesson.supported || (a.n === "display" && v === "none")) return [];
  let list = extras.filter(
    (e) =>
      !a.n.startsWith(e.key + "-") && !(a.n === "color" && e.key === "color"),
  );
  for (const key of pairs[a.n] || []) {
    const prop = byName(key);
    if (!prop || list.some((e) => e.key === key)) continue;
    const val = presets[key] || demoValues[key] || optionsFor(prop).main[0];
    if (CSS.supports(key, val))
      list.push({
        key,
        sel: key.startsWith("scroll-snap-") ? ".box > *" : ".box",
        val,
        help: prop.desc,
      });
  }
  return list;
}
const conflicts = [
  ["flex-flow", "flex-direction", "flex-wrap"],
  ["flex", "flex-basis", "flex-shrink", "flex-grow"],
  ["gap", "row-gap", "column-gap"],
  [
    "grid",
    "grid-template-columns",
    "grid-template-rows",
    "grid-auto-flow",
    "grid-template-areas",
    "grid-auto-rows",
    "grid-auto-columns",
    "grid-template",
  ],
  [
    "grid-template",
    "grid-template-columns",
    "grid-template-rows",
    "grid-template-areas",
  ],
  ["place-items", "justify-items", "align-items"],
  ["place-content", "justify-content", "align-content"],
  ["place-self", "justify-self", "align-self"],
  [
    "grid-area",
    "grid-column",
    "grid-row",
    "grid-column-start",
    "grid-column-end",
    "grid-row-start",
    "grid-row-end",
  ],
  ["grid-column", "grid-column-start", "grid-column-end"],
  ["grid-row", "grid-row-start", "grid-row-end"],
];
export function updateRules(state, k, value) {
  const next = { ...state, [k]: value };
  if (!value) return next;
  for (const [short, ...long] of conflicts) {
    if (k === short) for (const field of long) delete next[field];
    if (long.includes(k)) delete next[short];
  }

  return next;
}
export function startRules(lesson, list, focus, setting) {
  let data = Object.fromEntries(lesson.active.map((e) => [e.key, e.val]));
  const found = list.find((e) => e.key === focus);
  if (found) {
    const valid =
      optionsFor(byName(focus)).all.includes(setting) &&
      CSS.supports(focus, setting);
    data = updateRules(data, focus, valid ? setting : found.val);
    if (lesson.kind === "flex" && ["align-content", "row-gap"].includes(focus))
      data["flex-wrap"] = "wrap";
    if (lesson.kind === "grid" && focus === "grid-auto-columns") {
      data["grid-auto-flow"] = "column";
      delete data["grid-template-columns"];
    }
    if (lesson.a.n === "position" && focus === "right") delete data.left;
    if (lesson.a.n === "position" && focus === "bottom") delete data.top;
    if (
      lesson.a.n === "background" &&
      ["background-position", "background-repeat"].includes(focus)
    ) {
      data["background-size"] = "40% 60%";
      if (focus === "background-position")
        data["background-repeat"] = "no-repeat";
    }
    if (lesson.a.n === "background" && focus === "background-blend-mode")
      data["background-color"] = "#ffa7be";
  }
  return data;
}
export function tuneScene(example, rules, count) {
  if (example.a.n !== "display") return example;
  const kind = layoutKind(example.v);
  if (!["flex", "grid"].includes(kind)) return example;
  const grid = kind === "grid";
  const tiles = Array.from(
    { length: count },
    (_, i) => '<span class="tile">' + String.fromCharCode(65 + i) + "</span>",
  ).join("\n  ");
  const column = /column/.test(
    rules["flex-direction"] || rules["flex-flow"] || "",
  );

  const layout = grid
    ? ""
    : column
      ? ".box{height:186px}.tile{height:66px}"
      : ".tile{width:" +
        (count >= 5 || rules["flex-shrink"] ? 23 : 18) +
        "%}" +
        (rules["flex-shrink"] ? ".tile{flex-basis:43%}" : "");

  const named =
    grid &&
    rules["grid-template-areas"] &&
    rules["grid-template-areas"] !== "none"
      ? ".tile:nth-child(1){grid-area:a}.tile:nth-child(2){grid-area:b}.tile:nth-child(3){grid-area:c}"
      : "";
  return {
    ...example,
    html: example.html.replace(
      /<span class="tile">[\s\S]*<\/span>/,
      () => tiles,
    ),
    base:
      example.base +
      "\n@layer exampleBase {body{padding:12px}.stage{width:100%;max-width:530px;min-width:0}.box{padding:12px;min-height:166px;max-width:100%;overflow:auto}.tile{min-width:27px;padding:7px 8px;border-radius:9px}.tile:nth-child(2){padding-block:12px}.tile:nth-child(4n){background:#efa4c7}.tile:nth-child(5n){background:#86bdff}" +
      layout +
      named +
      "}",
  };
}
