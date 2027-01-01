import { tr } from "../utils/lang.js";
import { bonus } from "../hooks/useJourney";
import { useEffect, useState } from "react";
import {
  Trophy,
  BookOpen,
  RotateCcw,
  CircleCheck,
  CircleX,
  Lightbulb,
  Play,
  Eye,
} from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { useLocal } from "../hooks/useLocal.js";
import { Badge } from "../components/common/Controls.jsx";
import { TaskLine } from "../components/common/TaskLine.jsx";
import { Preview } from "../components/editor/Preview.jsx";
import { Code } from "../components/editor/Editor.jsx";
import { Copy } from "../components/editor/Copy.jsx";
import { byName } from "../data/catalog.js";
import { foundation, scene, tasks, tracks } from "../data/tasks.js";
import { medals } from "../data/achievements.js";
import { articleURL } from "../utils/routes.js";
import { verify } from "../utils/check.js";
import confetti from "canvas-confetti";
export function Challenge({ task: t, dailyMode }) {
  const { done, setDone, journey } = useApp(),
    isDaily = journey.daily.id === t.id,
    [sessionDay] = useState(journey.today),
    [draft, setDraft] = useLocal(
      (dailyMode ? "atlas-daily-" + sessionDay + "-" : "atlas-draft-") + t.id,
      t.starter,
    ),
    [report, setReport] = useState(null),
    [showGoal, goal] = useState(false),
    [tab, pick] = useState(0),
    [award, notify] = useState(""),
    [hint, toggle] = useState(false);
  const passed = report?.every((r) => r.ok),
    finished = done.includes(t.id),
    baseCSS = (t.base || foundation) + "\n" + (t.extra || ""),
    html = t.html || scene;
  const next =
    t.track != null
      ? (tracks[t.track].units[t.step + 1] ?? tracks[t.track + 1]?.units[0])
      : t.lessonStep
        ? t.continuation
        : journey.route.includes(t)
          ? journey.route.find((v) => v !== t && !done.includes(v.id))
          : tasks.find(
              (v, i) => i > tasks.indexOf(t) && !done.includes(v.id),
            ) || tasks.find((v) => !done.includes(v.id) && v !== t);
  const articles = t.topics.map(byName).filter(Boolean);
  const update = (text) => {
    setDraft(text);
    setReport(null);
    notify("");
  };
  function check() {
    const result = verify(t, draft);
    setReport(result);
    if (result.every((r) => r.ok)) {
      const reward = journey.claim(t.id);
      if (finished) {
        notify(
          reward
            ? "+" + reward + " XP · Задание дня"
            : "Уже зачтено · XP не изменился",
        );
        return;
      }
      const complete = [...done, t.id];
      const unlocked = medals(complete).filter(
        (m) => !medals(done).includes(m),
      );
      setDone(complete);
      notify(
        "+" +
          (t.xp + reward) +
          " XP" +
          (reward ? " · Включая бонус дня +" + reward + " XP" : "") +
          (unlocked.length
            ? " · Достижения: " + unlocked.map((m) => m[0]).join(", ")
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
  }
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        check();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="page challenge">
      <div className="row">
        <a className="crumb" href={t.lessonLink || "#/practice"}>
          {t.lessonLink ? "К разбору значения" : tr("Практика")}
        </a>
        <Badge task level={t.tier} />
        <span className="points">{finished ? tr("Решено") : t.xp + " XP"}</span>
      </div>
      <h1>{t.title}</h1>
      {isDaily && (
        <div className="kicker">
          <Trophy />
          {journey.claimed
            ? "Задание дня выполнено"
            : "Задание дня · бонус +" + bonus + " XP до полуночи"}
        </div>
      )}
      <p className="lead">{t.brief}</p>
      <div className="row">
        <button onClick={() => toggle(!hint)} className="btn">
          <Lightbulb />
          {hint ? tr("Скрыть подсказку") : tr("Подсказка")}
        </button>
        {articles.map((a) => (
          <a
            key={a.id}
            className="chip"
            href={
              a === t.article && t.lessonLink ? t.lessonLink : articleURL(a)
            }
          >
            <BookOpen />
            {a.n}
          </a>
        ))}
      </div>
      {hint && <p className="notice">{t.hint}</p>}
      {t.step === 0 && (
        <details open>
          <summary>Повторите код в редакторе</summary>
          <pre>{t.solution}</pre>
        </details>
      )}
      <div className="lab">
        <section className="panel">
          <div className="paneltop">
            {["CSS", "HTML", "База"].map((x, i) => (
              <button
                className={i === tab ? "selected" : ""}
                key={i}
                onClick={() => pick(i)}
              >
                {x}
              </button>
            ))}
            <span className="grow" />
            <Copy text={[draft, html, baseCSS][tab]} />
            <button
              className="icon"
              title="Сбросить"
              aria-label="Сбросить"
              onClick={() => {
                pick(0);
                update(t.starter);
              }}
            >
              <RotateCcw />
            </button>
          </div>
          <Code
            key={tab}
            isHTML={tab === 1}
            readOnly={tab !== 0}
            text={[draft, html, baseCSS][tab]}
            change={tab ? undefined : update}
          />
        </section>
        <section className="panel">
          <div className="paneltop">
            <Eye />
            <button
              className={!showGoal ? "selected" : ""}
              onClick={() => goal(false)}
            >
              {tr("Мой результат")}
            </button>
            <button
              className={showGoal ? "selected" : ""}
              onClick={() => goal(true)}
            >
              {tr("Образец")}
            </button>
          </div>
          <Preview
            validate
            html={html}
            style={showGoal ? t.solution : draft}
            baseStyle={baseCSS}
          />
        </section>
      </div>
      <div className="row">
        <button className="btn primary" onClick={check}>
          <Play />
          Проверить код
        </button>
        <small>Ctrl + Enter</small>
        {t.widths && <small>Ширина проверки — {t.widths.join(", ")} px</small>}
      </div>
      <div aria-live="polite">
        {report && (
          <section className={"feedback " + (passed ? "success" : "")}>
            <h3>{passed ? "Задача решена!" : "Проверьте стили"}</h3>
            {award && (
              <a className="row" href="#/awards">
                <Trophy />
                {award}
              </a>
            )}
            {report.map((r, i) => (
              <div className="check" key={i}>
                {r.ok ? <CircleCheck /> : <CircleX />}
                <div>
                  <code>
                    {r.sel} · {r.key}
                  </code>
                  {!r.ok && (
                    <p>
                      {r.width ? "При ширине " + r.width + "px. " : ""}
                      {r.override ? "Проверьте связь с переменной --ink. " : ""}
                      {r.actual === r.expected
                        ? "Укажите нужное значение явно в правиле для " +
                          r.sel +
                          "."
                        : "Нужно " +
                          (r.expected || "значение из задания") +
                          ", получено " +
                          (r.actual || "пустое значение") +
                          "."}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {passed && t.lessonLink && (
              <a className="btn" href={t.lessonLink}>
                Вернуться к примеру
              </a>
            )}
            {passed && journey.route.includes(t) && (
              <a className="btn" href="#/learn">
                К моему маршруту
              </a>
            )}
            {passed && next && (
              <>
                <h3>Продолжить практику</h3>
                <TaskLine t={next} />
              </>
            )}
          </section>
        )}
      </div>
      <details>
        <summary>{tr("Посмотреть решение")}</summary>
        <pre>{t.solution}</pre>
      </details>
    </div>
  );
}
