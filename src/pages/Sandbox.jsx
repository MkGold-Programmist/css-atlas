import { Studio } from "../components/editor/Studio";
import { CodeXml, Palette } from "lucide-react";
import { Playground } from "../components/editor/Playground.jsx";

export function Sandbox({ query }) {
  const draft = new URLSearchParams(query).get("draft");
  const mode = new URLSearchParams(query).get("mode");
  return (
    <div className="page">
      <h1>
        Песочница <em>CSS</em>
      </h1>
      <p className="lead">
        {mode
          ? "Настройте цвета, свет и форму. Готовый CSS можно скопировать, а карточку — скачать."
          : "Изменяйте HTML и стили. Черновик автоматически сохраняется в браузере."}
      </p>
      {draft && (
        <p className="notice">
          Вы редактируете отдельную копию. Сохраните адрес, чтобы открыть её
          снова.{" "}
          <a className="crumb" href="#/play">
            Мой черновик
          </a>
        </p>
      )}
      <div className="row">
        <a className={"chip " + (!mode ? "selected" : "")} href="#/play">
          <CodeXml />
          Редактор
        </a>
        <a
          className={"chip " + (mode ? "selected" : "")}
          href="#/play?mode=gradient"
        >
          <Palette />
          Градиенты и тени
        </a>
      </div>
      {mode ? (
        <Studio focus={mode} />
      ) : (
        <Playground storageKey={draft || "sandbox"} />
      )}
    </div>
  );
}
