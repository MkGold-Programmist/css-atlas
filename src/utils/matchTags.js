import { tags } from "../data/htmlTags.js";
// Ищет по имени, описанию и атрибутам: «список», «кнопка», «select».
export function matchTags(q) {
  const s = q.trim().toLowerCase().replace(/[<>/]/g, "");
  if (!s) return [];
  const score = (t) =>
    t.n === s
      ? 9
      : t.n.startsWith(s)
        ? 6
        : t.desc.toLowerCase().includes(s)
          ? 3
          : (t.text + t.attrs.join(" ")).toLowerCase().includes(s)
            ? 1
            : 0;
  return tags
    .map((t) => [score(t), t])
    .filter(([n]) => n)
    .sort((a, b) => b[0] - a[0] || a[1].level - b[1].level)
    .map(([, t]) => t);
}
