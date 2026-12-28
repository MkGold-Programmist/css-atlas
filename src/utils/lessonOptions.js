import { grammar } from "../data/grammar.js";
import { byName } from "../data/catalog.js";
import { examples, values } from "../data/examples.js";
import { suggested, cascade } from "../data/lessonValues.js";

export const cssKey = (a) => (a.n === "--*" ? "--accent" : a.n);
export function canUse(key, v) {
  return Boolean(v && globalThis.CSS?.supports?.(key, v));
}
const cache = new Map();
// Expand named MDN productions before asking the actual browser which tokens stand alone.
function collect(s, seen, out) {
  if (!s || seen.has(s)) return;
  seen.add(s);
  const raw = String(s).replace(/<([^>]+)>/g, (_, type) => {
    const ref = type.split(" ")[0];
    if (ref.startsWith("'")) collect(byName(ref.slice(1, -1))?.s, seen, out);
    else if (
      ![
        "color",
        "named-color",
        "system-color",
        "deprecated-system-color",
        "color-base",
        "image",
        "url",
        "string",
      ].includes(ref)
    )
      collect(grammar[ref], seen, out);
    return " ";
  });
  for (const token of raw.match(/-?[a-z][a-z0-9-]*/gi) || []) out.add(token);
}
export function optionsFor(a) {
  if (cache.has(a.id)) return cache.get(a.id);
  const n = a.n,
    key = cssKey(a),
    supported = canUse(key, "initial");
  const words = new Set();
  // These shorthands accept arbitrary identifiers. Nested grammar tokens
  // such as jump-start would be read as names, not timing functions.
  if (!["animation", "transition"].includes(n)) collect(a.s, new Set(), words);
  const authored = suggested(n);
  const simple = String(a.s)
    .split(/\s*\|\s*/)
    .filter((x) => /^-?[a-z][a-z0-9-]*$/i.test(x));
  const preset = examples[n]?.[1] || values[n];
  const candidates = [
    ...authored,
    preset,
    ...simple,
    ...words,
    typeof a.i === "string" && a.i,
  ];
  if (supported && n !== "--*" && !authored.length) {
    const syntax = String(a.s);
    if (/length|percentage|size|spacing|position/.test(syntax))
      candidates.push("12px", "2rem", "50%", "0");
    if (/integer|number|ratio/.test(syntax)) candidates.push("1", "2", "3");
    if (/custom-ident|dashed-ident/.test(syntax))
      candidates.push("card", "--card");
    if (/string/.test(syntax)) candidates.push('"Atlas"');
    if (/angle/.test(syntax)) candidates.push("30deg", "90deg");
    if (/image/.test(syntax))
      candidates.push("linear-gradient(90deg, coral, purple)");
    if (/time/.test(syntax)) candidates.push("1s", "300ms");
  }
  const seen = new Set();
  let main = candidates.filter((v) => {
    if (
      !v ||
      cascade.includes(v) ||
      seen.has(v) ||
      /seeProse|Dependent|^as[A-Z]|^dependsOn|^noneButOverridden|^zoomForTheTopLevel/.test(
        v,
      )
    )
      return false;
    if (n === "--*" && !authored.includes(v)) return false;
    if (
      !supported &&
      !simple.includes(v) &&
      !authored.includes(v) &&
      v !== preset &&
      v !== a.i
    )
      return false;
    if (supported && !canUse(key, v)) return false;
    seen.add(v);
    return true;
  });
  if (!main.length && supported)
    main = [
      "auto",
      "none",
      "normal",
      "12px",
      "2",
      "25%",
      "center",
      "solid",
      "card",
      "--atlas",
      "#805ad5",
    ].filter((v) => canUse(key, v));
  const globals = cascade.filter((v) => !supported || canUse(key, v));
  const result = { main, globals, supported, all: [...main, ...globals] };
  cache.set(a.id, result);
  return result;
}
