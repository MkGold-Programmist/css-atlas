import { useEffect, useState } from "react";
import { tr } from "../utils/lang.js";
import { CodeXml, Palette, Puzzle } from "lucide-react";
import { Studio } from "../components/editor/Studio";
import { Ide } from "../components/editor/Ide.jsx";
import { Match } from "../components/editor/Match.jsx";
import { urlOf } from "../components/editor/Projects.jsx";
import { unpack } from "../utils/share.js";

// Страница из ссылки открывается отдельной копией и не трогает черновики.
function Shared({ code }) {
  const [failed, fail] = useState(false);
  useEffect(() => {
    let live = true;
    unpack(code)
      .then((files) => {
        if (!live) return;
        let sum = 0;
        for (const c of code) sum = (sum * 31 + c.charCodeAt(0)) >>> 0;
        const id = "shared-" + sum.toString(36);
        const key = "atlas-file-" + id;
        if (!localStorage.getItem(key))
          localStorage.setItem(key, JSON.stringify(files));
        location.replace(urlOf(id));
      })
      .catch(() => live && fail(true));
    return () => {
      live = false;
    };
  }, [code]);
  return (
    <p className="notice" role="status">
      {failed ? (
        <>
          Ссылка повреждена или обрезана. Попросите прислать её ещё раз.{" "}
          <a className="crumb" href="#/play">
            Открыть песочницу
          </a>
        </>
      ) : (
        "Открываем страницу из ссылки…"
      )}
    </p>
  );
}
const leads = {
  match: "Слева образец. Меняйте CSS, пока ваш результат не станет таким же.",
  studio:
    "Настройте цвета, свет и форму. Готовый CSS можно скопировать, а карточку — скачать.",
  ide: "Начните печатать и выбирайте из подсказок. Значение видно в результате ещё до вставки.",
};
export function Sandbox({ query }) {
  const params = new URLSearchParams(query);
  const draft = params.get("draft"),
    mode = params.get("mode"),
    code = params.get("code");
  const kind = mode === "match" ? "match" : mode ? "studio" : "ide";
  const own = draft?.startsWith("project-");
  return (
    <div className={"page" + (mode ? "" : " ide-page")}>
      <h1>
        {kind === "match" ? (
          <>
            Повтори <em>картинку</em>
          </>
        ) : (
          <>
            Песочница <em>{mode ? "CSS" : "HTML и CSS"}</em>
          </>
        )}
      </h1>
      <p className="lead">
        {params.get("make")
          ? "Придумайте картинку, а друзья попробуют повторить её по ссылке."
          : leads[kind]}
      </p>
      {draft && !own && (
        <p className="notice">
          {draft.startsWith("shared-")
            ? "Это копия страницы из ссылки. Меняйте её как угодно, у автора ничего не изменится. "
            : "Вы редактируете отдельную копию. Чтобы не потерять её, откройте «Проекты» и сохраните. "}
          <a className="crumb" href="#/play">
            Мой черновик
          </a>
        </p>
      )}
      <div className="row">
        {[
          ["ide", "#/play", CodeXml, "Редактор"],
          ["match", "#/play?mode=match", Puzzle, "Повтори картинку"],
          ["studio", "#/play?mode=gradient", Palette, "Градиенты и тени"],
        ].map(([id, url, Icon, label]) => (
          <a
            key={id}
            className={"chip " + (kind === id ? "selected" : "")}
            aria-current={kind === id ? "page" : undefined}
            href={url}
          >
            <Icon />
            {tr(label)}
          </a>
        ))}
      </div>
      {code ? (
        <Shared code={code} />
      ) : kind === "match" ? (
        <Match
          key={params.get("level") + params.get("own") + params.get("make")}
          id={params.get("level")}
          own={params.get("own")}
          make={params.get("make")}
        />
      ) : mode ? (
        <Studio focus={mode} />
      ) : (
        <Ide key={draft} storageKey={draft || "sandbox"} />
      )}
    </div>
  );
}
