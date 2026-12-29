import { useJourney } from "./hooks/useJourney";
import { useEffect, useLayoutEffect, useState, lazy, Suspense } from "react";
import { AppContext } from "./context/AppContext.js";
import { useLocal } from "./hooks/useLocal.js";
import { Header } from "./components/layout/Header.jsx";
import { Footer } from "./components/layout/Footer.jsx";
import { db } from "./data/catalog.js";
import { route } from "./utils/routes.js";
import { findTask } from "./utils/exercises.js";
import { Catalog } from "./pages/Catalog.jsx";
const Property = lazy(() =>
  import("./pages/Property.jsx").then(({ Property }) => ({
    default: Property,
  })),
);
const Article = lazy(() =>
  import("./pages/Article.jsx").then(({ Article }) => ({ default: Article })),
);
import { tagByName } from "./data/htmlTags.js";
import { topics } from "./data/topics.js";
import { useWords, wordXP } from "./hooks/useWords.js";
const Palette = lazy(() =>
  import("./components/layout/Palette.jsx").then(({ Palette }) => ({
    default: Palette,
  })),
);
const Html = lazy(() =>
  import("./pages/Html.jsx").then(({ Html }) => ({ default: Html })),
);
const Tag = lazy(() =>
  import("./pages/Tag.jsx").then(({ Tag }) => ({ default: Tag })),
);
const HtmlTask = lazy(() =>
  import("./pages/HtmlTask.jsx").then(({ HtmlTask }) => ({
    default: HtmlTask,
  })),
);
const Trainer = lazy(() =>
  import("./pages/Trainer.jsx").then(({ Trainer }) => ({ default: Trainer })),
);
const Birth = lazy(() =>
  import("./pages/Birth.jsx").then(({ Birth }) => ({ default: Birth })),
);
const Topics = lazy(() =>
  import("./pages/Topics.jsx").then(({ Topics }) => ({ default: Topics })),
);
const Topic = lazy(() =>
  import("./pages/Topics.jsx").then(({ Topic }) => ({ default: Topic })),
);
const Learn = lazy(() =>
  import("./pages/Learn.jsx").then(({ Learn }) => ({ default: Learn })),
);
const Practice = lazy(() =>
  import("./pages/Practice.jsx").then(({ Practice }) => ({
    default: Practice,
  })),
);
const Awards = lazy(() =>
  import("./pages/Awards.jsx").then(({ Awards }) => ({ default: Awards })),
);
const Challenge = lazy(() =>
  import("./pages/Challenge.jsx").then(({ Challenge }) => ({
    default: Challenge,
  })),
);
import { Quiz } from "./pages/Quiz.jsx";
const Sandbox = lazy(() =>
  import("./pages/Sandbox.jsx").then(({ Sandbox }) => ({ default: Sandbox })),
);
const Combinations = lazy(() =>
  import("./pages/Combinations.jsx").then(({ Combinations }) => ({
    default: Combinations,
  })),
);

