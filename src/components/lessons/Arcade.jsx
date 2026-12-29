import { useState, useRef, useLayoutEffect } from "react";
import { X, Gamepad2, Trophy, RefreshCw } from "lucide-react";
import { rounds, modes, topicFor } from "../../data/rounds";
import { useScores } from "../../hooks/useScores";
import { ValueQuest } from "./ValueQuest";
import { Range } from "../editor/Range";
import { optionsFor } from "../../utils/lessonOptions";
import { Preview } from "../editor/Preview";
import { codeFor } from "../../utils/lesson";
import { buildLesson } from "../../utils/lesson";
import { articleURL } from "../../utils/routes";

function Scene({ round: r, changed, radius, selected = [] }) {
  const style = { ...r.base, ...(changed ? r.after : {}) };
  if (r.id === "target")
    return <div className="arc-shape" style={{ borderRadius: radius }} />;
  if (r.topic === "box")
    return (
      <div className="arc-box" style={style}>
        CSS Atlas
      </div>
    );
  if (r.topic === "text")
    return (
      <div className="arc-text" style={style}>
        Справочник по CSS
      </div>
    );
  if (r.topic === "media")
    return (
      <img
        style={style}
        alt="Пейзаж"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='120'%3E%3Crect width='240' height='120' fill='%238ecaea'/%3E%3Ccircle cx='36' cy='34' r='18' fill='%23fff4a3'/%3E%3Cpath d='M0 120L95 30L155 85L190 43L240 120' fill='%23574392'/%3E%3C/svg%3E"
      />
    );
  const single = ["order", "position", "detect"].includes(r.id);
  const block = single ? { ...r.base } : style;
  if (r.id === "build" && !changed)
    for (const i of selected) {
      const [key, value] = r.options[i].split(": ");
      block[key.replace(/-(\w)/g, (_, s) => s.toUpperCase())] = value;
    }
  return (
    <div className="arc-tiles" style={block}>
      {["A", "B", "C"].map((x, i) => (
        <span
          key={x}
          style={
            i === 1 && single
              ? changed
                ? r.after
                : r.id === "detect"
                  ? { top: 18 }
                  : {}
              : {}
          }
        >
          {x}
        </span>
      ))}
    </div>
  );
}
export function GameProgress() {
  const [scores] = useScores();
  const wins = scores.filter((x) => x.ok || x.mastered === true),
    misses = scores.filter((x) => !x.ok);
  const progress = new Map();
  for (const win of wins)
    if (win.id.startsWith("value:")) {
      const key = win.id.slice(8);
      progress.set(key, (progress.get(key) || 0) + 1);
    }
  const completed = [...progress.values()].filter((n) => n === 4).length;
  const badges = [
    ["Первый прогноз", wins.length >= 1],
    ["Знаток CSS", wins.length >= 6],
    ["Семь механик", new Set(wins.map((x) => x.mode)).size >= 7],
    ["Работа над ошибками", wins.some((x) => x.recovered)],
  ];
  return (
    <section className="panel lab-library">
      <h2>Мини-игры · {wins.length} освоено</h2>
      {progress.size > 0 && (
        <p>
          Полностью пройдено значений — {completed} из {progress.size} начатых.
        </p>
      )}
      <div className="row">
        {badges.map(([title, won]) => (
          <span
            className={won ? "points" : "chip"}
            title={
              [
                "Решить первый раунд",
                "Решить шесть разных раундов",
                "Освоить все виды игр",
                "Исправить ошибку при повторении",
              ][badges.findIndex((b) => b[0] === title)]
            }
            key={title}
          >
            <Trophy />
            {title}
            {won ? " ✓" : ""}
          </span>
        ))}
      </div>
      <h3>Мои слабые места</h3>
      {misses.length ? (
        misses.map((x) => (
          <a className="chip" key={x.id} href={x.url}>
            <RefreshCw />
            {x.id.startsWith("value:")
              ? x.label
              : modes[x.mode] + " · " + x.label}
          </a>
        ))
      ) : (
        <p>Ошибок для повторения пока нет.</p>
      )}
      <a
        className="crumb"
        href="#/article/properties~display?preview=flex&game=space"
      >
        Открыть мини-игры
      </a>
    </section>
  );
}
export function Arcade(props) {
  const [requested] = useState(() =>
    new URLSearchParams(location.hash.split("?")[1]).get("game"),
  );
  const [classic, showClassic] = useState(
    !!requested && !requested.startsWith("value:"),
  );
  const { a, v } = props.lesson;
  const original = buildLesson(a, v);
  return classic ? (
    <Classic
      {...props}
      lesson={original}
      requested={requested}
      back={() => showClassic(false)}
    />
  ) : (
    <ValueQuest
      lesson={original}
      requested={requested}
      close={props.close}
      classic={() => showClassic(true)}
    />
  );
}
function Classic({ lesson, close, apply, requested, back }) {
  const { a, v, primary } = lesson;
  const dialog = useRef(null),
    scene = useRef(null),
    test = useRef(null);
  const [scores, write] = useScores();
  const topic = topicFor(lesson);
  const choices = optionsFor(a)
    .main.filter((x) => x !== v)
    .slice(0, 2);
  const answer = (a.n.length + v.length) % (choices.length + 1);
  choices.splice(answer, 0, v);
  const original = buildLesson(a, v);
  const context = {
    mode: 6,
    id: a.n + "=" + v,
    topic: a.n,
    prompt: "Вспомните значение " + a.n + " в исходном примере.",
    options: choices,
    answer,
    why: primary.help,
  };
  const pool = [...rounds, ...(choices.length > 1 ? [context] : [])];
  const specific =
    /^(display|flex|gap|justify-content|align-items|order|position|text-overflow|object-fit|box-sizing|grid|grid-template-columns)$/.test(
      a.n,
    );
  const start =
    pool.find((x) => x.id === requested) ||
    (!specific && choices.length > 1
      ? context
      : pool.find((x) => x.topic === topic)) ||
    pool[0];
  const [r, choose] = useState(start),
    [result, finish] = useState(null),
    [selected, mark] = useState([]),
    [second, flip] = useState(false),
    [radius, adjust] = useState(4);
  const [width, resize] = useState(300),
    [measured, measure] = useState(null);
  const solved = result !== null;
  useLayoutEffect(() => {
    const d = dialog.current;
    d.showModal();
    return () => d.close();
  }, []);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) =>
      resize(Math.min(300, e.contentRect.width)),
    );
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);
  const isGap = ["space", "start"].includes(r.id);
  useLayoutEffect(() => {
    if (!isGap) return;
    const distance = (node) => {
      const [a, b] = node.querySelectorAll("span");
      return b.getBoundingClientRect().left - a.getBoundingClientRect().right;
    };
    const before = distance(test.current.firstElementChild),
      after = distance(test.current.lastElementChild);
    measure({
      before,
      after,
      valid:
        width >= 230 &&
        Math.abs(after - before - (r.id === "space" ? 0 : 12)) < 1,
    });
  }, [r, width, isGap]);
  useLayoutEffect(() => {
    if (solved)
      dialog.current
        ?.querySelector(".arc-answer")
        ?.scrollIntoView({ block: "nearest" });
  }, [solved]);
  function launch(next) {
    choose(next);
    finish(null);
    mark([]);
    flip(false);
    adjust(4);
    dialog.current.scrollTop = 0;
  }
  function check(value) {
    if (solved) return;
    const ok = Array.isArray(value)
      ? value.length === 2 && r.answer.every((i) => value.includes(i))
      : r.id === "target"
        ? Math.abs(value - r.answer) <= 2
        : value === r.answer;
    finish(ok);
    const old = scores.find((x) => x.id === r.id);
    const url =
      articleURL(a) + "?" + new URLSearchParams({ preview: v, game: r.id });
    write([
      {
        id: r.id,
        mode: r.mode,
        label: r.id === context.id ? a.n + " · " + v : r.topic,
        url,
        ok,
        mastered: ok || old?.mastered || old?.ok || false,
        recovered: !!old?.recovered || (!!old && !old.ok && ok),
      },
      ...scores.filter((x) => x.id !== r.id),
    ]);
  }
  const playing = r.id === "memory" && !second;
  const next = pool[(pool.indexOf(r) + 1) % pool.length];
  const changed = solved || second;
  const answerText = Array.isArray(r.answer)
    ? r.answer.map((i) => r.options[i]).join(", ")
    : r.id === "target"
      ? "24 px"
      : r.options[r.answer];
  return (
    <dialog
      ref={dialog}
      aria-label="Мини-игры"
      className="arcade"
      onCancel={close}
    >
      <div className="row">
        <Gamepad2 />
        <strong>Мини-игры</strong>
        <span className="grow" />
        <a className="crumb" href="#/awards">
          {scores.filter((x) => x.ok || x.mastered === true).length} освоено
        </a>
        <button className="icon" onClick={close} aria-label="Закрыть игру">
          <X />
        </button>
      </div>
      <button className="crumb" onClick={back}>
        К играм по значению · {v}
      </button>
      <select
        value={r.mode}
        aria-label="Выбрать мини-игру"
        onChange={(e) => launch(pool.find((x) => x.mode === +e.target.value))}
      >
        {modes.map((m, i) => (
          <option key={m} value={i}>
            {m}
          </option>
        ))}
      </select>
      {r.mode === 0 && (
        <select
          className="arc-select"
          aria-label="Сцена для прогноза"
          value={r.id}
          onChange={(e) => launch(rounds.find((x) => x.id === e.target.value))}
        >
          {rounds
            .filter((x) => !x.mode)
            .map((x, i) => (
              <option key={x.id} value={x.id}>
                {
                  [
                    "Flex · зазор",
                    "Flex · начало",
                    "Flex · порядок",
                    "Grid · сетка",
                    "Позиция · сдвиг",
                    "Размеры · блок",
                    "Текст · строка",
                    "Изображение · фото",
                  ][i]
                }
              </option>
            ))}
        </select>
      )}
      {r.mode === 0 && (
        <div className="arc-levels">
          {rounds
            .filter((x) => !x.mode)
            .map((x, i) => (
              <button
                aria-pressed={x === r}
                key={x.id}
                onClick={() => launch(x)}
              >
                {
                  [
                    "Зазор",
                    "Начало",
                    "Порядок",
                    "Сетка",
                    "Сдвиг",
                    "Блок",
                    "Строка",
                    "Фото",
                  ][i]
                }
              </button>
            ))}
        </div>
      )}
      {choices.length > 1 && r !== context && r.id !== context.id && (
        <button className="crumb" onClick={() => launch(context)}>
          По текущему свойству · {a.n}
        </button>
      )}
      <h2>{r.prompt}</h2>
      {isGap && (
        <code className="arc-rule">
          justify-content: {r.base.justifyContent}
        </code>
      )}
      <div ref={scene} className="arc-scene">
        {isGap && (
          <div
            className="arc-test"
            aria-hidden="true"
            ref={test}
            style={{ width }}
          >
            <Scene round={r} />
            <Scene round={r} changed />
          </div>
        )}
        {r.id === context.id ? (
          <Preview
            title="Угадайте значение"
            html={original.html}
            baseStyle={original.base}
            style={codeFor(original, original.active)}
          />
        ) : r.id === "target" ? (
          <div className="arc-pair">
            <div>
              Образец
              <Scene round={r} radius={24} />
            </div>
            <div>
              Ваш вариант
              <Scene round={r} radius={radius} />
            </div>
          </div>
        ) : (
          <div style={{ width }}>
            <Scene round={r} changed={changed} selected={selected} />
          </div>
        )}
      </div>
      {r.id === context.id && (
        <code className="arc-rule">
          {a.n}: {solved ? v : "?"}
        </code>
      )}
      {isGap && measured && (
        <small>
          Ширина {Math.round(width)} px · промежуток{" "}
          {Math.round(measured.before)} px{" "}
          {solved && "→ " + Math.round(measured.after) + " px"}
        </small>
      )}
      {isGap && !measured?.valid ? (
        <p>
          Для замера нужно больше места. Можно выбрать другую сцену без потери
          прогресса.
        </p>
      ) : playing ? (
        <button className="btn primary" onClick={() => flip(true)}>
          Запомнил, показать изменение
        </button>
      ) : r.id === "target" ? (
        <>
          <Range
            label="Скругление"
            value={radius}
            max={40}
            unit="px"
            onChange={(x) => {
              if (!solved) adjust(x);
            }}
          />
          {!solved && (
            <button className="btn primary" onClick={() => check(radius)}>
              Сравнить
            </button>
          )}
        </>
      ) : (
        <div className="arc-answers">
          {r.options.map((option, i) => (
            <button
              disabled={solved}
              aria-pressed={selected.includes(i)}
              className={
                solved && [r.answer].flat().includes(i) ? "correct" : ""
              }
              key={i}
              onClick={() => {
                const values = selected.includes(i)
                  ? selected.filter((x) => x !== i)
                  : [...selected, i];
                mark(values);
                if (r.id !== "build") check(i);
              }}
            >
              {option}
            </button>
          ))}
          {r.id === "build" && !solved && (
            <button
              disabled={selected.length !== 2}
              onClick={() => check(selected)}
            >
              Проверить пару
            </button>
          )}
        </div>
      )}
      {solved && (
        <section className="arc-answer" role="status">
          <strong>{result ? "Верно!" : "Ответ — " + answerText}</strong>
          <p>{r.why}</p>
          {r.id === "space" && (
            <p>Каждый промежуток равен ({Math.round(width)} − 180) / 2 px.</p>
          )}
          <div className="row">
            <button className="btn primary" onClick={() => launch(next)}>
              Следующий раунд
            </button>
            <button className="chip" onClick={() => launch(r)}>
              Повторить
            </button>
            {apply && a.n === "display" && v === "flex" && isGap && (
              <button
                className="chip"
                onClick={() =>
                  apply({
                    count: 3,
                    preset: -1,
                    rules: {
                      gap: "24px",
                      "justify-content": r.base.justifyContent,
                    },
                  })
                }
              >
                В инспектор
              </button>
            )}
          </div>
        </section>
      )}
    </dialog>
  );
}
