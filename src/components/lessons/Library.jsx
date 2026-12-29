import { useState } from "react";
import { Trash2 } from "lucide-react";
export function library() {
  try {
    const list = JSON.parse(localStorage.getItem("atlas-experiments"));
    if (Array.isArray(list))
      return list.filter(
        (x) =>
          typeof x?.name === "string" &&
          typeof x.url === "string" &&
          x.url.startsWith("#/article/properties~"),
      );
  } catch {}
  return [];
}
export function Library() {
  const [list, set] = useState(library);
  const [error, fail] = useState(false);
  if (!list.length) return null;
  return (
    <section className="panel lab-library">
      <h2>Мои эксперименты</h2>
      {list.map(({ name, url }, i) => (
        <div className="row" key={url}>
          <a className="crumb" href={url}>
            {name}
          </a>
          <button
            className="icon"
            aria-label={"Удалить " + name}
            onClick={() => {
              const next = list.filter((_, j) => i !== j);
              try {
                localStorage.setItem("atlas-experiments", JSON.stringify(next));
                set(next);
              } catch {
                fail(true);
              }
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {error && <p>Не удалось обновить хранилище.</p>}
    </section>
  );
}
