import { useJourney } from "./hooks/useJourney";
import { useEffect, useState } from "react";
import { AppContext } from "./context/AppContext.js";
import { useLocal } from "./hooks/useLocal.js";
import { Header } from "./components/layout/Header.jsx";
import { Footer } from "./components/layout/Footer.jsx";
import { db } from "./data/catalog.js";
import { route } from "./utils/routes.js";
import { findTask } from "./utils/exercises.js";
import { Catalog } from "./pages/Catalog.jsx";
import { Property } from "./pages/Property.jsx";
import { Article } from "./pages/Article.jsx";
import { Learn } from "./pages/Learn.jsx";
import { Practice } from "./pages/Practice.jsx";
import { Awards } from "./pages/Awards.jsx";
import { Challenge } from "./pages/Challenge.jsx";
import { Quiz } from "./pages/Quiz.jsx";
import { Sandbox } from "./pages/Sandbox.jsx";
import { Combinations } from "./pages/Combinations.jsx";

export function App() {
  const [light, setLight] = useLocal("atlasLight", 0),
    [saved, setSaved] = useLocal("atlasSaved", []),
    [done, setDone] = useLocal("atlas-complete", []);
  const journey = useJourney(done);
  const [{ page, id, query }, setRoute] = useState(route);
  useEffect(() => {
    function navigate() {
      setRoute(route());
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", !!Number(light));
  }, [light]);
  const article = page === "article" && db.find((a) => a.id === id),
    task = page === "task" && findTask(id);
  const title =
    article?.n ||
    task?.title ||
    {
      combinations: "Комбинации CSS",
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
      <Catalog key={page + query} query={query} favorites={page === "saved"} />
    );
  else if (article?.type === "properties")
    content = <Property a={article} query={query} key={id + query} />;
  else if (article) content = <Article key={id} a={article} />;
  else if (task?.options) content = <Quiz key={id} task={task} />;
  else if (task)
    content = (
      <Challenge key={id + query} task={task} dailyMode={query === "daily=1"} />
    );
  else if (page === "practice") content = <Practice />;
  else if (page === "learn") content = <Learn />;
  else if (page === "awards") content = <Awards />;
  else if (page === "play") content = <Sandbox query={query} />;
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
      value={{ light, setLight, saved, setSaved, done, setDone, journey }}
    >
      <Header page={page} />
      <main className="wrap">{content}</main>
      <Footer />
    </AppContext.Provider>
  );
}
