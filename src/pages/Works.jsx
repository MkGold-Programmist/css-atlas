import { useEffect, useState } from "react";
import { ArrowRight, Hammer, Lock } from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { useLocal } from "../hooks/useLocal.js";
import { Preview } from "../components/editor/Preview.jsx";
import { CopyText } from "../components/editor/CopyText.jsx";
import {
  fileKey,
  projectById,
  projects,
  projectURL,
  startFiles,
} from "../data/projects.js";
import { isFiles, isText, linkTo, pack, unpack } from "../utils/share.js";
import { tr } from "../utils/lang.js";

function filesOf(p) {
  try {
    const files = JSON.parse(localStorage.getItem(fileKey(p.id)));
    if (isFiles(files)) return files;
  } catch {}
  return startFiles(p);
}
// В ссылке: [имя, [[проект, файлы], …]].
export const isWorks = (x) =>
  Array.isArray(x) &&
  x.length === 2 &&
  isText(x[0], 60) &&
  Array.isArray(x[1]) &&
  x[1].length > 0 &&
  x[1].length <= projects.length &&
  x[1].every((w) => Array.isArray(w) && projectById(w[0]) && isFiles(w[1]));
function Work({ p, files, children }) {
  return (
    <article className="work panel">
      <Preview
        title={p.title}
        html={files[1]}
        style={files[0]}
        baseStyle={files[2]}
      />
      <footer>
        <h2>{p.title}</h2>
        {children}
      </footer>
    </article>
  );
}
function Guest({ code }) {
  const [data, set] = useState(null);
  useEffect(() => {
    let live = true;
    unpack(code, isWorks).then(
      (x) => live && set(x),
      () => live && set(false),
    );
    return () => {
      live = false;
    };
  }, [code]);
  if (data === null) return <p role="status">Открываем работы…</p>;
  if (!data)
    return (
      <p className="notice" role="status">
        Ссылка повреждена или обрезана. Попросите прислать её ещё раз.
      </p>
    );
  const [name, list] = data;
  return (
    <>
      <h1>{name || "Работы ученика"}</h1>
      <p className="lead">
        Эти страницы собраны на CSS Atlas с нуля, своими руками.
      </p>
      <div className="works">
        {list.map(([id, files]) => (
          <Work key={id} p={projectById(id)} files={files} />
        ))}
      </div>
      <a className="btn primary" href="#/learn">
        Собрать свои
        <ArrowRight />
      </a>
    </>
  );
}
function Mine() {
  const { works } = useApp();
  const [name, rename] = useLocal("atlas-name", "");
  const [link, set] = useState("");
  const mine = projects.filter((p) => works.made.includes(p.id));
  // Ссылка готова заранее: браузер разрешает копировать только сразу после нажатия.
  useEffect(() => {
    let live = true;
    if (mine.length)
      pack([name.trim(), mine.map((p) => [p.id, filesOf(p)])]).then(
        (code) => live && set(linkTo("#/works?code=" + code)),
      );
    return () => {
      live = false;
    };
  }, [name, works.made.length]);
  return (
    <>
      <h1>{tr("Мои работы")}</h1>
      <p className="lead">
        Здесь собираются проекты с карты. Покажите их друзьям одной ссылкой.
      </p>
      {mine.length > 0 && (
        <section className="panel works-share">
          <label>
            Ваше имя
            <input
              className="control"
              value={name}
              maxLength={60}
              placeholder="Как вас подписать"
              onChange={(e) => rename(e.target.value)}
            />
          </label>
          <CopyText className="btn primary" text={link}>
            {tr("Скопировать ссылку")}
          </CopyText>
          <a className="btn" href={link.slice(link.indexOf("#"))}>
            Посмотреть как гость
          </a>
          <small>
            Имя и код страниц лежат внутри самой ссылки. Их увидит каждый, кому
            вы её отправите.
          </small>
        </section>
      )}
      <div className="works">
        {projects.map((p) =>
          works.made.includes(p.id) ? (
            <Work key={p.id} p={p} files={filesOf(p)}>
              <a className="chip" href={projectURL(p.id)}>
                <Hammer />
                {tr("Изменить")}
              </a>
            </Work>
          ) : (
            <a className="work empty" key={p.id} href={projectURL(p.id)}>
              <Lock />
              <h2>{p.title}</h2>
              <p>{p.brief}</p>
              <span>
                {tr("Собрать")}
                <ArrowRight />
              </span>
            </a>
          ),
        )}
      </div>
    </>
  );
}
export function Works({ query }) {
  const code = new URLSearchParams(query).get("code");
  return (
    <div className="page works-page">
      {code ? <Guest key={code} code={code} /> : <Mine />}
    </div>
  );
}
