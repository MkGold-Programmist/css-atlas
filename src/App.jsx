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
import { Article } from "./pages/Article.jsx";
import { Learn } from "./pages/Learn.jsx";
import { Practice } from "./pages/Practice.jsx";
const Awards = lazy(() =>
  import("./pages/Awards.jsx").then(({ Awards }) => ({ default: Awards })),
);
import { Challenge } from "./pages/Challenge.jsx";
import { Quiz } from "./pages/Quiz.jsx";
import { Sandbox } from "./pages/Sandbox.jsx";
import { Combinations } from "./pages/Combinations.jsx";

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
  const journey = useJourney(done);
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
    task = page === "task" && findTask(id);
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
      if (e.target.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.code === "KeyK")) {
        e.preventDefault();
        location.hash = "#/?focus=1";
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [page]);
  const title =
    article?.n ||
    task?.title ||
    {
      combinations: "Примеры CSS",
      learn: "Обучение",
      play: "Песочница",
      practice: "Практика",
      saved: "Избранное",
      awards: "Достижения",
    }[page] ||
    "Справочник CSS";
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
  else if (task?.options) content = <Quiz key={id} task={boundTask} />;
  else if (task)
    content = (
      <Challenge
        key={id + query}
        task={boundTask}
        dailyMode={query === "daily=1"}
      />
    );
  else if (page === "practice") content = <Practice />;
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
      }}
    >
      <Header page={page} />
      <main className="wrap">
        <Suspense fallback={<p role="status">Открываем урок…</p>}>
          {content}
        </Suspense>
      </main>
      <Footer />
    </AppContext.Provider>
  );
}