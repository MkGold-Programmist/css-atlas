import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Play } from "lucide-react";
import { useLocal } from "../../hooks/useLocal.js";
import { isLevel, levelOf } from "../../utils/level.js";
import { compare, matchBase } from "../../utils/match.js";
import { linkTo, pack } from "../../utils/share.js";
import { tr } from "../../utils/lang.js";
import { Code } from "./Editor.jsx";
import { CopyText } from "./CopyText.jsx";
import { Preview } from "./Preview.jsx";

const example = [
  "Мой уровень",
  '<div class="box">Салом!</div>',
  ".box {\n  padding: 20px;\n  background: #ffe08a;\n}",
  ".box {\n  padding: 20px;\n  border-radius: 20px;\n  background: #2aa884;\n  color: white;\n}",
];
// Ученик придумывает картинку, а друзья повторяют её по ссылке.
export function LevelMaker() {
  const [data, write] = useLocal("atlas-own-draft", example),
    [author, sign] = useLocal("atlas-name", "");
  const [tab, pick] = useState(2),
    [link, set] = useState("");
  const late = useDeferredValue(data);
  const [title, html, start, answer] = late;
  const raw = useMemo(
    () => [title.trim(), author.trim().slice(0, 30), html, start, answer],
    [late, author],
  );
  const problem = useMemo(() => {
    if (!html.trim() || !answer.trim()) return "Напишите HTML и ответ.";
    if (!isLevel(raw)) return "Код слишком длинный для ссылки.";
    const level = levelOf(raw);
    if (!level.html.trim()) return "В HTML не осталось ничего видимого.";
    if (compare(level, start) === 100)
      return "Начало уже совпадает с ответом. Измените что-нибудь.";
    return "";
  }, [raw]);
  useEffect(() => {
    let live = true;
    if (!problem)
      pack(raw).then(
        (code) => live && set(linkTo("#/play?mode=match&own=" + code)),
      );
    return () => {
      live = false;
    };
  }, [raw, problem]);
  const edit = (i) => (v) =>
    write((old) => old.map((x, k) => (k === i ? v : x)));
  return (
    <div className="maker">
      <div className="maker-names">
        <label>
          Название уровня
          <input
            className="control"
            maxLength={60}
            value={data[0]}
            onChange={(e) => edit(0)(e.target.value)}
          />
        </label>
        <label>
          Ваше имя
          <input
            className="control"
            maxLength={30}
            value={author.slice(0, 30)}
            onChange={(e) => sign(e.target.value)}
          />
        </label>
      </div>
      <div className="match-view">
        {[
          ["Что увидит игрок в начале", data[2]],
          ["Что нужно повторить", data[3]],
        ].map(([name, css]) => (
          <section className="panel" key={name}>
            <div className="paneltop">{name}</div>
            <Preview
              title={name}
              html={data[1]}
              baseStyle={matchBase}
              style={css}
            />
          </section>
        ))}
      </div>
      <section className="panel">
        <div className="paneltop">
          {["HTML", "CSS в начале", "CSS ответа"].map((name, i) => (
            <button
              type="button"
              key={name}
              className={tab === i ? "selected" : ""}
              aria-pressed={tab === i}
              onClick={() => pick(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <Code
          key={tab}
          isHTML={tab === 0}
          text={data[tab + 1]}
          other={tab ? data[1] : data[3]}
          change={edit(tab + 1)}
          height="260px"
        />
      </section>
      <p role="status" className={problem ? "notice" : ""}>
        {problem ||
          "Уровень готов. Отправьте ссылку: название, имя и код лежат внутри неё."}
      </p>
      {!problem && (
        <div className="row">
          <CopyText className="btn primary" text={link}>
            {tr("Скопировать ссылку")}
          </CopyText>
          <a className="btn" href={link.slice(link.indexOf("#"))}>
            <Play />
            Сыграть самому
          </a>
        </div>
      )}
    </div>
  );
}