export function App() {
  const [theme, setTheme] = useLocal(
      "atlas-theme",
      (() => {
        try {
          return Number(localStorage.getItem("atlasLight")) ? "dawn" : "dusk";
        } catch {
          return "dusk";
        }
      })(),
    ),
    light = theme === "dawn" || theme === "strict",
    [saved, setSaved] = useLocal("atlasSaved", []),
    [done, setDone] = useLocal("atlas-complete", []);
  const [recent, setRecent] = useLocal("atlas-history", []);
  const words = useWords();
  const base = useJourney(done);
  const journey = { ...base, xp: base.xp + words.count * wordXP };
  const [finder, openFinder] = useState(false);
  const [{ page, id, query, version = 0 }, setRoute] = useState(route);
  useEffect(() => {
    function navigate() {
      const nextRoute = route();
      setRoute((prev) => ({ ...nextRoute, version: (prev.version || 0) + 1 }));
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("light", light);
    document.documentElement.dataset.theme = theme;
  }, [light, theme]);
  const article = page === "article" && db.find((a) => a.id === id),
    task = page === "task" && findTask(id),
    tag = page === "tag" && tagByName(id),
    topic = page === "topic" && topics.find((t) => t.id === id);
  const lab = new URLSearchParams(query).get("lab");
  const boundTask =
    task?.lessonLink && lab
      ? {
          ...task,
          lessonLink: task.lessonLink + "&lab=" + encodeURIComponent(lab),
        }
      : task;
  useLayoutEffect(() => {
    history.scrollRestoration = "manual";
    const state = history.state;
    window.scrollTo({ top: state?.y || 0, behavior: "instant" });
    if (state?.focus)
      document
        .querySelector('[data-card="' + CSS.escape(state.focus) + '"]')
        ?.focus({ preventScroll: true });
    function save(e) {
      const focus = e.target.closest?.("[data-card]")?.dataset.card;
      if (!e.target.closest?.("a[href]")) return;
      const rails = Object.fromEntries(
        [...document.querySelectorAll(".rail")].map((el) => [
          el.getAttribute("aria-label"),
          el.querySelector(".strip").scrollLeft,
        ]),
      );
      history.replaceState({ ...history.state, y: scrollY, focus, rails }, "");
    }
    document.addEventListener("click", save, true);
    return () => document.removeEventListener("click", save, true);
  }, [page, id, query, version]);
  useEffect(() => {
    if (article)
      setRecent((prev) =>
        [article.id, ...prev.filter((k) => k !== article.id)].slice(0, 24),
      );
  }, [article]);
  useEffect(() => {
    if (!page || page === "saved") return;
    function shortcut(e) {
      const typing = e.target.closest(
        "input,textarea,select,[contenteditable]",
      );
      if (
        (e.key === "/" && !typing) ||
        ((e.ctrlKey || e.metaKey) && e.code === "KeyK")
      ) {
        e.preventDefault();
        openFinder(true);
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [page]);
  const title =
    article?.n ||
    task?.title ||
    (tag && "<" + tag.n + ">") ||
    topic?.title ||
    {
      combinations: "Примеры CSS",
      learn: "Обучение",
      play: "Песочница",
      html: "Все теги HTML",
      trainer: "Тренажёр",
      topics: "Темы",
      birth: "Рождение страницы",
      practice: "Практика",
      saved: "Избранное",
      awards: "Достижения",
    }[page] ||
    "Справочник HTML и CSS";
  useEffect(() => {
    document.title = title + " · CSS Atlas";
  }, [title]);
  let content;
  if (page === "" || page === "saved")
    content = (
      <Catalog key={version} query={query} favorites={page === "saved"} />
    );
  else if (article?.type === "properties")
    content = <Property a={article} query={query} key={version} />;
  else if (article) content = <Article key={id} a={article} />;
  else if (tag) content = <Tag key={id} t={tag} />;
  else if (topic) content = <Topic key={id} t={topic} />;
  else if (page === "html") content = <Html key={version} query={query} />;
  else if (page === "topics") content = <Topics />;
  else if (page === "birth") content = <Birth />;
  else if (page === "trainer")
    content = <Trainer key={version} query={query} />;
  else if (task?.kind === "html") content = <HtmlTask key={id} task={task} />;
  else if (task?.options) content = <Quiz key={id} task={boundTask} />;
  else if (task)
    content = (
      <Challenge
        key={id + query}
        task={boundTask}
        dailyMode={query === "daily=1"}
      />
    );
  else if (page === "practice")
    content = <Practice key={query} query={query} />;
  else if (page === "learn") content = <Learn />;
  else if (page === "awards") content = <Awards />;
  else if (page === "play") content = <Sandbox key={query} query={query} />;
  else if (page === "combinations") content = <Combinations key={id} id={id} />;
  else
    content = (
      <div className="page">
        <h1>Страница не найдена</h1>
        <a className="btn" href="#/">
          Каталог
        </a>
      </div>
    );
  return (
    <AppContext.Provider
      value={{
        recent,
        setRecent,
        light,
        theme,
        setTheme,
        saved,
        setSaved,
        done,
        setDone,
        journey,
        words,
      }}
    >
      <Header page={page} onSearch={() => openFinder(true)} />
      {finder && (
        <Suspense fallback={null}>
          <Palette close={() => openFinder(false)} />
        </Suspense>
      )}
      <main className="wrap">
        <Suspense fallback={<p role="status">Открываем…</p>}>
          {content}
        </Suspense>
      </main>
      <Footer />
    </AppContext.Provider>
  );
}
