import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CircleDashed,
  CodeXml,
  Eye,
  Images,
  RotateCcw,
} from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { useLocal } from "../hooks/useLocal.js";
import { Code } from "../components/editor/Editor.jsx";
import { Copy } from "../components/editor/Copy.jsx";
import { Preview } from "../components/editor/Preview.jsx";
import { workXP } from "../hooks/useWorks.js";
import { fileKey, startFiles } from "../data/projects.js";
import { checkProject } from "../utils/project.js";
import { calm } from "../utils/motion.js";
import { say } from "../utils/buddy.js";
import { tr } from "../utils/lang.js";

export function Project({ p }) {
  const { works } = useApp();
  const [files, write] = useLocal(fileKey(p.id), startFiles(p));
  const [tab, pick] = useState(p.first),
    [sample, show] = useState(false),
    [tip, open] = useState(-1),
    [fresh, cheer] = useState(false);
  const late = useDeferredValue(files);
  const report = useMemo(() => checkProject(p, late), [p, late]);
  const ready = report.filter((r) => r.ok).length,
    done = ready === report.length,
    now = report.findIndex((r) => !r.ok);
  useEffect(() => {
    if (!done || works.made.includes(p.id)) return;
    works.add(p.id);
    cheer(true);
    say({
      mood: "joy",
      text: "Проект готов! Теперь он на странице ваших работ.",
      actions: [["Мои работы", "#/works"]],
    });
    if (!calm())
      import("canvas-confetti").then(({ default: fire }) =>
        fire({ particleCount: 110, spread: 80, origin: { y: 0.7 } }),
      );
  }, [done]);
  const edit = (text) =>
    write((old) => old.map((x, i) => (i === tab ? text : x)));
  const seen = sample
    ? [p.answer.css || p.css, p.answer.html || p.html, files[2]]
    : files;
  return (
    <div className="page project">
      <a className="crumb" href="#/learn">
        {tr("Карта пути")}
      </a>
      <h1>{p.title}</h1>
      <p className="lead">{p.lead}</p>
      <div className="project-body">
        <section className="panel project-list">
          <h2>
            {ready} / {report.length}
          </h2>
          <progress
            max={report.length}
            value={ready}
            aria-label={tr("Пройдено")}
          />
          <ol>
            {report.map((r, i) => (
              <li
                key={r.label}
                className={r.ok ? "done" : i === now ? "now" : ""}
              >
                <button
                  type="button"
                  aria-expanded={tip === i}
                  onClick={() => open(tip === i ? -1 : i)}
                >
                  {r.ok ? (
                    <Check aria-label={tr("Готово")} />
                  ) : (
                    <CircleDashed />
                  )}
                  {r.label}
                </button>
                {tip === i && <code>{r.hint}</code>}
              </li>
            ))}
          </ol>
          <p role="status">
            {done
              ? tr("Готово") + "! " + (fresh ? "+" + workXP + " XP" : "")
              : "Нажмите на пункт, чтобы увидеть подсказку."}
          </p>
          {done && (
            <a className="btn primary" href="#/works">
              <Images />
              {tr("Мои работы")}
              <ArrowRight />
            </a>
          )}
        </section>
        <div className="lab">
          <section className="panel">
            <div className="paneltop">
              {[
                [1, "index.html"],
                [0, "style.css"],
              ].map(([i, name]) => (
                <button
                  type="button"
                  key={i}
                  className={tab === i ? "selected" : ""}
                  aria-pressed={tab === i}
                  onClick={() => pick(i)}
                >
                  {name}
                </button>
              ))}
              <span className="grow" />
              <Copy text={files[tab]} />
              <button
                type="button"
                className="icon"
                title={tr("Начать заново")}
                aria-label={tr("Начать заново")}
                onClick={() =>
                  confirm("Вернуть проект к началу? Ваш код сотрётся.") &&
                  write(startFiles(p))
                }
              >
                <RotateCcw />
              </button>
            </div>
            <Code
              key={tab}
              isHTML={tab === 1}
              text={files[tab]}
              other={files[tab ? 0 : 1]}
              change={edit}
              height="430px"
            />
          </section>
          <section className="panel">
            <div className="paneltop">
              <Eye />
              {[tr("Мой результат"), tr("Образец")].map((x, i) => (
                <button
                  type="button"
                  key={x}
                  className={sample === !!i ? "selected" : ""}
                  aria-pressed={sample === !!i}
                  onClick={() => show(!!i)}
                >
                  {x}
                </button>
              ))}
            </div>
            <Preview html={seen[1]} style={seen[0]} baseStyle={seen[2]} />
          </section>
        </div>
      </div>
      <a className="chip" href={"#/play?draft=path-" + p.id}>
        <CodeXml />
        {tr("Продолжить в песочнице")}
      </a>
    </div>
  );
}
