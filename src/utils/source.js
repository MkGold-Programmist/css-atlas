// Связь между результатом и кодом: где в исходнике тег и какие правила CSS на него действуют.
const opening =
  /<!--[\s\S]*?(?:-->|$)|<(script|style)\b[\s\S]*?(?:<\/\1\s*>|$)|<([a-z][\w-]*)(?=[\s/>])/gi;
// Каждый тег получает номер своего символа в исходнике.
export const withPlaces = (html) =>
  html.replace(opening, (all, raw, name, at) =>
    name ? all + ' data-atlas-at="' + at + '"' : all,
  );
export function elementAt(html, at) {
  const box = document.createElement("template");
  box.innerHTML = withPlaces(html);
  return box.content.querySelector('[data-atlas-at="' + Number(at) + '"]');
}
export function tagRange(html, at) {
  const m = /^<[a-z][\w-]*(?:"[^"]*"|'[^']*'|[^'">])*>?/i.exec(html.slice(at));
  return [at, at + (m ? m[0].length : 1)];
}
// Комментарии и строки закрываем пробелами той же длины: номера символов не сдвигаются.
const mask = (css) =>
  css
    .replace(/\/\*[\s\S]*?(?:\*\/|$)/g, (s) => s.replace(/[^\n]/g, " "))
    .replace(
      /"[^"\n]*"|'[^'\n]*'/g,
      (s) => '"' + "_".repeat(s.length - 2) + '"',
    );
// Правила по порядку: селектор, начало и границы тела.
export function cssRules(css) {
  const text = mask(css),
    out = [];
  function read(from, to, media) {
    let start = from;
    for (let i = from; i < to; i++) {
      if (text[i] === ";" || text[i] === "}") start = i + 1;
      if (text[i] !== "{") continue;
      let deep = 1,
        end = i + 1;
      while (end < to && deep) {
        if (text[end] === "{") deep++;
        if (text[end] === "}") deep--;
        end++;
      }
      const close = deep ? end : end - 1;
      const at = start + /^\s*/.exec(text.slice(start, i))[0].length;
      const selector = css.slice(at, i).trim();
      if (/^@(media|supports|layer|container|scope)/i.test(selector))
        read(i + 1, close, selector);
      else if (selector && selector[0] !== "@")
        out.push({ selector, media, from: at, body: i + 1, to: close });
      i = end - 1;
      start = end;
    }
  }
  read(0, text.length, "");
  return out;
}
// Состояния вроде :hover для поиска убираем: правило всё равно относится к элементу.
const calmSelector = (s) =>
  s.replace(
    /::?(before|after|hover|active|focus(-visible|-within)?|visited|marker|placeholder|selection|first-letter|first-line)\b/g,
    "",
  ) || "*";
export const rulesFor = (el, css) =>
  cssRules(css).filter(({ selector }) =>
    selector.split(",").some((one) => {
      try {
        return el.matches(calmSelector(one.trim()).trim() || "*");
      } catch {
        return false;
      }
    }),
  );
const declaration = (css, rule, prop) => {
  const body = mask(css).slice(rule.body, rule.to);
  let found = null;
  const re = new RegExp("(^|[;{\\s])(" + prop + "\\s*:\\s*)([^;}]*)", "gi");
  for (const m of body.matchAll(re)) {
    const from = rule.body + m.index + m[1].length + m[2].length;
    found = [from, from + m[3].trimEnd().length];
  }
  return found;
};
export function readValue(css, rule, prop) {
  const at = rule && declaration(css, rule, prop);
  return at ? css.slice(...at) : "";
}
// Меняет одно объявление или дописывает его в конец правила. Остальной код не трогает.
export function writeValue(css, rule, prop, value) {
  const at = declaration(css, rule, prop);
  if (at && value) return css.slice(0, at[0]) + value + css.slice(at[1]);
  if (at) {
    const before = css
      .slice(0, at[0])
      .replace(new RegExp("\\s*" + prop + "\\s*:\\s*$", "i"), "");
    return before + css.slice(at[1]).replace(/^\s*;/, "");
  }
  if (!value) return css;
  const body = css.slice(rule.body, rule.to).trimEnd();
  const pad = /\n([ \t]+)\S/.exec(body)?.[1] || "  ";
  return (
    css.slice(0, rule.body) +
    body +
    (body.trim() && !/[;}]$/.test(body) ? ";" : "") +
    "\n" +
    pad +
    prop +
    ": " +
    value +
    ";\n" +
    css.slice(rule.to)
  );
}
// Каким селектором назвать элемент, если своего правила у него ещё нет.
export const nameFor = (el) =>
  el.id && /^[a-z][\w-]*$/i.test(el.id)
    ? "#" + el.id
    : [...el.classList].find((c) => /^[a-z][\w-]*$/i.test(c))
      ? "." + [...el.classList].find((c) => /^[a-z][\w-]*$/i.test(c))
      : el.localName;
// Правило, которое стоит менять: своё, а если его нет, последнее точное из действующих.
export function mainRule(el, css) {
  const name = nameFor(el),
    rules = rulesFor(el, css).filter((r) => !r.media);
  return (
    rules.findLast((r) => r.selector === name) ||
    rules.findLast((r) => !/[,:*]/.test(r.selector))
  );
}
// Цвет в виде #rrggbb: раскрывает переменные и имена вроде tomato.
export function toHex(value, css) {
  let v = value.trim();
  for (let i = 0; i < 5; i++) {
    const m = /^var\((--[\w-]+)\)$/.exec(v);
    if (!m) break;
    const rule = cssRules(css).findLast((r) => readValue(css, r, m[1]));
    v = rule ? readValue(css, rule, m[1]).trim() : "";
  }
  if (!v || !CSS.supports("color", v)) return "";
  const pen = document.createElement("canvas").getContext("2d");
  pen.fillStyle = v;
  return /^#[\da-f]{6}$/i.test(pen.fillStyle) ? pen.fillStyle : "";
}
