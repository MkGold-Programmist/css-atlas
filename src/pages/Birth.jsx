import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CodeXml, Pause, Play } from "lucide-react";
import { birth } from "../data/birth.js";
import { Preview } from "../components/editor/Preview.jsx";
export function Birth() {
  const [at, go] = useState(0),
    [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (at === birth.length - 1) return play(false);
    const timer = setTimeout(() => go(at + 1), 2600);
    return () => clearTimeout(timer);
  }, [playing, at]);
  const step = birth[at];
  const [html, css] = useMemo(() => {
    const past = birth.slice(0, at + 1);
    return [
      past.findLast((s) => s.html).html,
      past
        .map((s) => s.css)
        .filter(Boolean)
        .join("\n"),
    ];
  }, [at]);
  function sandbox() {
    try {
      localStorage.setItem(
        "atlas-file-birth",
        JSON.stringify([css, html, "* {\n  box-sizing: border-box;\n}"]),
      );
    } catch {}
    location.hash = "#/play?draft=birth";
  }
  return (
    <div className="page birth">
      <h1>
        Рождение <em>страницы</em>
      </h1>
      <p className="lead">
        Девять шагов от голого текста до сайта чайханы. Двигайте ползунок и
        смотрите, что добавляет каждый кусочек кода.
      </p>
      <div className="birth-bar">
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (at === birth.length - 1) go(0);
            play(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
          {playing ? "Пауза" : "Показать всё"}
        </button>
        <input
          type="range"
          min={0}
          max={birth.length - 1}
          value={at}
          aria-label="Шаг"
          aria-valuetext={at + 1 + ". " + step.name}
          onChange={(e) => {
            play(false);
            go(+e.target.value);
          }}
        />
      </div>
      <div className="birth-stage">
        <section className="panel birth-text">
          <small>
            Шаг {at + 1} из {birth.length}
          </small>
          <h2>{step.name}</h2>
          <p>{step.note}</p>
          <pre key={at}>{step.css || step.code}</pre>
          <div className="row">
            <button
              type="button"
              className="btn"
              disabled={!at}
              onClick={() => go(at - 1)}
              aria-label="Предыдущий шаг"
            >
              <ArrowLeft />
            </button>
            {at < birth.length - 1 ? (
              <button
                type="button"
                className="btn primary"
                onClick={() => go(at + 1)}
              >
                {birth[at + 1].name}
                <ArrowRight />
              </button>
            ) : (
              <button type="button" className="btn primary" onClick={sandbox}>
                <CodeXml />
                Доработать самому
              </button>
            )}
          </div>
        </section>
        <section className="panel birth-view">
          <Preview html={html} style={css} title="Страница на этом шаге" />
        </section>
      </div>
    </div>
  );
}
