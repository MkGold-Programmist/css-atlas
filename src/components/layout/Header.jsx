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
  Blend,
  Brain,
  Search,
  Tags,
} from "lucide-react";
import { morph } from "../../utils/motion.js";
import { useApp } from "../../context/AppContext.js";

export function Header({ page, onSearch }) {
  const { theme, setTheme, journey, saved } = useApp();
  const [open, setOpen] = useState(false),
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
      topic: "learn",
      topics: "learn",
      birth: "learn",
      task: "practice",
    }[page] ?? page;
  const Icon = themes[theme]?.[1] || Moon;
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
    <header>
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
            ["combinations", "Примеры", Blend],
            ["play", "Песочница", CodeXml],
          ].map(([id, label, Icon]) => (
            <a
              data-page={id || "css"}
              className={section === id ? "active" : ""}
              aria-current={section === id ? "page" : undefined}
              href={"#/" + id}
              key={id}
              aria-label={label}
              title={label}
            >
              <Icon />
              {label}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            type="button"
            className="icon"
            aria-label="Поиск по сайту"
            title="Поиск · Ctrl K"
            onClick={onSearch}
          >
            <Search />
          </button>
          <a
            className="xp"
            href="#/awards"
            title="Достижения"
            aria-label="Достижения"
          >
            <Trophy />
            {journey.xp} XP
          </a>
          <a
            className={"icon " + (page === "saved" ? "active" : "")}
            aria-label="Избранное"
            title="Избранное"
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
              title="Оформление"
              ref={trigger}
              aria-expanded={open}
              aria-label="Сменить тему"
              onClick={() => setOpen(!open)}
            >
              <Icon />
            </button>
            {open && (
              <div
                className="theme-menu panel"
                role="group"
                aria-label="Оформление"
              >
                <strong>Оформление</strong>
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
                    {name}
                    {key === theme && <Check />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
