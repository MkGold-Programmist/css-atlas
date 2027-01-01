import { Related } from "../components/showcase/Related.jsx";
import { Art } from "../components/catalog/Art";
import { calm } from "../utils/motion";
import { groupedURL, contextFor } from "../utils/workshop";
import { parentLink, group } from "../data/browse";
import { ValueActions } from "../components/lessons/ValueActions";
import { UnsupportedExample } from "../components/lessons/UnsupportedExample";
import { Save, Badge } from "../components/common/Controls";
import {
  LayoutGrid,
  Play,
  BookOpen,
  ArrowLeftRight,
  Target,
  ExternalLink,
} from "lucide-react";
import { ValuePicker } from "../components/lessons/ValuePicker";
import { LessonView } from "../components/lessons/LessonView";
import { optionsFor } from "../utils/lessonOptions";
import { articleURL, taskURL } from "../utils/routes";
import { buildLesson, training } from "../utils/lesson";
import { TaskLine } from "../components/common/TaskLine";
import { statusName } from "../data/catalog";
import { explain } from "../data/explanations";
import { combinations } from "../data/combinations";
import { RecipeCard } from "../components/combinations/RecipeCard";
import { valueGroups } from "../utils/valueInfo";
import { db } from "../data/catalog";
import { related } from "../data/tasks";

