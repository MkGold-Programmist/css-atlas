import { decks, options, shuffle, visible } from "../data/deck.js";
import { isText } from "./share.js";
// Дуэль: q — вопросы [карточка, варианты], p — игроки { n: имя, a: [1, 0, …], t: секунды }.
// Всё едет внутри ссылки, поэтому вопросы и порядок ответов у обоих одинаковые.
const cards = new Map(decks.all[1].map((c) => [c.id, c]));
export const size = 10;
export function newDuel(name) {
  const deck = decks[name][1].filter((c) => c.rank < 2);
  return {
    q: shuffle(deck)
      .slice(0, size)
      .map((c) => [c.id, options(c, deck).map((x) => x.id)]),
    p: [],
  };
}
export const isDuel = (x) =>
  !!x &&
  Array.isArray(x.q) &&
  x.q.length === size &&
  x.q.every(
    (q) =>
      Array.isArray(q) &&
      cards.has(q[0]) &&
      Array.isArray(q[1]) &&
      q[1].length === 4 &&
      new Set(q[1]).size === 4 &&
      q[1].every((id) => cards.has(id)) &&
      q[1].includes(q[0]),
  ) &&
  Array.isArray(x.p) &&
  (x.p.length === 1 || x.p.length === 2) &&
  x.p.every(
    (p) =>
      p &&
      isText(p.n, 30) &&
      Number.isInteger(p.t) &&
      p.t >= 0 &&
      Array.isArray(p.a) &&
      p.a.length === size &&
      p.a.every((n) => n === 0 || n === 1),
  );
export const question = ([id, list]) => {
  const card = cards.get(id);
  return {
    card,
    variants: list.map((x) => cards.get(x)),
    picture: card.kind === "html" && visible.has(card.name),
  };
};
export const points = (p) => p.a.reduce((a, b) => a + b, 0);
// Сначала верные ответы, при равенстве — время. 0 — ничья.
export const winner = ([a, b]) => points(b) - points(a) || a.t - b.t;
