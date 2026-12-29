import { useState } from "react";
import {
  BookOpen,
  RotateCcw,
  SlidersHorizontal,
  Check,
  Palette,
} from "lucide-react";
import { byName } from "../../data/catalog";
import { describe } from "../../data/lessonHelp";
import { optionsFor } from "../../utils/lessonOptions";
import { articleURL } from "../../utils/routes";
import { numericFields, withNumbers } from "../../utils/numeric";
import { colorKey } from "../../utils/workshop";
import { Range } from "../editor/Range";
import { useLocal } from "../../hooks/useLocal";

const palettes = {
  Ирис: ["#38215c", "#603ac6", "#8254de", "#aa7cf5", "#ccafff", "#ede4ff"],
  Лагуна: ["#043740", "#006165", "#008e91", "#22c4b3", "#85e7da", "#d8fbf8"],
  Закат: ["#6d183c", "#b8245f", "#e65175", "#ff805c", "#ffb95e", "#fff1d6"],
  Сад: ["#103b2c", "#25613c", "#4e9257", "#97c75e", "#d3e899", "#f6f9d8"],
  Графит: ["#111827", "#334155", "#64748b", "#94a3b8", "#e2e8f0", "#ffffff"],
};
function hex(value) {
  if (/^#[\da-f]{6}$/i.test(value)) return value.toLowerCase();
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  return (
    "#" +
    Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("")
  );
}
export function PaintPicker({ value, change, name }) {
  const [family, set] = useLocal("atlas-palette", "Ирис");
  const [draft, edit] = useState(null);
  const color = hex(value);
  function apply(v) {
    edit(null);
    change(v);
  }
  return (
    <div className="paint-picker">
      <div className="paint-head">
        <Palette />
        <b>Палитра</b>
        <select
          aria-label="Палитра"
          value={family}
          onChange={(e) => set(e.target.value)}
        >
          {Object.keys(palettes).map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>
      <div className="paint-row">
        {(palettes[family] || palettes["Ирис"]).map((c) => (
          <button
            key={c}
            aria-label={c}
            title={c}
            aria-pressed={color === c}
            style={{ background: c }}
            onClick={() => apply(c)}
          >
            {color === c && <Check />}
          </button>
        ))}
      </div>
      <div className="paint-custom">
        <input
          type="color"
          aria-label={"Свой цвет " + name}
          value={color}
          onChange={(e) => apply(e.target.value)}
        />
        <input
          aria-label="Цвет HEX"
          className="hex"
          maxLength={7}
          value={draft ?? color}
          spellCheck={false}
          onFocus={(e) => e.target.select()}
          onBlur={() => edit(null)}
          onChange={(e) => {
            const raw = e.target.value;
            edit(raw);
            if (/^#?[0-9a-f]{6}$/i.test(raw))
              change("#" + raw.replace("#", ""));
          }}
        />
        <small>Свой цвет</small>
      </div>
    </div>
  );
}
function Rule({ entry, active, selected, change, select, last }) {
  const { key, val, help } = entry;
  const a = byName(key);
  const current = active || last || val;
  const options = [...new Set([current, val, ...optionsFor(a).main])].filter(
    (v) => CSS.supports(key, v),
  );
  const fields = numericFields(key, current);
  const pick = (v) => {
    change(key, v);
  };
  return (
    <div
      className={"rule" + (active ? " on" : "") + (selected ? " chosen" : "")}
    >
      <div className="rule-line">
        <button
          className="rule-switch"
          aria-label={key}
          title={active ? "Выключить" : "Включить"}
          aria-pressed={!!active}
          onClick={() => pick(active ? null : current)}
        >
          <span />
        </button>
        <button
          className="rule-label"
          aria-expanded={selected}
          onClick={() => select(selected ? "" : key)}
        >
          {key}
        </button>
        <select
          aria-label={"Значение " + key}
          value={active || ""}
          onChange={(e) => pick(e.target.value || null)}
        >
          <option value="">Выкл.</option>
          {options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      {selected && (
        <div className="rule-more">
          <div className="row">
            <small>{active ? describe(a, current) : help}</small>
            <a
              aria-label={"Справка " + key}
              title={"Открыть " + key}
              href={articleURL(a)}
            >
              <BookOpen />
            </a>
          </div>
          {active &&
            fields.map(({ index, ...field }) => (
              <Range
                key={index}
                {...field}
                onChange={(x) => {
                  const next = withNumbers(current, {
                    [index]: x + field.unit,
                  });
                  if (CSS.supports(key, next)) pick(next);
                }}
              />
            ))}
          {colorKey(key) && (
            <input
              type="color"
              aria-label={"Цвет " + key}
              value={hex(current)}
              onChange={(e) => pick(e.target.value)}
            />
          )}
        </div>
      )}
    </div>
  );
}
export function Inspector({
  lesson,
  entries,
  last,
  rules,
  change,
  focus,
  reset,
  count,
  setCount,
  session,
  update,
  mode,
}) {
  const chosen = session.chosen ?? focus ?? "";
  const select = (chosen) => update({ chosen });
  const container = entries.filter((e) => e.sel === ".box");
  const item = entries.filter((e) => e.sel !== ".box");
  const layout =
    lesson.a.n === "display" && ["flex", "grid"].includes(lesson.kind);
  const tab =
    session.tab || (item.some((e) => e.key === focus) ? "item" : "box");
  const setTab = (tab) => update({ tab });
  const visible = tab === "item" ? item : container;
  const ordered = [...visible].sort(
    (a, b) => Number(b.key === focus) - Number(a.key === focus),
  );
  return (
    <section className="panel rule-panel">
      <div className="rule-top">
        <SlidersHorizontal />
        <h2>
          {layout ? (lesson.kind === "grid" ? "Grid" : "Flexbox") : "Настройки"}
        </h2>
        <button
          className="icon"
          aria-label="Сбросить настройки"
          title="Сбросить настройки"
          onClick={() => {
            reset();
          }}
        >
          <RotateCcw />
        </button>
      </div>
      {layout && (
        <Range
          label="Элементов"
          min={2}
          max={8}
          value={count}
          unit=""
          onChange={setCount}
        />
      )}
      {item.length > 0 && (
        <div className="rule-tabs">
          {["box", "item"].map((t, i) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {i ? (layout ? "Элемент B" : "Дочерние") : "Контейнер"}
            </button>
          ))}
        </div>
      )}
      <div className="rule-scroll">
        {ordered
          .filter(
            (e, i) =>
              mode !== "simple" || i < 4 || rules[e.key] || chosen === e.key,
          )
          .map((e) => (
            <Rule
              key={e.key}
              entry={e}
              last={last?.[e.key]}
              active={rules[e.key]}
              selected={chosen === e.key}
              change={change}
              select={select}
            />
          ))}
      </div>
      {mode === "simple" &&
        ordered.some((e, i) => i >= 4 && !rules[e.key] && chosen !== e.key) && (
          <button className="chip" onClick={() => update({ mode: "pro" })}>
            Показать все настройки
          </button>
        )}
      <small className="rule-hint">
        Нажмите на название для пояснения. Выбор значения включает свойство.
      </small>
    </section>
  );
}
