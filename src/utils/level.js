import { isText } from "./share.js";
import { tidy } from "./project.js";
// Уровень ученика едет в ссылке: [название, автор, HTML, CSS в начале, ответ].
export const isLevel = (x) =>
  Array.isArray(x) &&
  x.length === 5 &&
  isText(x[0], 60) &&
  isText(x[1], 30) &&
  x.slice(2).every((t) => isText(t, 6000)) &&
  !!x[2].trim() &&
  !!x[4].trim();
const hash = (text) => {
  let sum = 0;
  for (const c of text) sum = (sum * 31 + c.charCodeAt(0)) >>> 0;
  return sum.toString(36);
};
export const levelOf = ([title, author, html, start, answer]) => ({
  id: "own-" + hash([html, start, answer].join("\n")),
  title: title || "Без названия",
  author,
  html: tidy(html),
  start,
  answer,
  own: true,
});
