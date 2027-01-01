import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CodeXml,
  Dices,
  Download,
  Maximize2,
  Monitor,
  RotateCcw,
  Search,
  Smartphone,
  X,
} from "lucide-react";
import {
  calmCSS,
  ingredients,
  showcase,
  showcaseById,
  showcaseURL,
  tuned,
} from "../data/showcase.js";
import { byName } from "../data/catalog.js";
import { popularProperties } from "../data/popular.js";
import { articleURL } from "../utils/routes.js";
import { Card } from "../components/showcase/Card.jsx";
import { Live } from "../components/showcase/Live.jsx";
import { CopyText } from "../components/editor/CopyText.jsx";
import { morph } from "../utils/motion.js";
import { tr } from "../utils/lang.js";

const groups = [...new Set(showcase.map((x) => x.cat))];
function Gallery({ query }) {
  const params = new URLSearchParams(query);
  const [group, choose] = useState(
      groups.includes(params.get("cat")) ? params.get("cat") : "",
    ),
    [q, find] = useState(params.get("q") || "");
  useEffect(() => {
    const next = new URLSearchParams();
    if (group) next.set("cat", group);
    if (q.trim()) next.set("q", q.trim());
    history.replaceState(
      history.state,
      "",
      "#/showcase" + (next.size ? "?" + next : ""),
    );
  }, [group, q]);
  const s = q.trim().toLowerCase();
  const list = showcase.filter(
    (x) =>
      (!group || x.cat === group) &&
      (!s ||
        (x.title + " " + x.cat + " " + x.text + " " + x.css)
          .toLowerCase()
          .includes(s)),
  );
  return (
    <div className="page showcase">
      <h1>
        {tr("Витрина")} <em>{tr("живых элементов")}</em>
      </h1>
      <p className="lead">
        {showcase.length} готовых деталей и страниц на чистом HTML и CSS.
        Трогайте прямо здесь, меняйте цвета и забирайте код.
      </p>
      <div className="show-tools">
        <div className="show-tabs" role="group" aria-label="Раздел">
          {["", ...groups].map((g) => (
            <button
              type="button"
              key={g}
              aria-pressed={group === g}
              onClick={() => morph("list", () => choose(g))}
            >
              {g || "Всё"}
              <small>
                {g
                  ? showcase.filter((x) => x.cat === g).length
                  : showcase.length}
              </small>
            </button>
          ))}
        </div>
        <label className="search">
          <Search />
          <input
            type="search"
            value={q}
            onChange={(e) => find(e.target.value)}
            placeholder="Кнопка, :has, 3D…"
            aria-label="Найти элемент"
          />
        </label>
      </div>
      <div className="show-grid">
        {list.map((x, i) => (
          <Card x={x} key={x.id} i={i} />
        ))}
      </div>
      {!list.length && (
        <p className="notice">
          Такого пока нет.{" "}
          <button
            type="button"
            className="chip"
            onClick={() => {
              find("");
              choose("");
            }}
          >
            Показать всё
          </button>
        </p>
      )}
      <p className="show-more">
        Хотите разобраться с основами эффектов?{" "}
        <a className="crumb" href="#/combinations">
          Простые примеры с ползунками
        </a>
      </p>
    </div>
  );
}
const hsl = (h, s, l) => {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      .toString(16)
      .padStart(2, "0");
  };
  return "#" + f(0) + f(8) + f(4);
};
// Случайные цвета держат прежнюю светлоту: тёмный фон остаётся тёмным, и текст читается.
function shuffled(knobs) {
  const turn = 40 + Math.random() * 280;
  return Object.fromEntries(
    knobs
      .filter((k) => k.color)
      .map((k) => {
        const [r, g, b] = [1, 3, 5].map(
          (i) => parseInt(k.start.slice(i, i + 2), 16) / 255,
        );
        const max = Math.max(r, g, b),
          min = Math.min(r, g, b),
          l = (max + min) / 2,
          d = max - min;
        const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
        const h = !d
          ? 0
          : max === r
            ? ((g - b) / d) * 60
            : max === g
              ? ((b - r) / d + 2) * 60
              : ((r - g) / d + 4) * 60;
        return [k.name, hsl((h + turn + 360) % 360, s, l)];
      }),
  );
}
const fullPage = (x, css) =>
  `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${x.title}</title>
  <style>
${css}
${calmCSS}
  </style>
</head>
<body>
${x.html}
</body>
</html>
`;
function Item({ x }) {
  const [values, set] = useState({}),
    [phone, narrow] = useState(false),
    [full, expand] = useState(false),
    [again, replay] = useState(0),
    [tab, pick] = useState("all");
  const css = useMemo(() => tuned(x, values), [x, values]);
  const code = { all: fullPage(x, css), css, html: x.html }[tab];
  const at = showcase.indexOf(x);
  const next = showcase[(at + 1) % showcase.length],
    prev = showcase[(at - 1 + showcase.length) % showcase.length];
  const parts = useMemo(() => {
    const list = ingredients(x).map(byName).filter(Boolean);
    // Сначала редкое и интересное, привычные width и color в конце.
    return [...new Set(list)]
      .sort((a, b) => popularProperties.has(a.n) - popularProperties.has(b.n))
      .slice(0, 9);
  }, [x]);
  useEffect(() => {
    if (!full) return;
    const key = (e) => e.key === "Escape" && expand(false);
    document.addEventListener("keydown", key);
    document.documentElement.classList.add("locked");
    return () => {
      document.removeEventListener("keydown", key);
      document.documentElement.classList.remove("locked");
    };
  }, [full]);
  function sandbox() {
    try {
      localStorage.setItem(
        "atlas-file-show-" + x.id,
        JSON.stringify([css, x.html, ""]),
      );
    } catch {}
    location.hash = "#/play?draft=show-" + x.id;
  }
  function save() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([fullPage(x, css)], { type: "text/html" }),
    );
    link.download = x.id + ".html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  const big = x.page || x.cat === "Прокрутка";
  return (
    <div className="page showcase show-item">
      <a className="crumb" href="#/showcase">
        <ArrowLeft />
        {tr("Витрина")}
      </a>
      <h1>{x.title}</h1>
      <p className="lead">{x.text}</p>
      <div className={"show-view" + (full ? " full" : "")}>
        <div className="show-bar">
          {big && (
            <span className="segmented" role="group" aria-label="Ширина">
              <button
                type="button"
                aria-pressed={!phone}
                aria-label="Компьютер"
                title="Компьютер"
                onClick={() => narrow(false)}
              >
                <Monitor />
              </button>
              <button
                type="button"
                aria-pressed={phone}
                aria-label="Телефон"
                title="Телефон"
                onClick={() => narrow(true)}
              >
                <Smartphone />
              </button>
            </span>
          )}
          <span className="grow" />
          <button
            type="button"
            className="icon"
            title="Показать сначала"
            aria-label="Показать сначала"
            onClick={() => replay(again + 1)}
          >
            <RotateCcw />
          </button>
          <button
            type="button"
            className="icon"
            title={full ? tr("Свернуть") : tr("На весь экран")}
            aria-label={full ? tr("Свернуть") : tr("На весь экран")}
            onClick={() => expand(!full)}
          >
            {full ? <X /> : <Maximize2 />}
          </button>
        </div>
        <div className={"show-stage" + (big ? " big" : "")}>
          <Live key={again} x={x} css={css} width={phone ? "390px" : ""} />
        </div>
      </div>
      <div className="show-copy">
        <CopyText className="btn primary" text={() => fullPage(x, css)} cheer>
          {tr("Скопировать весь код")}
        </CopyText>
        <button type="button" className="btn" onClick={sandbox}>
          <CodeXml />В песочницу
        </button>
        <button type="button" className="btn" onClick={save}>
          <Download />
          Скачать файл
        </button>
      </div>
      {x.need && <p className="notice">{x.need}</p>}
      {x.tune.length > 0 && (
        <section className="panel knobs">
          <div className="knobs-head">
            <h2>Настройте под себя</h2>
            {x.tune.some((k) => k.color) && (
              <button
                type="button"
                className="chip"
                onClick={() => set({ ...values, ...shuffled(x.tune) })}
              >
                <Dices />
                Случайные цвета
              </button>
            )}
            <button
              type="button"
              className="chip"
              disabled={!Object.keys(values).length}
              onClick={() => set({})}
            >
              <RotateCcw />
              Как было
            </button>
          </div>
          <div className="knobs-list">
            {x.tune.map((k) => {
              const v = values[k.name] ?? k.start;
              const change = (e) =>
                set({
                  ...values,
                  [k.name]: k.color ? e.target.value : +e.target.value,
                });
              return (
                <label key={k.name} className={k.color ? "ink" : ""}>
                  <span>
                    {k.label}
                    <code>
                      {v}
                      {k.unit}
                    </code>
                  </span>
                  {k.color ? (
                    <input type="color" value={v} onChange={change} />
                  ) : (
                    <input
                      type="range"
                      min={k.min}
                      max={k.max}
                      step={k.step}
                      value={v}
                      onChange={change}
                    />
                  )}
                </label>
              );
            })}
          </div>
        </section>
      )}
      <section className="panel show-code">
        <div className="paneltop">
          {[
            ["all", "Весь файл"],
            ["css", "CSS"],
            ["html", "HTML"],
          ].map(([id, name]) => (
            <button
              type="button"
              key={id}
              className={tab === id ? "selected" : ""}
              aria-pressed={tab === id}
              onClick={() => pick(id)}
            >
              {name}
            </button>
          ))}
          <span className="grow" />
          <CopyText className="chip" text={code} cheer>
            {tr("Копировать")}
          </CopyText>
        </div>
        <pre tabIndex={0}>{code}</pre>
      </section>
      {parts.length > 0 && (
        <>
          <h2>Из чего это сделано</h2>
          <div className="row show-parts">
            {parts.map((a) => (
              <a
                key={a.id}
                className="chip"
                href={articleURL(a)}
                title={a.desc}
              >
                <BookOpen />
                {a.n}
              </a>
            ))}
          </div>
        </>
      )}
      <nav className="tag-steps" aria-label="Соседние элементы">
        <a href={showcaseURL(prev)}>
          <ArrowLeft />
          {prev.title}
        </a>
        <a href={showcaseURL(next)}>
          {next.title}
          <ArrowRight />
        </a>
      </nav>
    </div>
  );
}
export function Showcase({ id, query }) {
  const x = id && showcaseById(id);
  if (x) return <Item key={id} x={x} />;
  return <Gallery query={query} />;
}
