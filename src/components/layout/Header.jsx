import { useEffect, useState, useRef } from "react";
import {
  Sun,
  Waves,
  BriefcaseBusiness,
  Check,
  Moon,
  Bookmark,
  Trophy,
  Layers,
  CodeXml,
  GraduationCap,
  Target,
  Sparkles,
  Menu,
  Brain,
  Search,
  Tags,
  CalendarDays,
  CloudOff,
  Flower2,
  Languages,
  Leaf,
  Presentation,
  Smile,
  Snowflake,
  SunMedium,
} from "lucide-react";
import { More } from "./More.jsx";
import { Garland } from "../season/Garland.jsx";
import { seasons } from "../../utils/season.js";
import { morph } from "../../utils/motion.js";
import { languages, tr } from "../../utils/lang.js";
import { useApp } from "../../context/AppContext.js";

const weather = [
  ["auto", "По календарю", CalendarDays],
  ["winter", "Зима", Snowflake],
  ["spring", "Весна", Flower2],
  ["summer", "Лето", SunMedium],
  ["autumn", "Осень", Leaf],
  ["off", "Без погоды", CloudOff],
];
export function Header({ page, onSearch }) {
  const { theme, setTheme, journey, saved, season, buddy, setBuddy } = useApp();
  const { projector, setProjector, lang, setLang } = useApp();
  const [open, setOpen] = useState(false),
    [more, showMore] = useState(false),
    menu = useRef(),
    trigger = useRef();
  const themes = {
    dusk: ["Сумерки", Moon],
    dawn: ["Рассвет", Sun],
    aqua: ["Aqua", Waves],
    strict: ["Строгость", BriefcaseBusiness],
  };
  const section =
    {
      article: "",
      tag: "html",
      attributes: "html",
      goals: "",
      combinations: "showcase",
      topic: "learn",
      topics: "learn",
      birth: "learn",
      task: "practice",
      games: "practice",
      project: "learn",
      works: "learn",
      teacher: "teacher",
      set: "learn",
    }[page] ?? page;
  const Icon = themes[theme]?.[1] || Moon;
  // На телефоне шапка уходит при прокрутке вниз и возвращается, как только потянули вверх.
  useEffect(() => {
    let last = scrollY;
    const slide = () => {
      const by = scrollY - last;
      if (Math.abs(by) < 10) return;
      last = scrollY;
      document.documentElement.toggleAttribute(
        "data-down",
        by > 0 && scrollY > 120,
      );
    };
    addEventListener("scroll", slide, { passive: true });
    return () => removeEventListener("scroll", slide);
  }, []);
  useEffect(() => {
    if (!open) return;
    function close(e) {
      if (!menu.current?.contains(e.target)) setOpen(false);
    }
    function escape(e) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current.focus();
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <header lang={lang}>
      <div className="wrap bar">
        <a className="brand" href="#/">
          <img width="34" src="./logo.svg" alt="" />
          CSS Atlas
        </a>
        <nav>
          {[
            ["html", "HTML", Tags],
            ["", "CSS", Layers],
            ["learn", "Обучение", GraduationCap],
            ["practice", "Практика", Target],
            ["trainer", "Тренажёр", Brain],
            ["showcase", "Витрина", Sparkles],
            ["play", "Песочница", CodeXml],
          ].map(([id, label, Icon]) => (
            <a
              data-page={id || "css"}
              className={section === id ? "active" : ""}
              aria-current={section === id ? "page" : undefined}
              href={"#/" + id}
              key={id}
              aria-label={tr(label)}
              title={tr(label)}
            >
              <Icon />
              {tr(label)}
            </a>
          ))}
          <button
            type="button"
            className={
              "more-tab" +
              (["html", "", "learn", "play"].includes(section) ? "" : " active")
            }
            aria-expanded={more}
            onClick={() => showMore(!more)}
          >
            <Menu />
            {tr("Ещё")}
          </button>
        </nav>
        <div className="tools">
          <button
            type="button"
            className="icon"
            aria-label={tr("Поиск по сайту")}
            title={tr("Поиск") + " · Ctrl K"}
            onClick={onSearch}
          >
            <Search />
          </button>
          <a
            className="xp"
            href="#/awards"
            title={tr("Достижения")}
            aria-label={tr("Достижения")}
          >
            <Trophy />
            {journey.xp} XP
          </a>
          <a
            className={"icon to-saved " + (page === "saved" ? "active" : "")}
            aria-label={tr("Избранное")}
            title={tr("Избранное")}
            href="#/saved"
          >
            <Bookmark fill={saved.length ? "currentColor" : "none"} />
          </a>
          <div
            className="theme-switch"
            ref={menu}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
            }}
          >
            <button
              className="icon"
              title={tr("Оформление")}
              ref={trigger}
              aria-expanded={open}
              aria-label={tr("Сменить тему")}
              onClick={() => setOpen(!open)}
            >
              <Icon />
            </button>
            {open && (
              <div
                className="theme-menu panel"
                role="group"
                aria-label={tr("Оформление")}
              >
                <strong>{tr("Оформление")}</strong>
                {Object.entries(themes).map(([key, [name, Symbol]]) => (
                  <button
                    key={key}
                    aria-pressed={key === theme}
                    onClick={() => {
                      // Новая тема раскрывается кругом от кнопки.
                      const { left, width, bottom } =
                        trigger.current.getBoundingClientRect();
                      const root = document.documentElement.style;
                      root.setProperty("--from-x", left + width / 2 + "px");
                      root.setProperty("--from-y", bottom - 20 + "px");
                      // Запоминаем сразу: анимация начнётся на миг позже.
                      try {
                        localStorage.setItem(
                          "atlas-theme",
                          JSON.stringify(key),
                        );
                      } catch {}
                      morph("theme", () => {
                        setTheme(key);
                        setOpen(false);
                      });
                      trigger.current.focus();
                    }}
                  >
                    <i className={"tone-" + key}>
                      <Symbol />
                    </i>
                    {tr(name)}
                    {key === theme && <Check />}
                  </button>
                ))}
                <strong>{tr("Время года")}</strong>
                <div className="weather-pick">
                  {weather.map(([key, name, Symbol]) => (
                    <button
                      key={key}
                      title={tr(name)}
                      aria-label={tr(name)}
                      aria-pressed={season.choice === key}
                      onClick={() => season.wish(key)}
                    >
                      <Symbol />
                    </button>
                  ))}
                </div>
                <small>
                  {season.choice === "auto"
                    ? tr("Сейчас") +
                      ": " +
                      tr(seasons[season.season]).toLowerCase()
                    : season.choice === "off"
                      ? tr("Ничего не падает")
                      : tr(seasons[season.season])}
                </small>
                <button
                  className="buddy-switch"
                  aria-pressed={!buddy.hidden}
                  onClick={() =>
                    setBuddy((old) => ({ ...old, hidden: !old.hidden }))
                  }
                >
                  <i className="tone-dusk">
                    <Smile />
                  </i>
                  {tr("Помощник Атлик")}
                  {!buddy.hidden && <Check />}
                </button>
                <button
                  aria-pressed={projector}
                  title={tr("Крупный текст, без погоды и помощника")}
                  onClick={() => setProjector(!projector)}
                >
                  <i className="tone-dusk">
                    <Presentation />
                  </i>
                  {tr("Режим проектора")}
                  {projector && <Check />}
                </button>
                <strong>
                  <Languages aria-hidden="true" /> Язык · Забон
                </strong>
                <div className="lang-pick">
                  {Object.entries(languages).map(([key, name]) => (
                    <button
                      key={key}
                      lang={key}
                      aria-pressed={lang === key}
                      onClick={() => setLang(key)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {more && <More page={page} close={() => showMore(false)} />}
      {season.holiday === "newyear" && <Garland />}
    </header>
  );
}
