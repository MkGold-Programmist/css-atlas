import { tr } from "../utils/lang.js";
import { useMemo, useState } from "react";
import confetti from "canvas-confetti";
import {
  BookOpen,
  CircleCheck,
  CircleDashed,
  Eye,
  Lightbulb,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { useLocal } from "../hooks/useLocal.js";
import { Badge } from "../components/common/Controls.jsx";
import { TaskLine } from "../components/common/TaskLine.jsx";
import { Code } from "../components/editor/Editor.jsx";
import { Copy } from "../components/editor/Copy.jsx";
import { Preview } from "../components/editor/Preview.jsx";
import { tagBase } from "../components/editor/Mini.jsx";
import { medals } from "../data/achievements.js";
import { checkHTML, htmlTasks } from "../data/htmlTasks.js";
import { tagURL } from "../data/htmlTags.js";

export function HtmlTask({ task: t }) {
  const { done, setDone } = useApp();
  const [code, write] = useLocal("atlas-draft-" + t.id, t.starter);
  const [sample, show] = useState(false),
    [hint, tip] = useState(false),
    [award, notify] = useState("");
  const report = useMemo(() => checkHTML(t, code), [t, code]);
  const count = report.filter((r) => r.ok).length,
    passed = count === report.length,
    finished = done.includes(t.id);
  const next =
    htmlTasks.find(
      (x) => x !== t && !done.includes(x.id) && x.tier >= t.tier,
    ) || htmlTasks.find((x) => x !== t && !done.includes(x.id));
  function edit(value) {
    write(value);
    if (finished || !checkHTML(t, value).every((r) => r.ok)) return;
    const complete = [...done, t.id],
      fresh = medals(complete).filter((m) => !medals(done).includes(m));
    setDone(complete);
    notify(
      "+" +
        t.xp +
        " XP" +
        (fresh.length
          ? " · Достижения: " + fresh.map((m) => m[0]).join(", ")
          : ""),
    );
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      confetti({
        particleCount: 75,
        spread: 75,
        origin: { y: 0.72 },
        colors: ["#a978ff", "#62e4ce", "#ffcd68"],
      });
  }
  return (
    <div className="page challenge">
      <div className="row">
        <a className="crumb" href="#/practice?subject=html">
          Практика HTML
        </a>
        <Badge task level={t.tier} />
        <span className="points">{finished ? tr("Решено") : t.xp + " XP"}</span>
      </div>
      <h1>{t.title}</h1>
      <p className="lead">{t.brief}</p>
      <div className="row">
        <button type="button" className="btn" onClick={() => tip(!hint)}>
          <Lightbulb />
          {hint ? tr("Скрыть подсказку") : tr("Подсказка")}
        </button>
        {t.topics.map((n) => (
          <a className="chip" key={n} href={tagURL(n)}>
            <BookOpen />
            &lt;{n}&gt;
          </a>
        ))}
      </div>
      {hint && <p className="notice">{t.hint}</p>}
      <div className="lab">
        <section className="panel">
          <div className="paneltop">
            index.html
            <span className="grow" />
            <Copy text={code} />
            <button
              type="button"
              className="icon"
              title={tr("Начать заново")}
              aria-label={tr("Начать заново")}
              onClick={() => write(t.starter)}
            >
              <RotateCcw />
            </button>
          </div>
          <Code isHTML text={code} change={edit} other={t.css} height="320px" />
        </section>
        <section className="panel">
          <div className="paneltop">
            <Eye />
            {["Мой результат", "Образец"].map((x, i) => (
              <button
                type="button"
                key={x}
                className={sample === !!i ? "selected" : ""}
                aria-pressed={sample === !!i}
                onClick={() => show(!!i)}
              >
                {tr(x)}
              </button>
            ))}
          </div>
          <Preview
            html={sample ? t.solution : code}
            baseStyle={tagBase}
            style={t.css}
          />
        </section>
      </div>
      <section className={"feedback " + (passed ? "success" : "")}>
        <h3>
          {passed ? "Всё сошлось!" : "Готово " + count + " из " + report.length}
        </h3>
        <span className="sr" role="status">
          {passed
            ? "Задание решено"
            : "Готово " + count + " из " + report.length}
        </span>
        {award && (
          <a className="row" href="#/awards">
            <Trophy />
            {award}
          </a>
        )}
        {report.map((r) => (
          <div className="check" key={r.label}>
            {r.ok ? <CircleCheck /> : <CircleDashed />}
            <span>{r.label}</span>
          </div>
        ))}
        {passed && next && (
          <>
            <h3>{tr("Следующее задание")}</h3>
            <TaskLine t={next} />
          </>
        )}
      </section>
      <details>
        <summary>{tr("Посмотреть решение")}</summary>
        <pre>{t.solution}</pre>
      </details>
    </div>
  );
}
