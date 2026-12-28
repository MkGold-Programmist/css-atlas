import {
  Sun,
  Moon,
  Bookmark,
  Trophy,
  Layers,
  CodeXml,
  GraduationCap,
  Target,
  Blend,
} from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { experience } from "../../data/achievements.js";

export function Header({ page }) {
  let { light, setLight, done, saved } = useApp();
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="#/">
          <img width="34" src="./logo.svg" alt="" />
          CSS Atlas
        </a>
        <nav>
          {[
            ["", "Каталог", Layers],
            ["combinations", "Комбинации", Blend],
            ["practice", "Практика", Target],
            ["learn", "Обучение", GraduationCap],
            ["play", "Песочница", CodeXml],
          ].map(([id, label, Icon]) => (
            <a
              className={
                (page === "article"
                  ? ""
                  : page === "task"
                    ? "practice"
                    : page) === id
                  ? "active"
                  : ""
              }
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
          <a
            className="xp"
            href="#/awards"
            title="Достижения"
            aria-label="Достижения"
          >
            <Trophy />
            {experience(done)} XP
          </a>
          <a
            className={"icon " + (page === "saved" ? "active" : "")}
            aria-label="Избранное"
            title="Избранное"
            href="#/saved"
          >
            <Bookmark fill={saved.length ? "currentColor" : "none"} />
          </a>
          <button
            title={light ? "Тёмная тема" : "Светлая тема"}
            aria-label="Сменить тему"
            className="icon"
            onClick={() => setLight(light ? 0 : 1)}
          >
            {light ? <Moon /> : <Sun />}
          </button>
        </div>
      </div>
    </header>
  );
}