function Facts({ a }) {
  const sizes = Object.fromEntries(
    valueGroups(a).map((g) => [g.id, g.values.length]),
  );
  const first = Array.isArray(a.i) ? a.i.join(", ") : a.i;
  const facts = [
    [
      "Передаётся потомкам",
      a.h === true
        ? "Да, наследуется"
        : a.h === false
          ? "Нет"
          : "Зависит от случая",
    ],
    [
      "Если не задано",
      first && first !== "seeProse" ? first : "см. спецификацию",
    ],
    [
      "Значения",
      (sizes.basic || 0) +
        " основных · " +
        (sizes.extra || 0) +
        " доп. · " +
        (sizes.global || 0) +
        " общих",
    ],
    [
      "Ваш браузер",
      CSS.supports(a.n === "--*" ? "--accent" : a.n, "initial")
        ? "Поддерживает"
        : "Не поддерживает",
    ],
  ];
  return (
    <dl className="facts">
      {facts.map(([name, text]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Siblings({ a }) {
  const list = db
    .filter((x) => x !== a && x.type === a.type && x.cat === a.cat)
    .slice(0, 18);
  if (!list.length) return null;
  return (
    <section className="siblings">
      <h2>Ещё из раздела «{group(a)}»</h2>
      <div className="row">
        {list.map((x) => (
          <a className="chip" key={x.id} href={articleURL(x)} title={x.desc}>
            {x.n}
          </a>
        ))}
        <a className="chip" href={parentLink(a)}>
          Весь раздел →
        </a>
      </div>
    </section>
  );
}

function Reference({ a }) {
  return (
    <details className="reference" id="reference">
      <summary>Синтаксис и справка</summary>
      <pre>{a.s}</pre>
      {explain[a.n] && <p>{explain[a.n]}</p>}
      <div className="meta">
        <p>
          Начальное значение{" "}
          <b>
            {Array.isArray(a.i)
              ? a.i.join(", ")
              : a.i && a.i !== "seeProse"
                ? a.i
                : "см. спецификацию"}
          </b>
        </p>
        <p>
          Наследование{" "}
          <b>
            {a.h === true
              ? "Да"
              : a.h === false
                ? "Нет"
                : "Зависит от свойства"}
          </b>
        </p>
        <p>
          Статус <b>{statusName[a.status] || a.status || "См. MDN"}</b>
        </p>
      </div>
      {a.url && (
        <a className="btn" href={a.url} target="_blank" rel="noreferrer">
          Документация MDN <ExternalLink />
        </a>
      )}
    </details>
  );
}
export function Property({ a, query }) {
  const params = new URLSearchParams(query),
    value = params.get("value"),
    bundle = contextFor(a);
  const raw = params.get("lab");
  const focus = params.get("focus");
  const selected = optionsFor(a).all.includes(value);
  const lesson = selected ? buildLesson(a, value) : null;
  const exercise = lesson && training(lesson);
  const recipes = selected
    ? combinations.filter(
        (r) =>
          r.topics.includes(a.n) &&
          (a.n !== "display" ||
            (value.includes("flex") && r.id === "tags") ||
            (value.includes("grid") && r.id === "grid")),
      )
    : [];
  const matches = lesson
    ? related(a).filter(
        (t) =>
          t.solution.includes(a.n + ": " + value + ";") ||
          t.solution.includes(a.n + ":" + value + ";"),
      )
    : [];
  return (
    <div className="page property-page">
      <div className="row">
        <a className="crumb" href="#/?type=properties">
          Свойства
        </a>
        <span className="dim">/</span>
        {selected ? (
          <a className="crumb" href={articleURL(a)}>
            {a.n}
          </a>
        ) : null}
        <a className="crumb" href={parentLink(a)}>
          {group(a)}
        </a>
        <a className="chip" href="#/?focus=1">
          Поиск
        </a>
        <Badge level={a.level} />
        <Save a={a} />
      </div>
      <div className="prop-stage">
        <div>
          <h1 className="mono">
            {a.n}
            {selected && (
              <>
                : <em>{value}</em>
              </>
            )}
          </h1>
          <p className="lead">{lesson ? lesson.primary.help : a.desc + "."}</p>
          {bundle && (
            <a className="chip bundle-jump" href={groupedURL(a, "", value)}>
              Настроить в {bundle.parent}
              {bundle.parent === "display" ? " · " + bundle.preview : ""} →
            </a>
          )}
          {!selected && (
            <div
              className="jump"
              role="navigation"
              aria-label="На этой странице"
            >
              {[
                ["try", "Попробовать", Play],
                ["value-book-title", "Все значения", LayoutGrid],
                ["reference", "Справка", BookOpen],
              ].map(([id, label, Icon]) => (
                <button
                  type="button"
                  className="chip"
                  key={id}
                  onClick={() =>
                    document.getElementById(id)?.scrollIntoView({
                      behavior: calm() ? "instant" : "smooth",
                    })
                  }
                >
                  <Icon />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        <article className="grid prop-art">
          <Art a={a} auto />
        </article>
      </div>
      {!selected ? (
        <>
          {value && (
            <p className="notice">
              Это значение недоступно в текущем браузере. Выберите вариант из
              списка.
            </p>
          )}
          <Facts a={a} />
          <div id="try" />
          <ValuePicker
            raw={raw}
            a={a}
            focus={focus}
            setting={params.get("setting")}
            initial={new URLSearchParams(query).get("preview")}
          />
        </>
      ) : (
        <>
          <div className="row">
            <a href={taskURL(exercise)} className="btn primary">
              <Target />
              {lesson.supported ? "Тренироваться" : "Пройти тест"}
            </a>
            <a
              className="btn"
              href={
                articleURL(a) +
                "?preview=" +
                encodeURIComponent(value) +
                (raw ? "&lab=" + encodeURIComponent(raw) : "")
              }
            >
              <ArrowLeftRight />
              Настройки и значения
            </a>
            <button
              className="chip"
              onClick={() =>
                document.getElementById("practice").scrollIntoView()
              }
            >
              <BookOpen />
              Все задания по значению
            </button>
          </div>
          <ValueActions key={value} lesson={lesson} play />
          {lesson.supported ? (
            <section id="example">
              <LessonView key={value} raw={raw} lesson={lesson} />
            </section>
          ) : (
            <UnsupportedExample lesson={lesson} />
          )}
          <section id="practice">
            <h2>Практика по значению</h2>
            <TaskLine t={exercise} />
            {exercise.continuation && <TaskLine t={exercise.continuation} />}
            {matches.map((t) => (
              <TaskLine t={t} key={t.id} />
            ))}
          </section>
          {recipes.length > 0 && (
            <>
              <h2>Готовые комбинации</h2>
              <div className="grid">
                {recipes.map((r) => (
                  <RecipeCard key={r.id} recipe={r} />
                ))}
              </div>
            </>
          )}
        </>
      )}
      <Related property={a.n} />
      <Reference a={a} />
      <Siblings a={a} />
    </div>
  );
}
