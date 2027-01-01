import { useApp } from "../../context/AppContext.js";
import { languages, tr } from "../../utils/lang.js";
const links = [
  ["#/goals", "Хочу сделать"],
  ["#/attributes", "Атрибуты"],
  ["#/topics", "Темы"],
  ["#/birth", "Рождение страницы"],
  ["#/games", "Игры"],
  ["#/teacher", "Учителю"],
];
export function Footer() {
  const { lang, setLang } = useApp();
  const other = lang === "tg" ? "ru" : "tg";
  return (
    <footer lang={lang}>
      <div className="wrap bar">
        <a href="#/" className="brand">
          <img src="./logo.svg" width="24" alt="" />
          CSS Atlas
        </a>
        {links.map(([url, name]) => (
          <a key={url} href={url}>
            {tr(name)}
          </a>
        ))}
        <a href="https://github.com/mdn/data">MDN Data</a>
        <a href="./mdn-license.txt">{tr("Лицензия")}</a>
        <button lang={other} onClick={() => setLang(other)}>
          {languages[other]}
        </button>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          {tr("Наверх")}
        </button>
      </div>
      {lang === "tg" && (
        <p className="wrap lang-note">
          Меню, тугмаҳо ва даҳ теги аввал тарҷума шудаанд. Тарҷума ҳанӯз санҷида
          мешавад, қисми боқимонда ба русӣ аст.
        </p>
      )}
    </footer>
  );
}
