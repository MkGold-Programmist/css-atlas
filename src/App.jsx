import { useJourney } from "./hooks/useJourney";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  lazy,
  Suspense,
} from "react";
import { AppContext } from "./context/AppContext.js";
import { useLocal } from "./hooks/useLocal.js";
import { Header } from "./components/layout/Header.jsx";
import { Footer } from "./components/layout/Footer.jsx";
import { db } from "./data/catalog.js";
import { route } from "./utils/routes.js";
import { mark, morph } from "./utils/motion.js";
import { language, setLanguage, tr } from "./utils/lang.js";
import { useWorks } from "./hooks/useWorks.js";
import { useSeason } from "./hooks/useSeason.js";
import { Weather } from "./components/season/Weather.jsx";
import { workXP } from "./hooks/useWorks.js";
import { Buddy } from "./components/buddy/Buddy.jsx";
import { Catalog } from "./pages/Catalog.jsx";
// Экран грузится отдельно. Уже загруженный открывается сразу, без «Открываем…».
function screen(load, name) {
  let ready;
  const get = () =>
    load().then((m) => {
      ready = m[name];
    });
  const Later = lazy(() => get().then(() => ({ default: ready })));
  function Screen(props) {
    const [Now] = useState(() => ready || Later);
    return <Now {...props} />;
  }
  Screen.load = get;
  return Screen;
}
const Property = screen(() => import("./pages/Property.jsx"), "Property");
const Article = screen(() => import("./pages/Article.jsx"), "Article");
import { tagByName } from "./data/htmlTags.js";
import { topics } from "./data/topics.js";
import { useWords, wordXP } from "./hooks/useWords.js";
const Palette = lazy(() =>
  import("./components/layout/Palette.jsx").then(({ Palette }) => ({
    default: Palette,
  })),
);
const Html = screen(() => import("./pages/Html.jsx"), "Html");
const Tag = screen(() => import("./pages/Tag.jsx"), "Tag");
const Trainer = screen(() => import("./pages/Trainer.jsx"), "Trainer");
const Birth = screen(() => import("./pages/Birth.jsx"), "Birth");
const Topics = screen(() => import("./pages/Topics.jsx"), "Topics");
const Topic = screen(() => import("./pages/Topics.jsx"), "Topic");
const Learn = screen(() => import("./pages/Learn.jsx"), "Learn");
const Practice = screen(() => import("./pages/Practice.jsx"), "Practice");
const Awards = screen(() => import("./pages/Awards.jsx"), "Awards");
const Sandbox = screen(() => import("./pages/Sandbox.jsx"), "Sandbox");
const Combinations = screen(
  () => import("./pages/Combinations.jsx"),
  "Combinations",
);

const Goals = screen(() => import("./pages/Goals.jsx"), "Goals");
const Attributes = screen(() => import("./pages/Attributes.jsx"), "Attributes");
const Project = screen(
  () => import("./pages/ProjectRoute.jsx"),
  "ProjectRoute",
);
const Works = screen(() => import("./pages/Works.jsx"), "Works");
const Games = screen(() => import("./pages/Games.jsx"), "Games");
const Showcase = screen(() => import("./pages/Showcase.jsx"), "Showcase");
const Teacher = screen(() => import("./pages/Teacher.jsx"), "Teacher");
const TaskSet = screen(() => import("./pages/Teacher.jsx"), "TaskSet");
const TaskRoute = screen(() => import("./pages/TaskRoute.jsx"), "default");

