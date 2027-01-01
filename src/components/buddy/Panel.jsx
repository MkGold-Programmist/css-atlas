import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  EyeOff,
  Footprints,
  Lightbulb,
  Map,
  ScanLine,
  Sparkles,
  Search,
} from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { search } from "../../utils/find.js";
import { goalById, goalURL } from "../../data/goals.js";
import { currentTags, tagURL } from "../../data/htmlTags.js";
import { db } from "../../data/catalog.js";
import { articleURL, taskURL } from "../../utils/routes.js";
import { facts } from "../../data/tours.js";

// Первые теги даём в том порядке, в котором из них складывается страница.
const first = "h1 p a img ul li div button input form".split(" ");
const often = ["center", "avatar", "row", "button"].map(goalById);
// Совет, чем заняться: сначала повторение, потом незаконченное, потом новое.
function nextStep({ words, recent, journey }) {
  if (words.due) return ["Повторить карточки: " + words.due, "#/trainer"];
  const last = db.find((a) => a.id === recent[0]);
  const tag = first
    .map((n) => currentTags.find((t) => t.n === n))
    .find((t) => !words.learned(t.id));
  if (tag) return ["Выучить тег <" + tag.n + ">", tagURL(tag)];
  if (!journey.claimed)
    return [
      "Задание дня: " + journey.daily.title,
      taskURL(journey.daily) + "?daily=1",
    ];
  if (journey.next)
    return ["Решить: " + journey.next.title, taskURL(journey.next)];
  return last
    ? ["Вернуться к " + last.n, articleURL(last)]
    : ["Открыть все теги", "#/html"];
}
export default function Panel({ start, xray, close, speak }) {
  const app = useApp(),
    { setBuddy } = app;
  const [q, ask] = useState("");
  const input = useRef();
  useEffect(() => input.current.focus({ preventScroll: true }), []);
  const found = q.trim() ? search(q).slice(0, 6) : [];
  const [step, link] = nextStep(app);
  const open = (url) => {
    close();
    location.hash = url;
  };
  return (
    <section className="buddy-panel panel" aria-label="Чем помочь">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (found[0]) open(found[0].url);
        }}
      >
        <label className="search">
          <Search />
          <input
            ref={input}
            aria-label="Что вы хотите сделать?"
            placeholder="Что вы хотите сделать?"
            value={q}
            onChange={(e) => ask(e.target.value)}
          />
        </label>
      </form>
      {q.trim() ? (
        <div className="buddy-found">
          {found.map((x) => (
            <a key={x.url + x.label} href={x.url} onClick={close}>
              <span>
                <b className={x.code ? "mono" : ""}>{x.label}</b>
                <small>{x.kind}</small>
              </span>
              <ArrowRight />
            </a>
          ))}
          {!found.length && (
            <p>
              Такого я не знаю. Попробуйте другое слово или{" "}
              <a href="#/goals" onClick={close}>
                список задач
              </a>
              .
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="row buddy-often">
            {often.map((g) => (
              <a className="chip" key={g.id} href={goalURL(g)} onClick={close}>
                {g.title}
              </a>
            ))}
          </div>
          <div className="buddy-acts">
            <button type="button" onClick={start}>
              <Map />
              Показать, что на этой странице
            </button>
            <button type="button" onClick={xray}>
              <ScanLine />
              Рентген: из чего сделан сайт
            </button>
            <a href="#/showcase" onClick={close}>
              <Sparkles />
              Красивые элементы с готовым кодом
            </a>
            <a href={link} onClick={close}>
              <Footprints />
              <span>
                <small>Что дальше</small>
                {step}
              </span>
            </a>
            <button
              type="button"
              onClick={() =>
                speak({
                  mood: "wow",
                  text: facts[Math.floor(Math.random() * facts.length)],
                })
              }
            >
              <Lightbulb />
              Расскажи что-нибудь интересное
            </button>
          </div>
        </>
      )}
      <footer>
        <button
          type="button"
          onClick={() => setBuddy((old) => ({ ...old, left: !old.left }))}
        >
          <ArrowLeftRight />В другой угол
        </button>
        <button
          type="button"
          title="Вернуть можно в меню «Оформление»"
          onClick={() => setBuddy((old) => ({ ...old, hidden: true }))}
        >
          <EyeOff />
          Спрятать
        </button>
      </footer>
    </section>
  );
}
