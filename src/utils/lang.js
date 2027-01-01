// Язык сайта. Русский текст служит и ключом: чего нет в словаре, то остаётся по-русски.
// Словарь таджикского грузится, только если его выбрали.
export const languages = { ru: "Русский", tg: "Тоҷикӣ" };
const key = "atlas-lang";
let lang = "ru",
  words = null;
export const language = () => lang;
export async function setLanguage(next) {
  if (next === "tg" && !words) words = await import("../data/tg.js");
  lang = next;
}
// До первой отрисовки: страница сразу появляется на выбранном языке.
export async function restoreLanguage() {
  try {
    if (JSON.parse(localStorage.getItem(key)) === "tg") await setLanguage("tg");
  } catch {}
}
export const tr = (text) => (lang === "tg" && words.ui[text]) || text;
// Тег на выбранном языке. Переведены первые десять, остальные показываем как есть.
export function trTag(t, guide) {
  const own = lang === "tg" && words.tags[t.n];
  if (!own) return [t, guide, false];
  const attrs = t.attrs.map(
    (raw, i) => raw.split("|")[0] + "|" + (own.attrs?.[i] || raw.split("|")[1]),
  );
  const bad = t.bad && [t.bad[0], t.bad[1], own.why || t.bad[2]];
  return [
    { ...t, desc: own.desc, text: own.text, attrs, bad },
    guide && {
      ...guide,
      like: own.like,
      use: own.use,
      not: own.not,
      ex: guide.ex.map((e, i) => [own.ex[i] || e[0], ...e.slice(1)]),
      tries: guide.tries.map((e, i) => [own.tries[i] || e[0], ...e.slice(1)]),
    },
    true,
  ];
}
export const tagDesc = (t) =>
  (lang === "tg" && words.tags[t.n]?.desc) || t.desc;
