import { useState } from "react";
import {
  Eye,
  CodeXml,
  Download,
  RotateCcw,
  Check,
  Plus,
  BookOpen,
  SlidersHorizontal,
} from "lucide-react";
import { Code } from "../editor/Editor";
import { Preview } from "../editor/Preview";
import { Copy } from "../editor/Copy";
import { useLocal } from "../../hooks/useLocal";
import { codeFor, trainingId } from "../../utils/lesson";
import { optionsFor } from "../../utils/lessonOptions";
import { byName } from "../../data/catalog";
import { articleURL } from "../../utils/routes";

function download(lesson, css) {
  const text =
    '<!doctype html>\n<html lang="ru">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>CSS Atlas</title>\n<style>\n' +
    lesson.base +
    "\n" +
    css.replace(/<\\?\/style/gi, "<\\/style") +
    "\n</style>\n<body>\n" +
    lesson.html +
    "\n</body></html>";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/html;charset=utf-8" }),
  );
  a.download = "atlas-" + lesson.a.n + ".html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function Extra({ entry, active, onChange }) {
  const a = byName(entry.key);
  const options = [...new Set([entry.val, ...optionsFor(a).main])];
  return (
    <div className={"extra " + (active ? "enabled" : "")}>
      <div className="extra-controls">
        <button
          className="toggle-rule"
          aria-label={entry.key}
          aria-pressed={!!active}
          onClick={() => onChange(active ? null : entry.val)}
        >
          {active ? <Check /> : <Plus />}
          <code>{entry.key}</code>
        </button>
        <select
          value={active || entry.val}
          aria-label={"Значение " + entry.key}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <a
          className="icon"
          href={articleURL(a)}
          aria-label={"Открыть " + entry.key}
          title={"Открыть " + entry.key}
        >
          <BookOpen />
        </a>
      </div>
      <p>{entry.help}</p>
    </div>
  );
}
export function LessonWorkbench({ lesson }) {
  const { a, v, primary, extras, active, base, html, note } = lesson;
  const id = trainingId(a, v);
  const initial = Object.fromEntries(active.map((c) => [c.key, c.val]));
  const [settings, setSettings] = useLocal(id + "-settings", initial);
  const [manual, setManual] = useLocal(id + "-css", null);
  const [tab, pick] = useState(0);
  const [full, expand] = useState(false),
    [mobile, resize] = useState(false),
    [paused, pause] = useState(false),
    [restart, replay] = useState(0);
  const [compare, toggle] = useState(false);

  const added = extras
    .filter((e) => settings[e.key])
    .map((e) => ({ ...e, val: settings[e.key] }));
  const generated = codeFor(lesson, added);
  const css = manual ?? generated;
  const files = [css, html, base];
  function change(key, value) {
    setSettings({ ...settings, [key]: value });
    pick(0);
    toggle(false);
  }
  function reset() {
    setManual(null);
    setSettings(initial);
    pick(0);
    toggle(false);
  }
  function edit(text) {
    if (text !== css) {
      setManual(text === generated ? null : text);
      toggle(false);
    }
  }
  const subject = primary.sel.includes("nth-child")
    ? "Второй элемент внутри .box"
    : primary.sel.endsWith("::first-letter")
      ? "Первая буква текста внутри .box"
      : primary.sel.includes("::")
        ? "Псевдоэлемент перед содержимым .box"
        : "Элемент с классом box";
  return (
    <>
      <div className="lesson-caption">
        <h2>Готовый пример</h2>
        <button className="btn" onClick={() => download(lesson, css)}>
          <Download />
          Скачать HTML
        </button>
      </div>
      <div
        className={"lab lesson-lab immersive" + (full ? " expanded" : "")}
        onKeyDown={(e) => {
          if (e.key === "Escape") expand(false);
        }}
      >
        <section className="panel">
          <div className="paneltop">
            {["CSS", "HTML", "База"].map((x, i) => (
              <button
                key={x}
                className={tab === i ? "selected" : ""}
                onClick={() => pick(i)}
              >
                {x}
              </button>
            ))}
            <span className="grow" />
            <Copy text={files[tab]} />
            <button
              className="icon"
              title="Вернуть исходный пример"
              aria-label="Вернуть исходный пример"
              onClick={reset}
            >
              <RotateCcw />
            </button>
          </div>
          <Code
            key={tab}
            text={files[tab]}
            change={!tab ? edit : undefined}
            readOnly={tab !== 0}
            isHTML={tab === 1}
          />
        </section>
        <section className="panel">
          <div className="paneltop">
            <Eye />
            <button
              className={!compare ? "selected" : ""}
              onClick={() => toggle(false)}
            >
              Результат
            </button>
            <button
              className={compare ? "selected" : ""}
              onClick={() => toggle(true)}
            >
              Только база
            </button>
            <span className="grow" />
            <button onClick={() => expand(!full)}>
              {full ? "Свернуть" : "На весь экран"}
            </button>
          </div>
          <div style={{ maxWidth: mobile ? 360 : "100%", margin: "auto" }}>
            <Preview
              paused={paused}
              restart={restart}
              validate
              html={html}
              baseStyle={base}
              style={compare ? "" : css}
            />
          </div>
          <div className="paneltop">
            <button onClick={() => resize(!mobile)}>
              {mobile ? "Вся ширина" : "360 px"}
            </button>
            <button onClick={() => pause(!paused)}>
              {paused ? "Продолжить" : "Пауза"}
            </button>
            <button
              onClick={() => {
                pause(false);
                replay(restart + 1);
              }}
            >
              Повторить
            </button>
          </div>
        </section>
      </div>
      {note && <p className="notice">{note}</p>}
      {manual !== null && (
        <div className="notice row">
          Открыт ваш черновик. Настройки ниже меняют конструктор примера.
          <button className="btn" onClick={() => setManual(null)}>
            Заменить черновик кодом конструктора
          </button>
        </div>
      )}
      <div className="lesson-breakdown">
        <h3>Как читать код</h3>
        <p>
          <code>{primary.sel}</code> — {subject.toLowerCase()}. Фигурные скобки
          объединяют его стили. Внутри пишем имя свойства, двоеточие, значение и
          точку с запятой.
        </p>
        <div className="declaration">
          <code>
            {primary.key}: {v};
          </code>
          <span>{primary.help}</span>
        </div>
        {added.map((e) => (
          <div key={e.key} className="declaration">
            <code>
              {e.key}: {e.val};
            </code>
            <span>{e.help}</span>
          </div>
        ))}
        {a.n === "display" &&
          ["flex", "inline-flex", "grid", "inline-grid"].includes(v) && (
            <p>
              В HTML обёртка <code>&lt;div class="box"&gt;</code> содержит
              карточки <code>&lt;span&gt;</code>. Правило <code>.box</code>{" "}
              управляет раскладкой, а <code>.box &gt; :nth-child(2)</code>{" "}
              выбирает только вторую карточку. Знак <code>&gt;</code>{" "}
              ограничивает выбор прямыми потомками.
            </p>
          )}
        <p>
          Вкладка HTML показывает разметку, «База» — начальное оформление.
          Сравните результат с базой, чтобы увидеть действие CSS.
        </p>
      </div>
      {extras.length > 0 && (
        <div className="companions">
          <h2>
            <SlidersHorizontal /> Связанные свойства
          </h2>
          <p>
            Нажмите на свойство или выберите значение, чтобы изменить пример.
            Значок книги открывает отдельный урок.
          </p>
          <div className="companion-layout">
            <aside className="panel companion-result">
              <div className="paneltop">
                <Eye /> Конструктор <span className="grow" />
                <Copy text={generated} />
              </div>
              <Preview
                html={html}
                baseStyle={base}
                style={generated}
                title="Результат настроек"
              />
              <pre>{generated}</pre>
            </aside>
            <div className="companion-fields">
              {[".box", ".box > :nth-child(2)"].map((sel) => {
                const group = extras.filter((c) => c.sel === sel);
                if (!group.length) return null;
                return (
                  <section key={sel}>
                    <h3>
                      {sel === ".box"
                        ? extras.some((c) => c.sel !== sel)
                          ? "Контейнер"
                          : "Основной элемент"
                        : "Дочерний элемент B"}{" "}
                      <code>{sel}</code>
                    </h3>
                    <div className="extra-grid">
                      {group.map((entry) => (
                        <Extra
                          key={entry.key}
                          entry={entry}
                          active={settings[entry.key]}
                          onChange={(val) => change(entry.key, val)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
          <a
            className="btn"
            href="#example"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("example").scrollIntoView();
            }}
          >
            К редактору
          </a>
        </div>
      )}
    </>
  );
}
