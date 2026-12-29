import { useState } from "react";
import {
  Undo2,
  Redo2,
  BookmarkPlus,
  Link2,
  ScanLine,
  Columns2,
  Check,
} from "lucide-react";

import { presets, tips } from "../../data/experiments";
import { guide } from "../../data/guide";

import { Arcade } from "./Arcade";
import { articleURL } from "../../utils/routes";
import { byName } from "../../data/catalog";

import { library } from "./Library";
export function LabTools({
  lab,
  example,
  update,
  css,
  overlay,
  scan,
  pin,
  setPin,
  game,
  openGame,
}) {
  const { a, v } = example;
  const [name, rename] = useState(a.n + " · " + v),
    [saving, form] = useState(false),
    [msg, notify] = useState(""),
    [fallback, manual] = useState("");
  const { session, mode } = lab;
  const flex = a.n === "display" && v === "flex";
  const [why, tryThis] = (Object.hasOwn(tips, a.n) && tips[a.n]) ||
    (["display", "position"].includes(a.n) &&
      Object.hasOwn(tips, v) &&
      tips[v]) ||
    (Object.hasOwn(tips, example.kind) && tips[example.kind]) || [
      guide[a.n] || guide[a.cat] || guide["Другое"],
      "Отключите свойство и сравните результат. Затем измените одно значение и проверьте его в браузере.",
    ];
  function save(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const list = [
      { name: name.trim(), url: lab.share },
      ...library().filter((x) => x.url !== lab.share),
    ];
    try {
      localStorage.setItem("atlas-experiments", JSON.stringify(list));
      notify("Сохранено в избранном");
      form(false);
    } catch {
      notify("Не удалось сохранить. Скопируйте ссылку.");
    }
  }
  async function share() {
    manual("");
    const url = location.href.split("#")[0] + lab.share;
    try {
      await navigator.clipboard.writeText(url);
      notify("Ссылка скопирована");
    } catch {
      manual(url);
      notify("Скопируйте ссылку вручную");
    }
  }
  return (
    <div className="lab-tools">
      <div className="lab-buttons">
        <button aria-pressed={overlay} onClick={() => scan(!overlay)}>
          <ScanLine />
          Разметка
        </button>
        <button
          aria-pressed={!!pin}
          onClick={() => setPin(pin ? null : { ...example, css })}
        >
          <Columns2 />
          {pin ? "Убрать A" : "Закрепить A"}
        </button>
        <span className="grow" />
        <button
          title="Отменить (Ctrl+Z)"
          aria-label="Отменить"
          disabled={!lab.undo}
          onClick={() => lab.step()}
        >
          <Undo2 />
        </button>
        <button
          title="Повторить (Ctrl+Shift+Z)"
          aria-label="Повторить правку"
          disabled={!lab.redo}
          onClick={() => lab.step(true)}
        >
          <Redo2 />
        </button>
        <button
          title="Сохранить пример"
          aria-label="Сохранить пример"
          onClick={() => {
            form(!saving);
            notify("");
          }}
        >
          <BookmarkPlus />
        </button>
        <button
          title="Скопировать ссылку"
          aria-label="Скопировать ссылку"
          onClick={share}
        >
          <Link2 />
        </button>
      </div>
      {saving && (
        <form className="row" onSubmit={save}>
          <input
            aria-label="Название примера"
            maxLength="72"
            required
            value={name}
            onChange={(e) => rename(e.target.value)}
          />
          <button className="chip">
            <Check />
            Сохранить
          </button>
        </form>
      )}
      {msg && (
        <small role="status">
          {msg}{" "}
          {msg === "Сохранено в избранном" && <a href="#/saved">Открыть</a>}
        </small>
      )}
      {fallback && (
        <input
          readOnly
          onFocus={(e) => e.target.select()}
          value={fallback}
          aria-label="Ссылка на пример"
        />
      )}
      {lab.invalid && (
        <small>Настройки ссылки недоступны. Открыт исходный пример.</small>
      )}
      <div className="lab-options">
        <select
          aria-label="Режим изучения"
          value={mode}
          onChange={(e) => lab.setMode(e.target.value)}
        >
          <option value="simple">Новичок</option>
          <option value="pro">Профи</option>
        </select>
        <select
          aria-label="Ширина просмотра"
          value={session.device || 0}
          onChange={(e) => update({ device: +e.target.value })}
        >
          <option value={0}>Авто</option>
          <option value={360}>Телефон · 360</option>
          <option value={768}>Планшет · 768</option>
          <option value={1200}>Экран · 1200</option>
        </select>
        {flex && (
          <select
            aria-label="Сценарий"
            value={session.preset ?? -1}
            onChange={(e) => {
              const preset = +e.target.value;
              const item = presets[preset];
              update({
                preset,
                count: item?.[1].length || 3,
                rules: item?.[2],
                tab: "box",
                chosen: "",
              });
            }}
          >
            <option value="-1">Плитки</option>
            {presets.map(([title], i) => (
              <option key={title} value={i}>
                {title}
              </option>
            ))}
          </select>
        )}
      </div>
      <details className="lab-why">
        <summary>Почему так работает?</summary>
        <p>{why}</p>
        <p>{tryThis}</p>
        <p>
          Правило применяется к <code>{example.primary.sel}</code>.{" "}
          {mode === "pro" && (
            <>
              Синтаксис <code>{a.s}</code>
            </>
          )}
        </p>
        {[
          "gap",
          "row-gap",
          "column-gap",
          "align-items",
          "justify-content",
          "align-content",
        ].includes(a.n) && (
          <div className="row">
            {["flex", "grid"].map((m) => (
              <a
                className="chip"
                key={m}
                href={
                  articleURL(byName("display")) +
                  "?preview=" +
                  m +
                  "&focus=" +
                  a.n +
                  "&setting=" +
                  encodeURIComponent(v)
                }
              >
                {m}
              </a>
            ))}
          </div>
        )}
      </details>
      {game && (
        <Arcade
          lesson={example}
          close={() => openGame(false)}
          apply={(patch) => {
            update(patch);
            openGame(false);
          }}
        />
      )}
    </div>
  );
}
export function Difference({ css, previous }) {
  const lines = css.split("\n"),
    old = previous ? previous.split("\n") : lines;
  return (
    <pre>
      {old
        .filter((line) => !lines.includes(line))
        .map((line, i) => (
          <del key={i}>
            − {line}
            {"\n"}
          </del>
        ))}
      {lines.map((line, i) => (
        <span key={i} className={old.includes(line) ? "" : "added"}>
          {line}
          {i < lines.length - 1 ? "\n" : ""}
        </span>
      ))}
    </pre>
  );
}
