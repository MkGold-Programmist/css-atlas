import { useMemo } from "react";
import { MousePointerClick, Plus } from "lucide-react";
import {
  elementAt,
  mainRule,
  nameFor,
  readValue,
  rulesFor,
  toHex,
  writeValue,
} from "../../utils/source.js";
import { tagByName, tagURL } from "../../data/htmlTags.js";

const sizes = [
  ["padding", "Отступ внутри", 80],
  ["margin", "Отступ снаружи", 80],
  ["border-radius", "Скругление", 80],
  ["font-size", "Размер текста", 72],
  ["gap", "Между детьми", 60],
  ["width", "Ширина", 800],
];
const choices = [
  ["display", "Раскладка детей", ["block", "flex", "grid", "inline-block"]],
  ["text-align", "Текст", ["left", "center", "right"]],
];
const paints = [
  ["background", "Фон"],
  ["color", "Цвет текста"],
];
// Выбрали элемент в результате: видим его правила и настраиваем без печати.
export function Tune({ html, css, at, picking, pick, change, go }) {
  const el = useMemo(
    () => (at === null ? null : elementAt(html, at)),
    [html, at],
  );
  const rules = useMemo(() => (el ? rulesFor(el, css) : []), [el, css]);
  if (!el)
    return (
      <div className="tune">
        <p className="side-note">
          Нажмите кнопку и выберите что угодно в результате. Здесь появятся его
          код и настройки.
        </p>
        <button
          type="button"
          className="btn primary"
          aria-pressed={picking}
          onClick={() => pick(!picking)}
        >
          <MousePointerClick />
          {picking ? "Выберите элемент" : "Выбрать элемент"}
        </button>
      </div>
    );
  const own = mainRule(el, css);
  const info = tagByName(el.localName);
  // Значение берём из последнего правила, где оно записано.
  const value = (prop) =>
    readValue(css, own, prop) ||
    readValue(
      css,
      rules.findLast((r) => !r.media && readValue(css, r, prop)),
      prop,
    );
  function set(prop, next) {
    if (own) return change(writeValue(css, own, prop, next));
    if (next)
      change(
        (
          css.trimEnd() +
          "\n\n" +
          nameFor(el) +
          " {\n  " +
          prop +
          ": " +
          next +
          ";\n}\n"
        ).trimStart(),
      );
  }
  return (
    <div className="tune">
      <p className="tune-name">
        <code>
          &lt;{el.localName}
          {el.id && " #" + el.id}
          {[...el.classList].map((c) => " ." + c).join("")}&gt;
        </code>
        {info && (
          <small>
            {info.desc}. <a href={tagURL(info)}>Подробнее</a>
          </small>
        )}
      </p>
      <h3>Правила CSS</h3>
      {rules.length ? (
        rules.map((r) => (
          <button
            type="button"
            className="tune-rule"
            key={r.from}
            title="Перейти к правилу"
            onClick={() => go(0, r.from, r.to + 1)}
          >
            <code>{r.selector.replace(/\s+/g, " ")}</code>
            {r.media && <small>{r.media}</small>}
          </button>
        ))
      ) : (
        <p className="side-note">Своих правил нет, работают стили браузера.</p>
      )}
      <h3>
        Настроить <code>{own?.selector || nameFor(el)}</code>
      </h3>
      {paints.map(([prop, label]) => (
        <label className="tune-line" key={prop}>
          <span>{label}</span>
          <input
            type="color"
            aria-label={label}
            value={toHex(value(prop), css) || "#ffffff"}
            onChange={(e) => set(prop, e.target.value)}
          />
          <code>{value(prop).slice(0, 18) || "не задан"}</code>
        </label>
      ))}
      {sizes.map(([prop, label, max]) => {
        const now = value(prop),
          px = /^-?[\d.]+(px)?$/.test(now) ? parseFloat(now) : null;
        return (
          <label className="tune-line" key={prop}>
            <span>{label}</span>
            {now && px === null ? (
              <button
                type="button"
                className="chip"
                title="Сложное значение. Нажмите, чтобы начать с одного числа"
                onClick={() => set(prop, "16px")}
              >
                <Plus />
                Одним числом
              </button>
            ) : (
              <input
                type="range"
                aria-label={label}
                min="0"
                max={Math.max(max, px || 0)}
                value={px ?? 0}
                onChange={(e) => set(prop, e.target.value + "px")}
              />
            )}
            <code>{now || "—"}</code>
          </label>
        );
      })}
      {choices.map(([prop, label, options]) => (
        <label className="tune-line" key={prop}>
          <span>{label}</span>
          <select
            value={value(prop)}
            aria-label={label}
            onChange={(e) => set(prop, e.target.value)}
          >
            <option value="">не задано</option>
            {[...new Set([...options, value(prop)].filter(Boolean))].map(
              (v) => (
                <option key={v}>{v}</option>
              ),
            )}
          </select>
        </label>
      ))}
      <button
        type="button"
        className="btn"
        aria-pressed={picking}
        onClick={() => pick(!picking)}
      >
        <MousePointerClick />
        {picking ? "Выберите элемент" : "Другой элемент"}
      </button>
    </div>
  );
}
