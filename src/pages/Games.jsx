import {
  ArrowLeft,
  ArrowRight,
  Bug,
  MousePointerClick,
  Puzzle,
  Swords,
} from "lucide-react";
import { useLocal } from "../hooks/useLocal.js";
import { matches } from "../data/matches.js";
import { selectorLevels } from "../data/selectors.js";
import { BugHunt } from "../components/games/BugHunt.jsx";
import { SelectorGame } from "../components/games/SelectorGame.jsx";
import { Duel } from "../components/games/Duel.jsx";
import { tr } from "../utils/lang.js";

const names = {
  bug: "Найди ошибку",
  selector: "Собери селектор",
  duel: "Дуэль",
};
export function Games({ query }) {
  const params = new URLSearchParams(query),
    code = params.get("duel");
  const play = code ? "duel" : params.get("play");
  const [bugs] = useLocal("atlas-bugs", 0),
    [chosen] = useLocal("atlas-selectors", []),
    [match] = useLocal("atlas-match", {});
  if (Object.hasOwn(names, play ?? ""))
    return (
      <div className="page games">
        <a className="crumb" href="#/games">
          <ArrowLeft />
          {tr("Игры")}
        </a>
        <h1>{tr(names[play])}</h1>
        {play === "bug" && <BugHunt />}
        {play === "selector" && <SelectorGame />}
        {play === "duel" && <Duel key={code} code={code} />}
      </div>
    );
  const list = [
    [
      "bug",
      "#/games?play=bug",
      Bug,
      "Минута на поиск. Одна строка кода сломана, какая?",
      bugs ? "Рекорд: " + bugs : "",
    ],
    [
      "selector",
      "#/games?play=selector",
      MousePointerClick,
      "Составьте из плиток селектор, который выберет только нужное.",
      chosen.length + " из " + selectorLevels.length,
    ],
    [
      "match",
      "#/play?mode=match",
      Puzzle,
      "Меняйте CSS, пока не станет как на образце. Или придумайте уровень сами.",
      matches.filter((m) => match[m.id] === 100).length +
        " из " +
        matches.length,
    ],
    [
      "duel",
      "#/games?play=duel",
      Swords,
      "Десять одинаковых вопросов на двоих. Вызов отправляется ссылкой.",
      "",
    ],
  ];
  return (
    <div className="page games">
      <h1>{tr("Игры")}</h1>
      <p className="lead">
        Короткие, на пару минут. Всё из того же HTML и CSS.
      </p>
      <div className="game-cards">
        {list.map(([id, url, Icon, note, score], i) => (
          <a key={id} href={url} data-game={id} style={{ "--i": i }}>
            <span className="game-icon">
              <Icon />
            </span>
            <h2>{tr(names[id] || "Повтори картинку")}</h2>
            <p>{note}</p>
            <small>
              {score || tr("Начать")}
              <ArrowRight />
            </small>
          </a>
        ))}
      </div>
    </div>
  );
}
