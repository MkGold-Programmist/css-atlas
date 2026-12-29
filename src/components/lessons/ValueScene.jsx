import { useState } from "react";
import { Preview } from "../editor/Preview";
import { codeFor, buildLesson } from "../../utils/lesson";
import { sources } from "../../data/valueMissions";
import { isCascade } from "../../utils/valueGames";

function Cascade({ lesson }) {
  const { a, v } = lesson;
  const labels = ["Родитель", "Начальное", "Источник", "Слой"];
  const active = {
    inherit: [0],
    initial: [1],
    unset: a.h === true ? [0] : a.h === false ? [1] : [0, 1],
    revert: [2],
    "revert-layer": [3],
  }[v];
  return (
    <div className="quest-cascade">
      <div>
        {labels.map((x, i) => (
          <span key={x} className={active.includes(i) ? "picked" : ""}>
            {x}
          </span>
        ))}
      </div>
      <b>{a.n}</b>
      <small>{sources[v]}</small>
    </div>
  );
}
const align = {
  start: "flex-start",
  end: "flex-end",
  justify: "space-between",
};
function Model({ lesson }) {
  const { a, v } = lesson,
    n = a.n;
  const off = [
    "none",
    "false",
    "0",
    "no-drag",
    "ignore",
    "disabled",
    "no-repeat",
  ].includes(v);
  const vertical = /vertical|block-axis|^tb|^bt/.test(v);
  const color = CSS.supports("color", v) ? v : "#7c51dc";
  if (isCascade(v)) return <Cascade lesson={lesson} />;
  if (n.includes("appearance")) {
    const label = v.replace(/-/g, " ");
    if (/check|radio/.test(v))
      return (
        <label className="model-control">
          <input
            readOnly
            checked
            type={v.includes("radio") ? "radio" : "checkbox"}
          />
          Atlas
        </label>
      );
    if (/progress|meter|range|slider|scale/.test(v))
      return (
        <div className="model-paper">
          <progress value="65" max="100" /> 65%
        </div>
      );
    if (/menu|list|combo/.test(v))
      return (
        <div className="model-paper">
          Список ▾<hr />
          Пункт А<br />
          Пункт Б
        </div>
      );
    return (
      <div
        className="model-control"
        style={{
          border: off ? "none" : "2px solid #885cdf",
          boxShadow: off ? "none" : undefined,
        }}
      >
        {off ? "Без оформления" : label}
      </div>
    );
  }
  if (n === "caret" || n.includes("user-") || n.includes("focus")) {
    const highlighted = /select|text|all/.test(v) && !v.includes("none");
    return (
      <div
        className="model-control"
        style={{
          outline: off ? "none" : "2px solid " + color,
          opacity: off ? 0.65 : 1,
        }}
      >
        <span style={{ background: highlighted ? "#b4e2ff" : "transparent" }}>
          Текст
        </span>
        {!off && (
          <i
            style={{
              background: color,
              width: v === "block" ? 10 : v === "underscore" ? 14 : 2,
              height: v === "underscore" ? 3 : 22,
              alignSelf: "flex-end",
            }}
          />
        )}
      </div>
    );
  }
  if (n === "initial-letter-align" || n.includes("hanging-punctuation"))
    return (
      <div className="model-paper">
        <span
          style={{
            fontSize: 40,
            verticalAlign:
              v === "hanging" ? "top" : v === "auto" ? "middle" : "baseline",
            color,
          }}
        >
          А
        </span>
        тлас стилей
        <br />
        Новая строка.
      </div>
    );
  if (n === "ruby-merge")
    return (
      <div className="model-paper" lang="ja" style={{ fontSize: 28 }}>
        {v === "collapse" ? (
          <ruby>
            東京<rt>とうきょう</rt>
          </ruby>
        ) : (
          <ruby>
            東<rt>とう</rt>京<rt>きょう</rt>
          </ruby>
        )}
      </div>
    );
  if (n === "text-decoration-skip" || n === "text-decoration-skip-spaces")
    return (
      <div
        className="model-paper"
        style={{
          fontSize: 22,
          textDecoration: off ? "underline" : "none",
          textDecorationColor: color,
        }}
      >
        <u>Текст</u> <u>и</u> <u>пробелы</u>
      </div>
    );
  if (n.includes("high-contrast"))
    return (
      <div
        className="model-paper"
        style={{
          background: off ? "#e9dfff" : "#17152d",
          color: off ? "#553da8" : "#ffe672",
        }}
      >
        Контраст · Aa
      </div>
    );
  if (
    n.includes("wrap-flow") ||
    n.includes("wrap-through") ||
    n.includes("float-edge")
  )
    return (
      <div className="model-paper" style={{ maxWidth: 200 }}>
        <b
          style={{
            float: v === "start" ? "right" : "left",
            background: "#bda7ff",
            padding: 16,
            margin: v === "margin-box" ? 12 : 4,
          }}
        >
          A
        </b>
        Вокруг блока идёт строка текста с переносами.
      </div>
    );
  if (/line-clamp|max-lines/.test(n))
    return (
      <div className="model-paper">
        <div
          style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: parseInt(v) || "unset",
            overflow: "hidden",
          }}
        >
          Над лесом встала луна.
          <br />
          На реке зажглись огни.
          <br />В траве блестела роса.
          <br />
          Город уснул.
        </div>
      </div>
    );
  if (/scrollbar|overflow-style/.test(n)) {
    const bar = /track/.test(n),
      arrow = /arrow/.test(n);
    return (
      <div className="model-scroll">
        <div>
          Статья
          <br />
          Глава первая
          <br />
          Глава вторая
          <br />
          Глава третья
        </div>
        {!off && (
          <i
            style={{
              background: bar ? color : "#cdc9ef",
              color: arrow ? color : "#443b74",
            }}
          >
            ▲<b style={{ background: bar || arrow ? "#8b6df0" : color }} />▼
          </i>
        )}
      </div>
    );
  }
  if (
    /box-|grid-|orient|tracks|progression|masonry/.test(n) &&
    !n.includes("clip-box")
  ) {
    const style = {
      display: "flex",
      gap: 6,
      alignItems: "center",
      flexDirection: vertical
        ? "column"
        : v === "reverse"
          ? "row-reverse"
          : "row",
    };
    if (n === "box-pack") style.justifyContent = align[v] || v;
    if (n === "box-align") style.alignItems = align[v] || v;
    if (n === "box-lines" && v === "multiple") style.flexWrap = "wrap";
    if (n.includes("grid-") || n.includes("masonry"))
      Object.assign(style, {
        display: "grid",
        gridTemplateColumns:
          n.includes("columns") && v !== "none" ? v : "1fr 1fr",
      });
    return (
      <div className="model-flex" style={style}>
        {["A", "B", "C"].map((x) => (
          <b
            key={x}
            style={{ flexBasis: n === "box-lines" ? "45%" : undefined }}
          >
            {x}
          </b>
        ))}
      </div>
    );
  }
  if (
    /mask|repeat|resolution|filter|outline-radius|border-|stroke-color|path-length|context-properties/.test(
      n,
    )
  ) {
    const repeat = /repeat/.test(n) && !off;
    return (
      <svg viewBox="0 0 228 110" width="100%" aria-label="Схема контура">
        <rect
          x="14"
          y="13"
          width="200"
          height="84"
          rx={n.includes("radius") ? parseFloat(v) || 0 : 9}
          fill="#d4ccff"
          stroke={off ? "transparent" : color}
          strokeWidth={
            n.includes("width") ? Math.min(20, parseFloat(v) || 0) : 5
          }
        />
        {Array.from({ length: repeat ? 4 : 1 }, (_, i) => (
          <path
            key={i}
            transform={
              "translate(" +
              (repeat ? 20 + i * 50 : 74) +
              " 20) scale(" +
              (repeat ? 0.53 : 1) +
              ")"
            }
            d="M4 61 L28 20 L46 44 L63 12 L79 61Z"
            fill={n.includes("mask") && v === "luminance" ? "#fff" : color}
            stroke={color}
            strokeWidth="3"
          />
        ))}
      </svg>
    );
  }
  if (/zoom|scroll|snap|touch|drag|translation/.test(n)) {
    const axis = /(-y|vertical)/.test(n);
    return (
      <div className="model-track" data-axis={axis ? "y" : "x"}>
        <div style={{ gap: off ? 2 : 10 }}>
          {[1, 2, 3].map((i) => (
            <span
              key={i}
              style={{
                transform:
                  n.includes("zoom") && i === 2
                    ? "scale(" +
                      Math.min(1.6, (parseFloat(v) || 100) / 100) +
                      ")"
                    : "",
                outline: i === 2 && !off ? "2px dashed #5c3bcb" : "",
              }}
            >
              {i}
            </span>
          ))}
        </div>
        <small>
          {axis ? "Ось Y" : "Ось X"} · {a.desc}
        </small>
      </div>
    );
  }
  if (/speak/.test(n))
    return (
      <div className="model-paper">
        {v === "spell-out" ? "АТЛАС" : "204"}{" "}
        <b>
          {v === "digits"
            ? "Два · ноль · четыре"
            : v === "spell-out"
              ? "А · Т · Л · А · С"
              : "Двести четыре"}
        </b>
      </div>
    );
  if (
    /focus|input|user-|appearance|caret|ime-|accelerator|callout|binding|window|icon/.test(
      n,
    )
  )
    return (
      <div
        className="model-control"
        style={{
          opacity: off ? 0.65 : 1,
          outline: off ? "none" : "3px solid " + color,
        }}
      >
        {v === "checkbox" ? "☑ " : v === "radio" ? "◉ " : ""}
        <span
          style={{
            textDecoration:
              n.includes("accelerator") && !off ? "underline" : "",
          }}
        >
          Atlas
        </span>
        {!off && (
          <i style={{ background: color, width: v === "block" ? 10 : 2 }} />
        )}
      </div>
    );
  return (
    <div className="model-paper">
      <span
        style={{
          float: n.includes("wrap") ? "left" : "none",
          fontSize: n.includes("initial-letter") ? 38 : 19,
          color,
          lineHeight: 1.3,
          fontWeight: 700,
        }}
      >
        А
      </span>
      <span
        style={{
          letterSpacing: n.includes("autospace") && !off ? "0.1em" : "",
          fontStretch: n === "font-width" ? v : undefined,
          textDecoration: n.includes("decoration") ? "underline" : "none",
        }}
      >
        тлас · CSS 123
      </span>
      <br />
      {n.includes("ruby") ? (
        <ruby>
          東京<rt>とうきょう</rt>
        </ruby>
      ) : n.includes("hyphen") ? (
        "типо­графи­ка"
      ) : (
        "Текст и оформление"
      )}
    </div>
  );
}
export function ValueScene({ lesson, title = "Образец", hint = true }) {
  const [stat, set] = useState("");
  const { primary, supported } = lesson;
  function inspect(doc) {
    const [selector, pseudo] = primary.sel.split("::");
    const el = doc.querySelector(selector);
    if (!el) return;
    const read = () => {
      const style = doc.defaultView.getComputedStyle(
        el,
        pseudo ? "::" + pseudo : null,
      );
      const rect = el.getBoundingClientRect();
      const val = style.getPropertyValue(primary.key);
      set(
        val && val.length < 84
          ? val
          : Math.round(rect.width) + " × " + Math.round(rect.height) + " px",
      );
    };
    read();
    doc.defaultView.addEventListener("resize", read);
    return () => doc.defaultView?.removeEventListener("resize", read);
  }
  return (
    <div className="quest-figure">
      <div className="quest-label">
        <strong>{title}</strong>
        <small>{supported ? "CSS в браузере" : "Учебная схема"}</small>
      </div>
      {supported ? (
        <Preview
          title={title}
          baseStyle={lesson.base}
          html={lesson.html}
          style={codeFor(lesson, lesson.active)}
          inspectLesson={inspect}
        />
      ) : (
        <div className="quest-model">
          <Model lesson={lesson} />
        </div>
      )}
      {hint && supported && stat && (
        <small>
          Вычислено · <code>{stat}</code>
        </small>
      )}
      {hint && !supported && (
        <small>{lesson.a.desc}. Браузер пропускает эту запись.</small>
      )}
      {hint && isCascade(lesson.v) && supported && <Cascade lesson={lesson} />}
    </div>
  );
}
export function CompareValues({ lesson, other }) {
  const [active, switchTo] = useState(0);
  const values = [lesson.v, other];
  const current = active ? buildLesson(lesson.a, other) : lesson;
  return (
    <section className="quest-compare">
      <div className="quest-tabs">
        {values.map((v, i) => (
          <button
            key={v}
            aria-pressed={active === i}
            onClick={() => switchTo(i)}
          >
            {v}
          </button>
        ))}
      </div>
      <ValueScene
        key={current.v}
        lesson={current}
        title={current.primary.key}
      />
      <p>{current.primary.help}</p>
      {current.note && <small>{current.note}</small>}
    </section>
  );
}