const screens = {
  html: Html,
  tag: Tag,
  trainer: Trainer,
  birth: Birth,
  topics: Topics,
  topic: Topic,
  learn: Learn,
  practice: Practice,
  task: TaskRoute,
  awards: Awards,
  play: Sandbox,
  combinations: Combinations,
  goals: Goals,
  attributes: Attributes,
  project: Project,
  works: Works,
  showcase: Showcase,
  games: Games,
  teacher: Teacher,
  set: TaskSet,
};
function loadFor(hash) {
  const [page, id = ""] = hash.replace(/^#?\/?/, "").split(/[/?]/);
  const target =
    page === "article"
      ? /^properties(~|%7E)/i.test(id)
        ? Property
        : Article
      : screens[page];
  return target ? target.load().catch(() => {}) : null;
}
const titleOf = (card) =>
  document
    .querySelector('[data-card="' + CSS.escape(card || "") + '"]')
    ?.querySelector("h3, b, code");
const heading = () => document.querySelector(".page h1.mono");

// Здесь снег и листья летят по всему экрану. На остальных страницах они обходят текст стороной.
const open = new Set([
  "",
  "saved",
  "html",
  "learn",
  "goals",
  "awards",
  "topics",
]);

export function App() {
  const pressed = useRef("");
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
  const calendar = useSeason();
  const [projector, setProjector] = useLocal("atlas-projector", false);
  // На проекторе ничего не падает и не отвлекает.
  const season = projector ? { ...calendar, on: false, holiday: "" } : calendar;
  const [lang, showLang] = useLocal("atlas-lang", language());
  const works = useWorks();
  const setLang = (next) =>
    setLanguage(next).then(
      () => showLang(next),
      () => {},
    );
  const [buddy, setBuddy] = useLocal("atlas-buddy", {});
  const words = useWords();
  const base = useJourney(done);
  const journey = {
    ...base,
    xp: base.xp + words.count * wordXP + works.made.length * workXP,
  };
  const [finder, openFinder] = useState(false);
  const [{ page, id, query, version = 0 }, setRoute] = useState(route);
  useEffect(() => {
    let turn = 0;
    async function navigate() {
      const mine = ++turn,
        from = pressed.current;
      pressed.current = "";
      // Ждём код экрана, но не дольше полсекунды: медленная сеть не должна держать старую страницу.
      const code = loadFor(location.hash);
      if (code)
        await Promise.race([code, new Promise((r) => setTimeout(r, 500))]);
      if (mine !== turn) return;
      const old = titleOf(from) || heading();
      mark(old);
      morph(
        "page",
        () =>
          setRoute((prev) => ({
            ...route(),
            version: (prev.version || 0) + 1,
          })),
        () => {
          mark(old, false);
          mark(heading() || titleOf(history.state?.focus));
        },
      );
    }
    // Код следующего экрана начинает грузиться, как только палец или мышь коснулись ссылки.
    const warm = (e) => {
      const link = e.target.closest?.('a[href^="#/"]');
      if (link) loadFor(link.getAttribute("href"));
    };
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("pointerdown", warm, { passive: true });
    window.addEventListener("hashchange", navigate);
    return () => {
      window.removeEventListener("hashchange", navigate);
      document.removeEventListener("pointerover", warm);
      document.removeEventListener("pointerdown", warm);
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("light", light);
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.documentElement).getPropertyValue("--bg");
  }, [light, theme]);
  useLayoutEffect(() => {
    document.documentElement.dataset.weather = season.on ? "on" : "off";
  }, [season.on]);
  useLayoutEffect(() => {
    document.documentElement.dataset.projector = projector ? "on" : "off";
  }, [projector]);
  const article = page === "article" && db.find((a) => a.id === id),
    tag = page === "tag" && tagByName(id),
    topic = page === "topic" && topics.find((t) => t.id === id);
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
      pressed.current = focus || "";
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
    (tag && "<" + tag.n + ">") ||
    topic?.title ||
    {
      combinations: "Примеры CSS",
      learn: "Обучение",
      goals: "Хочу сделать",
      attributes: "Атрибуты HTML",
      play: "Песочница",
      html: "Все теги HTML",
      trainer: "Тренажёр",
      topics: "Темы",
      birth: "Рождение страницы",
      practice: "Практика",
      saved: "Избранное",
      awards: "Достижения",
      project: "Проект",
      works: "Мои работы",
      showcase: "Витрина",
      games: "Игры",
      teacher: "Учителю",
      set: "Подборка заданий",
    }[page] ||
    "Справочник HTML и CSS";
  useEffect(() => {
    document.title = tr(title) + " · CSS Atlas";
  }, [title, lang]);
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
  else if (page === "task") content = <TaskRoute id={id} query={query} />;
  else if (page === "practice")
    content = <Practice key={query} query={query} />;
  else if (page === "learn") content = <Learn />;
  else if (page === "awards") content = <Awards />;
  else if (page === "play") content = <Sandbox key={query} query={query} />;
  else if (page === "project") content = <Project key={id} id={id} />;
  else if (page === "showcase")
    content = <Showcase key={id} id={id} query={query} />;
  else if (page === "works") content = <Works query={query} />;
  else if (page === "games") content = <Games key={query} query={query} />;
  else if (page === "teacher") content = <Teacher />;
  else if (page === "set") content = <TaskSet query={query} />;
  else if (page === "goals") content = <Goals key={query} query={query} />;
  else if (page === "attributes")
    content = <Attributes key={version} query={query} />;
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
        season,
        buddy,
        setBuddy,
        works,
        projector,
        setProjector,
        lang,
        setLang,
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
      {season.on && (
        <Weather season={season.season} light={light} quiet={!open.has(page)} />
      )}
      {!buddy.hidden && !projector && <Buddy page={page} />}
    </AppContext.Provider>
  );
}
