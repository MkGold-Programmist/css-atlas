import { useState } from "react";
import { FilePlus2, Pencil, Trash2 } from "lucide-react";
import { useLocal } from "../../hooks/useLocal.js";
import { plainBase, starter } from "../../data/blocks.js";
import { resolveAssets } from "../../utils/assets.js";

export const urlOf = (id) =>
  "#/play" + (id === "sandbox" ? "" : "?draft=" + encodeURIComponent(id));
function filesOf(id) {
  try {
    const files = JSON.parse(localStorage.getItem("atlas-file-" + id));
    if (Array.isArray(files) && files.length === 3) return files.map(String);
  } catch {}
  return [...starter, plainBase];
}
function Thumb({ files: [css, html, base] }) {
  return (
    <span className="thumb">
      <iframe
        sandbox=""
        loading="lazy"
        tabIndex={-1}
        aria-hidden="true"
        title=""
        srcDoc={
          "<!doctype html><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';style-src 'unsafe-inline';img-src data:\"><style>" +
          resolveAssets(base + "\n" + css).replace(/<\/style/gi, "") +
          "*{animation-play-state:paused!important}</style><body>" +
          resolveAssets(html).replace(/<(meta|base)/gi, "<x-$1")
        }
      />
    </span>
  );
}
// Несколько страниц вместо одного черновика. Всё лежит в этом браузере.
export function Projects({ current, text }) {
  const [all, save] = useLocal("atlas-projects", []);
  const list = all.filter(
    (p) => p && typeof p.id === "string" && typeof p.name === "string",
  );
  const [asked, ask] = useState(""),
    [editing, edit] = useState("");
  const known = current === "sandbox" || list.some((p) => p.id === current);
  function add(id, name) {
    save([...list, { id, name }]);
  }
  function create() {
    const id = "project-" + Date.now().toString(36);
    localStorage.setItem(
      "atlas-file-" + id,
      JSON.stringify(["", "<h1>Новая страница</h1>", plainBase]),
    );
    add(id, "Проект " + (list.length + 1));
    location.hash = urlOf(id);
  }
  function remove(id) {
    if (asked !== id) return ask(id);
    save(list.filter((p) => p.id !== id));
    if (current === id) location.hash = urlOf("sandbox");
    // Открытый редактор записывает себя при закрытии, поэтому удаляем после него.
    setTimeout(() => localStorage.removeItem("atlas-file-" + id), 400);
  }
  return (
    <div className="projects">
      <button type="button" className="side-item" onClick={create}>
        <FilePlus2 />
        <span>
          Новый проект<small>Чистая страница</small>
        </span>
      </button>
      {!known && (
        <button
          type="button"
          className="side-item"
          onClick={() => add(current, "Проект " + (list.length + 1))}
        >
          <Pencil />
          <span>
            Сохранить эту страницу<small>Добавить в список проектов</small>
          </span>
        </button>
      )}
      <ul>
        {[{ id: "sandbox", name: "Мой черновик" }, ...list].map((p) => (
          <li key={p.id} className={p.id === current ? "on" : ""}>
            <a
              href={urlOf(p.id)}
              aria-current={p.id === current ? "page" : undefined}
              aria-label={"Открыть: " + p.name}
            >
              <Thumb files={p.id === current ? text : filesOf(p.id)} />
            </a>
            {editing === p.id ? (
              <input
                autoFocus
                aria-label="Название проекта"
                defaultValue={p.name}
                maxLength={40}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                onBlur={(e) => {
                  const name = e.target.value.trim() || p.name;
                  save(list.map((x) => (x.id === p.id ? { ...x, name } : x)));
                  edit("");
                }}
              />
            ) : (
              <span>{p.name}</span>
            )}
            {p.id !== "sandbox" && editing !== p.id && (
              <>
                <button
                  type="button"
                  className="icon"
                  title="Переименовать"
                  aria-label={"Переименовать: " + p.name}
                  onClick={() => edit(p.id)}
                >
                  <Pencil />
                </button>
                <button
                  type="button"
                  className={"icon" + (asked === p.id ? " sure" : "")}
                  title={asked === p.id ? "Нажмите ещё раз" : "Удалить"}
                  aria-label={
                    (asked === p.id ? "Точно удалить: " : "Удалить: ") + p.name
                  }
                  onClick={() => remove(p.id)}
                  onBlur={() => ask("")}
                >
                  <Trash2 />
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      {asked && (
        <p className="side-note" role="status">
          Нажмите на корзину ещё раз. Вернуть проект будет нельзя.
        </p>
      )}
    </div>
  );
}
