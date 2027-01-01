import { db, types } from "../data/catalog.js";
import { popularProperties } from "../data/popular.js";
import { synonyms } from "../data/browse.js";
import { tagURL } from "../data/htmlTags.js";
import { matchTags } from "./matchTags.js";
import { topics, topicURL } from "../data/topics.js";
import { htmlTasks } from "../data/htmlTasks.js";
import { tasks } from "../data/tasks.js";
import { goals, goalURL } from "../data/goals.js";
import { articleURL, taskURL } from "./routes.js";
import { showcase, showcaseURL } from "../data/showcase.js";
import { allAttributes, attributeURL } from "./attributes.js";
// Слова сравниваем по началу: «круглую», «круглая» и «круг» должны находить одно и то же.
const stem = (w) =>
  w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w;
const empty = new Set(
  "как что для при или это мне надо нужно хочу сделать сделай чтобы был была было можно где под над без".split(
    " ",
  ),
);
export function goalsFor(text) {
  const words = text
    .toLowerCase()
    .replace(/ё/g, "е")
    .split(/[^a-zа-я0-9-]+/)
    .filter((w) => w.length > 2 && !empty.has(w))
    .map(stem);
  if (!words.length || !/[а-я]/.test(words.join(""))) return [];
  return goals
    .map((g) => {
      const split = (x) =>
        x
          .toLowerCase()
          .replace(/ё/g, "е")
          .split(/[^a-zа-я0-9-]+/);
      const title = split(g.title),
        own = [...title, ...split(g.words)];
      // Слово из заголовка важнее слова из списка синонимов.
      const hits = words.filter((w) => own.some((o) => o.startsWith(w)));
      const bonus = words.filter((w) => title.some((o) => o.startsWith(w)));
      return [hits.length + bonus.length / 10, g];
    })
    .filter(([n]) => n > 0 && n >= words.length / 2)
    .sort((a, b) => b[0] - a[0])
    .map(([, g]) => g);
}
const places = [
  ["Хочу сделать", "Готовые ответы на задачи", "#/goals"],
  ["Витрина", "Красивые элементы и страницы с готовым кодом", "#/showcase"],
  ["Песочница", "HTML и CSS с подсказками", "#/play"],
  ["Тренажёр памяти", "Карточки, угадай, блиц", "#/trainer"],
  ["Все теги HTML", "Таблица элементов", "#/html"],
  ["Все атрибуты HTML", "Кто принимает и какие значения", "#/attributes"],
  ["Свойства CSS", "Каталог", "#/"],
  ["Рождение страницы", "Девять шагов от текста к сайту", "#/birth"],
  ["Темы простыми словами", "Короткие разборы", "#/topics"],
  ["Практика", "Задания с проверкой", "#/practice"],
  ["Карта пути", "Три острова и проекты", "#/learn"],
  ["Игры", "Найди ошибку, собери селектор, дуэль", "#/games"],
  ["Мои работы", "Проекты и ссылка на них", "#/works"],
  ["Учителю", "Подборка заданий и режим проектора", "#/teacher"],
  ["Придумать уровень", "Своя картинка для друзей", "#/play?mode=match&make=1"],
  ["Градиенты и тени", "Конструктор", "#/play?mode=gradient"],
  ["Примеры CSS", "Готовые сочетания", "#/combinations"],
  ["Достижения", "XP и перенос прогресса", "#/awards"],
];
export function search(q) {
  const s = q.trim().toLowerCase().replace(/[<>]/g, "");
  if (!s)
    return places.map(([label, note, url]) => ({
      label,
      note,
      url,
      kind: "Раздел",
    }));
  const known = Object.entries(synonyms)
    .filter(([k]) => k.includes(s))
    .flatMap(([, v]) => v.split(" "));
  const score = (a) =>
    (a.n.toLowerCase() === s
      ? 9
      : a.n.toLowerCase().startsWith(s)
        ? 5
        : known.includes(a.n)
          ? 6
          : a.n.toLowerCase().includes(s)
            ? 3
            : s.length > 2 && a.desc.toLowerCase().includes(s)
              ? 1
              : 0) + (popularProperties.has(a.n) ? 0.5 : 0);
  const css = db
    .map((a) => [score(a), a])
    .filter(([n]) => n >= 1)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 7)
    .map(([, a]) => ({
      label: a.n,
      note: a.desc,
      url: articleURL(a),
      kind: types[a.type],
      code: true,
    }));
  const html = matchTags(s)
    .slice(0, 6)
    .map((t) => ({
      label: "<" + t.n + ">",
      note: t.desc,
      url: tagURL(t),
      kind: "HTML",
      code: true,
      exact: t.n === s,
    }));
  const more = [
    ...places.map(([label, note, url]) => ({
      label,
      note,
      url,
      kind: "Раздел",
    })),
    ...showcase.map((x) => ({
      label: x.title,
      note: x.text,
      url: showcaseURL(x),
      kind: "Витрина",
    })),
    ...topics.map((t) => ({
      label: t.title,
      note: t.short,
      url: topicURL(t),
      kind: "Тема",
    })),
    ...[...htmlTasks, ...tasks].map((t) => ({
      label: t.title,
      note: t.brief,
      url: taskURL(t),
      kind: "Задание",
    })),
  ]
    .filter((x) => (x.label + " " + x.note).toLowerCase().includes(s))
    .slice(0, 5);
  const wanted = goalsFor(s)
    .slice(0, 3)
    .map((g) => ({
      label: g.title,
      note: "Готовый код с объяснением",
      url: goalURL(g),
      kind: "Хочу сделать",
    }));
  const attrs = /^[a-z-]{2,}$/.test(s)
    ? allAttributes()
        .filter((a) => a.name.toLowerCase().startsWith(s))
        .slice(0, 2)
        .map((a) => ({
          label: a.name,
          note: a.help,
          url: attributeURL(a.name),
          kind: "Атрибут",
          code: true,
        }))
    : [];
  if (wanted.length) return [...wanted, ...html, ...css, ...more];
  more.unshift(...attrs);
  return html[0]?.exact || /[а-яё]/.test(s)
    ? [...html, ...css, ...more]
    : [...css.slice(0, 3), ...html, ...css.slice(3), ...more];
}
