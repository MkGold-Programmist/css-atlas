import { Download, FileCode, Hash, FileCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { fullPage, download, usesAssets } from "../../utils/page.js";
import { CopyText } from "./CopyText.jsx";

// Итог работы: весь код одним файлом или по частям.
export function AllCode({ css, html }) {
  const [part, choose] = useState("all");
  const all = useMemo(() => fullPage(css, html), [css, html]);
  const parts = {
    all: ["Всё в одном файле", all, FileCheck],
    html: ["Только HTML", html, FileCode],
    css: ["Только CSS", css, Hash],
  };
  const text = parts[part][1];
  return (
    <section className="panel all-code" id="all-code">
      <div className="all-code-head">
        <div>
          <h2>Весь код</h2>
          <p>
            Сохраните как <code>index.html</code> и откройте в браузере:
            страница будет такой же.
          </p>
        </div>
        <div className="row">
          <CopyText className="btn primary" text={text}>
            {part === "all" ? "Скопировать всё" : "Скопировать"}
          </CopyText>
          <button
            type="button"
            className="btn"
            onClick={() => download(css, html)}
          >
            <Download />
            Скачать файл
          </button>
        </div>
      </div>
      <div className="segment" role="group" aria-label="Что копировать">
        {Object.entries(parts).map(([k, [label, , Icon]]) => (
          <button
            type="button"
            key={k}
            aria-pressed={part === k}
            onClick={() => choose(k)}
          >
            <Icon />
            {label}
          </button>
        ))}
        <small>Строк: {text.split("\n").length}</small>
      </div>
      <pre tabIndex={0} aria-label="Готовый код">
        {text}
      </pre>
      {usesAssets(css, html) && (
        <p className="dim">
          Учебные картинки и звук (<code>cat.jpg</code> и другие) есть только
          внутри Атласа. В скачанный файл они уже вложены, а в скопированном
          коде замените их своими.
        </p>
      )}
    </section>
  );
}
