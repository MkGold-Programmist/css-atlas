const interaction = {
  ":hover": "Наведите указатель на буквы.",
  ":active": "Удерживайте кнопку мыши на букве.",
  ":focus-within": "Перейдите к полю клавишей Tab.",
  "::selection": "Выделите текст в примере.",
  ":visited":
    "Цвет посещённой ссылки зависит от истории. Браузер ограничивает доступ к этим данным.",
  ":autofill":
    "Эффект зависит от доступности автозаполнения. В изолированном примере оно может быть отключено.",
  "@starting-style": "Перезагрузите пример, чтобы увидеть начальное состояние.",
};
import { lazy, Suspense } from "react";
const SpecialLesson = lazy(() =>
  import("../components/lessons/SpecialLesson").then(({ SpecialLesson }) => ({
    default: SpecialLesson,
  })),
);
import { specialLessons } from "../data/specialLessons";
import { specialNote } from "../utils/moreSamples";
import { parentLink, group } from "../data/browse";
import { combinations } from "../data/combinations.js";
import { RecipeCard } from "../components/combinations/RecipeCard.jsx";

import { Target, ExternalLink } from "lucide-react";
import { Badge, Save } from "../components/common/Controls.jsx";
import { TaskLine } from "../components/common/TaskLine.jsx";
import { Playground } from "../components/editor/Playground.jsx";
import { byName, types, db } from "../data/catalog.js";
import { tasks, related } from "../data/tasks.js";
import { explain } from "../data/explanations.js";
import { articleURL } from "../utils/routes.js";
import { sample } from "../utils/samples.js";
import { quiz } from "../utils/exercises.js";

export function Article({ a }) {
  const lesson = specialLessons[a.n];
  const [html, code] = sample(a);
  const recipes = combinations.filter((r) => r.topics.includes(a.n));
  const practice = [...related(a), quiz(a)].filter(Boolean);
  const theme = tasks.filter((t) =>
    t.topics.some((n) => byName(n)?.cat === a.cat),
  );
  return (
    <div className="page">
      <div className="row">
        <a className="crumb" href={"#/?type=" + a.type}>
          {types[a.type]}
        </a>
        <span className="dim">/ {a.n}</span>
        <a className="crumb" href={parentLink(a)}>
          {group(a)}
        </a>
        <a className="chip" href="#/?focus=1">
          Поиск
        </a>
        <Badge level={a.level} />
        <Save a={a} />
      </div>
      <h1 className="mono">{a.n}</h1>
      <p className="lead">{lesson?.help || a.desc + "."}</p>
      <div className="row">
        <a
          className="btn primary"
          href="#practice"
          onClick={(e) => {
            e.preventDefault();
            document
              .getElementById("practice")
              .scrollIntoView({ behavior: "smooth" });
          }}
        >
          <Target />К задачам {practice.length || ""}
        </a>
        {a.url && (
          <a className="btn" target="_blank" rel="noreferrer" href={a.url}>
            MDN <ExternalLink />
          </a>
        )}
      </div>
      {lesson && (
        <Suspense
          fallback={
            <div className="panel special-loading" role="status">
              Открываем пример…
            </div>
          }
        >
          <SpecialLesson lesson={lesson} key={a.id} />
        </Suspense>
      )}
      {lesson && a.s && a.s !== a.n && (
        <details className="reference">
          <summary>Синтаксис</summary>
          <pre>{a.s}</pre>
        </details>
      )}
      {a.s && !lesson && (
        <>
          <h2>Синтаксис и значения</h2>
          <pre>{a.s}</pre>
        </>
      )}
      {explain[a.n] && <p>{explain[a.n]}</p>}
      {!code && !lesson && (
        <div className="notice">
          <h3>Где увидеть результат</h3>
          <p>{specialNote(a)}</p>
        </div>
      )}
      {code && (
        <>
          <h2>Живой пример</h2>
          {interaction[a.n] && <p>{interaction[a.n]}</p>}
          <Playground storageKey={a.id} initialHTML={html} initialCSS={code} />
        </>
      )}
      <section id="practice">
        <h2>{practice.length ? "Практика по теме" : "Практика раздела"}</h2>
        {practice.length ? (
          practice.map((t) => <TaskLine key={t.id} t={t} />)
        ) : (
          <>
            <p>
              Для этой записи пока нет отдельной проверки. Попробуйте близкие
              темы.
            </p>
            {theme.slice(0, 3).map((t) => (
              <TaskLine key={t.id} t={t} />
            ))}
            <a className="btn" href="#/practice">
              Все задачи
            </a>
          </>
        )}
      </section>
      {recipes.length > 0 && (
        <section className="related-recipes">
          <h2>Комбинации с {a.n}</h2>
          <div className="grid">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </section>
      )}
      <h2>Читайте также</h2>
      <div className="row">
        {db
          .filter((x) => x !== a && x.cat === a.cat)
          .slice(0, 6)
          .map((x) => (
            <a className="chip" key={x.id} href={articleURL(x)}>
              {x.n}
            </a>
          ))}
      </div>
    </div>
  );
}
