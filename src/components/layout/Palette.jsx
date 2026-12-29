import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { db, types } from "../../data/catalog.js";
import { popularProperties } from "../../data/popular.js";
import { synonyms } from "../../data/browse.js";
import { tagURL } from "../../data/htmlTags.js";
import { matchTags } from "../../utils/matchTags.js";
import { topics, topicURL } from "../../data/topics.js";
import { htmlTasks } from "../../data/htmlTasks.js";
import { tasks } from "../../data/tasks.js";
import { articleURL, taskURL } from "../../utils/routes.js";
const places = [
  ["Песочница", "HTML и CSS с подсказками", "#/play"],
  ["Тренажёр памяти", "Карточки, угадай, блиц", "#/trainer"],
  ["Все теги HTML", "Таблица элементов", "#/html"],
  ["Свойства CSS", "Каталог", "#/"],
  ["Рождение страницы", "Девять шагов от текста к сайту", "#/birth"],
  ["Темы простыми словами", "Короткие разборы", "#/topics"],
  ["Практика", "Задания с проверкой", "#/practice"],
  ["Градиенты и тени", "Конструктор", "#/play?mode=gradient"],
  ["Примеры CSS", "Готовые сочетания", "#/combinations"],
  ["Достижения", "XP и перенос прогресса", "#/awards"],
];
function search(q) {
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
  return html[0]?.exact || /[а-яё]/.test(s)
    ? [...html, ...css, ...more]
    : [...css.slice(0, 3), ...html, ...css.slice(3), ...more];
}
export function Palette({ close }) {
  const [q, find] = useState(""),
    [at, move] = useState(0);
  const box = useRef(),
    list = useRef();
  const items = search(q).slice(0, 14);
  useEffect(() => {
    const before = document.activeElement;
    box.current.showModal();
    return () => before?.focus?.({ preventScroll: true });
  }, []);
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: "nearest" });
  }, [at]);
  function open(item) {
    close();
    location.hash = item.url;
  }
  return (
    <dialog
      ref={box}
      className="palette"
      aria-label="Поиск по сайту"
      onClose={close}
      onClick={(e) => e.target === box.current && close()}
    >
      <label className="palette-line">
        <Search />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={items.length ? "palette-" + at : undefined}
          aria-label="Что найти"
          placeholder="Тег, свойство, тема или «тень», «кнопка»"
          value={q}
          onChange={(e) => {
            find(e.target.value);
            move(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (items.length)
                move(
                  (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                    items.length,
                );
            }
            if (e.key === "Enter" && items[at]) {
              e.preventDefault();
              open(items[at]);
            }
          }}
        />
        <kbd>Esc</kbd>
      </label>
      <div id="palette-list" role="listbox" ref={list}>
        {items.map((x, i) => (
          <a
            key={x.url + x.label}
            id={"palette-" + i}
            role="option"
            aria-selected={i === at}
            tabIndex={-1}
            href={x.url}
            onPointerMove={() => at !== i && move(i)}
            onClick={(e) => {
              e.preventDefault();
              open(x);
            }}
          >
            <strong className={x.code ? "mono" : ""}>{x.label}</strong>
            <span>{x.note}</span>
            <small>{x.kind}</small>
          </a>
        ))}
      </div>
      {!items.length && <p>Ничего не нашлось. Попробуйте другое слово.</p>}
    </dialog>
  );
}
