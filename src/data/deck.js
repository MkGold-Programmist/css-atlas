import { currentTags, tagURL } from "./htmlTags.js";
import { byName } from "./catalog.js";
import { popularProperties } from "./popular.js";
import { basics } from "./browse.js";
import { sample, base } from "../utils/samples.js";
import { articleURL } from "../utils/routes.js";
const html = currentTags
  .map((t) => ({
    id: t.id,
    name: t.n,
    face: "<" + t.n + ">",
    desc: t.desc,
    text: t.text,
    url: tagURL(t),
    rank: t.level,
    kind: "html",
    group: t.group,
    view: () => [t.demo || t.html, t.style || ""],
  }))
  .sort((a, b) => a.rank - b.rank);
const css = [...new Set([...basics, ...popularProperties])]
  .map(byName)
  .filter((a) => a?.type === "properties")
  .map((a) => ({
    id: a.id,
    name: a.n,
    face: a.n,
    desc: a.desc,
    text: "",
    url: articleURL(a),
    rank: basics.includes(a.n) ? 0 : 1,
    kind: "css",
    group: a.cat,
    view: () => {
      const [markup, code] = sample(a);
      return [markup, base + "\n" + code];
    },
  }));
export const decks = {
  html: ["HTML-теги", html],
  css: ["Свойства CSS", css],
  all: ["Всё вместе", [...html, ...css]],
};
// Теги, которые можно узнать глазами.
export const visible = new Set(
  "ul ol table blockquote h1 mark kbd del sub sup hr details button select textarea progress meter fieldset audio video img a strong em code dl ruby pre math figure label s q small".split(
    " ",
  ),
);
export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function options(card, deck, n = 4) {
  const near = shuffle(
    deck.filter(
      (c) =>
        c !== card &&
        c.kind === card.kind &&
        c.group === card.group &&
        c.desc !== card.desc,
    ),
  );
  const far = shuffle(
    deck.filter(
      (c) =>
        c !== card &&
        c.kind === card.kind &&
        !near.includes(c) &&
        c.desc !== card.desc,
    ),
  );
  return shuffle([
    card,
    ...[...near.slice(0, 2), ...far, ...near.slice(2)].slice(0, n - 1),
  ]);
}
// Сначала слова, которым пора повториться, затем новые от простых к сложным.
export function plan(deck, words, today, size = 10) {
  const due = deck
    .filter((c) => words[c.id] && words[c.id][1] <= today)
    .sort((a, b) => words[a.id][1] - words[b.id][1]);
  const fresh = deck.filter((c) => !words[c.id]);
  const rest = shuffle(
    deck.filter((c) => words[c.id] && words[c.id][1] > today),
  );
  return shuffle(
    [...due.slice(0, size), ...fresh, ...rest].slice(
      0,
      Math.min(size, deck.length),
    ),
  );
}
