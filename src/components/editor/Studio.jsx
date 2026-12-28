import { RotateCcw, Plus, Trash2, Palette, Download } from "lucide-react";
import { useLocal } from "../../hooks/useLocal";
import { Copy } from "./Copy";
import { Range } from "./Range";

const palettes = [
  ["Сирень", "#8060ef", "#da85ed", "#ffbcc0"],
  ["Лагуна", "#2157bd", "#18b5c1", "#98f2c0"],
  ["Персик", "#ea577d", "#ff996a", "#ffdf92"],
  ["Сумерки", "#252451", "#664ab2", "#ee94bd"],
];
const initial = {
  type: "linear",
  angle: 125,
  colors: palettes[0].slice(1),
  middle: 55,
  radius: 28,
  shadow: true,
  inset: false,
  x: 4,
  y: 18,
  blur: 36,
  spread: 0,
  tint: "#552e97",
  alpha: 36,
};
function download(css) {
  const html =
    '<!doctype html><html lang="ru"><meta charset="utf-8"><title>CSS Atlas</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#f9f5ff}' +
    css +
    '</style><div class="card"></div></html>';
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  link.download = "atlas-card.html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function Studio({ focus }) {
  const [s, set] = useLocal("atlas-studio", initial);
  const change = (patch) => set((prev) => ({ ...prev, ...patch }));
  const color = (i, v) =>
    change({ colors: s.colors.map((c, j) => (i === j ? v : c)) });
  const direction =
    s.type === "linear"
      ? s.angle + "deg"
      : s.type === "conic"
        ? "from " + s.angle + "deg"
        : "circle";
  const stops = s.colors
    .map(
      (c, i) =>
        c +
        " " +
        (i === 0 ? 0 : i === s.colors.length - 1 ? 100 : s.middle) +
        "%",
    )
    .join(", ");
  const gradient =
    s.type === "solid"
      ? s.colors[0]
      : s.type + "-gradient(" + direction + ", " + stops + ")";
  const shadow = s.shadow
    ? (s.inset ? "inset " : "") +
      [s.x, s.y, s.blur, s.spread].map((x) => x + "px").join(" ") +
      " " +
      s.tint +
      Math.round(s.alpha * 2.55 + 1e-8)
        .toString(16)
        .padStart(2, "0")
    : "none";
  const css = [
    ".card {",
    "  width: min(70vw, 300px);",
    "  aspect-ratio: 5 / 3;",
    "  border-radius: " + s.radius + "px;",
    "  background: " + gradient + ";",
    "  box-shadow: " + shadow + ";",
    "}",
  ].join("\n");
  const range = (key, label, max, min = 0, unit = "px") => (
    <Range
      label={label}
      min={min}
      max={max}
      value={s[key]}
      unit={unit}
      onChange={(v) => change({ [key]: v })}
    />
  );
  const shadowPanel = (
    <section className="panel settings" key="shadow">
      <div className="setting-heading">
        <h3>Тень</h3>
        <label>
          <input
            type="checkbox"
            checked={s.shadow}
            onChange={() => change({ shadow: !s.shadow })}
          />
          Включить
        </label>
      </div>
      <fieldset disabled={!s.shadow}>
        <div className="setting-heading">
          <label className="swatch">
            <input
              type="color"
              value={s.tint}
              onChange={(e) => change({ tint: e.target.value })}
            />
            Цвет тени
          </label>
          <label>
            <input
              type="checkbox"
              checked={s.inset}
              onChange={() => change({ inset: !s.inset })}
            />
            Внутри
          </label>
        </div>
        <div className="ranges">
          {range("x", "По горизонтали", 80, -80)}
          {range("y", "По вертикали", 80, -80)}
          {range("blur", "Размытие", 100)}
          {range("spread", "Расширение", 50, -40)}
          {range("alpha", "Непрозрачность", 100, 0, "%")}
        </div>
      </fieldset>
      <small>
        Первые два числа задают сдвиг. Чем больше размытие, тем мягче край.
        Расширение меняет размер тени.
      </small>
    </section>
  );
  const fillPanel = (
    <section className="panel settings" key="fill">
      <div className="setting-heading">
        <h3>Заливка</h3>
        <select
          aria-label="Тип заливки"
          value={s.type}
          onChange={(e) => change({ type: e.target.value })}
        >
          {Object.entries({
            linear: "Линейный градиент",
            radial: "Радиальный градиент",
            conic: "Конический градиент",
            solid: "Один цвет",
          }).map(([k, name]) => (
            <option key={k} value={k}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className="row palettes">
        {palettes.map(([name, ...colors]) => (
          <button
            key={name}
            title={name}
            aria-label={name}
            style={{
              background: "linear-gradient(110deg, " + colors.join(",") + ")",
            }}
            onClick={() => change({ colors })}
          />
        ))}
      </div>
      <div className="row">
        {s.colors.slice(0, s.type === "solid" ? 1 : 3).map((c, i) => (
          <label key={i} className="swatch">
            <input
              aria-label={"Цвет " + (i + 1)}
              type="color"
              value={c}
              onChange={(e) => color(i, e.target.value)}
            />
            <code>{c}</code>
          </label>
        ))}
        {s.type !== "solid" &&
          (s.colors.length === 3 ? (
            <button
              className="icon"
              title="Убрать средний цвет"
              onClick={() => change({ colors: [s.colors[0], s.colors[2]] })}
            >
              <Trash2 />
            </button>
          ) : (
            <button
              className="chip"
              onClick={() =>
                change({ colors: [s.colors[0], "#fd9cdc", s.colors[1]] })
              }
            >
              <Plus />
              Цвет
            </button>
          ))}
      </div>
      <div className="ranges">
        {["linear", "conic"].includes(s.type) &&
          range("angle", "Угол", 360, 0, "°")}
        {s.colors.length === 3 &&
          s.type !== "solid" &&
          range("middle", "Средний цвет", 100, 0, "%")}
        {range("radius", "Радиус углов", 90)}
      </div>
      <small>
        {
          {
            linear:
              "При 90° цвет меняется слева направо, при 180° — сверху вниз.",
            radial: "Цвета расходятся кругами от центра карточки.",
            conic: "Цвета идут по кругу. Угол задаёт начало первого сектора.",
            solid: "Один цвет заполняет всю карточку.",
          }[s.type]
        }
      </small>
    </section>
  );
  return (
    <div className="studio">
      <div className="studio-settings">
        {focus === "shadow"
          ? [shadowPanel, fillPanel]
          : [fillPanel, shadowPanel]}
      </div>
      <div className="panel studio-preview">
        <div className="paneltop">
          <Palette />
          Результат
          <span className="grow" />
          <button onClick={() => set(initial)}>
            <RotateCcw />
            Сбросить
          </button>
        </div>
        <div className="canvas">
          <div
            style={{
              background: gradient,
              boxShadow: shadow,
              borderRadius: s.radius,
            }}
          />
        </div>
        <div className="paneltop">
          CSS
          <span className="grow" />
          <button onClick={() => download(css)}>
            <Download />
            Скачать HTML
          </button>
          <Copy text={css} />
        </div>
        <pre>{css}</pre>
      </div>
    </div>
  );
}
