import { Studio } from "../components/editor/Studio";
import { CodeXml, Palette } from "lucide-react";
import { Ide } from "../components/editor/Ide.jsx";

export function Sandbox({ query }) {
  const draft = new URLSearchParams(query).get("draft");
  const mode = new URLSearchParams(query).get("mode");
  return (
    <div className={"page" + (mode ? "" : " ide-page")}>
      <h1>
        Песочница <em>{mode ? "CSS" : "HTML и CSS"}</em>
      </h1>
      <p className="lead">
        {mode
          ? "Настройте цвета, свет и форму. Готовый CSS можно скопировать, а карточку — скачать."
          : "Начните печатать и выбирайте из подсказок. Значение видно в результате ещё до вставки."}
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
        <Ide key={draft} storageKey={draft || "sandbox"} />
      )}
    </div>
  );
}
