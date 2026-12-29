// Сила селектора [id, классы, теги]. Понимает :is, :not, :has, :where и :nth-child(… of …).
function splitTop(text) {
  const out = [""];
  let depth = 0;
  for (const c of text) {
    if ("([".includes(c)) depth++;
    if (")]".includes(c)) depth--;
    if (c === "," && !depth) out.push("");
    else out[out.length - 1] += c;
  }
  return out;
}
const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
export function specificity(selector) {
  return splitTop(selector).map(one).sort(compare).at(-1);
}
export { compare };
function one(text) {
  const total = [0, 0, 0];
  let s = text.trim().replace(/\[[^\]]*\]/g, () => (total[1]++, " "));
  for (;;) {
    const m = /::?([\w-]+)\(/.exec(s);
    if (!m) break;
    let i = m.index + m[0].length,
      depth = 1;
    while (i < s.length && depth) {
      if (s[i] === "(") depth++;
      if (s[i] === ")") depth--;
      i++;
    }
    const inner = s.slice(m.index + m[0].length, i - 1),
      name = m[1];
    if (["is", "not", "has"].includes(name))
      specificity(inner).forEach((n, k) => (total[k] += n));
    else if (name !== "where") {
      total[m[0].startsWith("::") ? 2 : 1]++;
      const of = / of (.+)$/.exec(inner);
      if (of) specificity(of[1]).forEach((n, k) => (total[k] += n));
    }
    s = s.slice(0, m.index) + " " + s.slice(i);
  }
  const eat = (pattern, k) => (s = s.replace(pattern, () => (total[k]++, " ")));
  eat(/::[\w-]+/g, 2);
  eat(/:(before|after|first-line|first-letter)\b/g, 2);
  eat(/:[\w-]+/g, 1);
  eat(/#[\w-]+/g, 0);
  eat(/\.[\w-]+/g, 1);
  eat(/(?<![\w-])[a-z][\w-]*/gi, 2);
  return total;
}
