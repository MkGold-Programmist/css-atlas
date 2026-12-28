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
  return (
    <div className="lab">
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
        </div>
        <Preview html={files[1]} baseStyle={files[2]} style={files[0]} />
      </section>
    </div>
  );
}
