import { useState } from "react";
import { RotateCcw, Eye } from "lucide-react";
import { useLocal } from "../../hooks/useLocal.js";
import { Preview } from "./Preview.jsx";
import { Code } from "./Editor.jsx";
import { Copy } from "./Copy.jsx";
import { base } from "../../utils/samples.js";

export function Playground({
  initialHTML = '<div class="box">CSS Atlas</div>',
  initialCSS = ".box {\n  padding: 28px 42px;\n  background: #c1adff;\n  border-radius: 22px;\n  box-shadow: 8px 8px #8250ec;\n  transition: transform .3s;\n}\n.box:hover {\n  transform: rotate(-6deg);\n}",
  storageKey = "sandbox",
  baseStyle,
}) {
  const initial = [
    initialCSS,
    initialHTML,
    baseStyle ??
      base
        .replace("background:#202127;", "")
        .replace("color:white", "color:#8569cf"),
  ];
  const [files, set] = useLocal("atlas-file-" + storageKey, initial),
    [tab, pick] = useState(0);
  const [full, expand] = useState(false),
    [mobile, resize] = useState(false),
    [paused, pause] = useState(false),
    [restart, replay] = useState(0),
    [before, compare] = useState(false);
  return (
    <div
      className={"lab immersive" + (full ? " expanded" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") expand(false);
      }}
    >
      <section className="panel">
        <div className="paneltop">
          {["CSS", "HTML", "База"].map((name, i) => (
            <button
              key={i}
              className={i === tab ? "selected" : ""}
              onClick={() => pick(i)}
            >
              {name}
            </button>
          ))}
          <span className="grow" />
          <Copy text={files[tab]} />
          <button
            className="icon"
            title="Сбросить"
            aria-label="Сбросить"
            onClick={() => set(initial)}
          >
            <RotateCcw />
          </button>
        </div>
        <Code
          key={tab}
          isHTML={tab === 1}
          text={files[tab]}
          change={(v) => set((f) => f.map((x, i) => (i === tab ? v : x)))}
        />
      </section>
      <section className="panel">
        <div className="paneltop">
          <Eye />
          Результат
          <span className="grow" />
          <button onClick={() => expand(!full)}>
            {full ? "Свернуть" : "На весь экран"}
          </button>
        </div>
        <div style={{ maxWidth: mobile ? 360 : "100%", margin: "auto" }}>
          <Preview
            validate
            paused={paused}
            restart={restart}
            html={files[1]}
            baseStyle={files[2]}
            style={before ? "" : files[0]}
          />
        </div>
        <div className="paneltop">
          <button aria-pressed={before} onClick={() => compare(!before)}>
            {before ? "После" : "До"}
          </button>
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
  );
}
