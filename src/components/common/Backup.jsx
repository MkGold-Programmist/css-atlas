import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
// Прогресс живёт в браузере. Файл помогает перенести его на другой компьютер.
const ours = (key) => /^atlas[\w:.~-]*/i.test(key);
export function Backup() {
  const input = useRef();
  const [message, say] = useState("");
  function save() {
    const data = Object.fromEntries(
      Object.entries(localStorage).filter(([k]) => ours(k)),
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify({ app: "css-atlas", version: 1, data })], {
        type: "application/json",
      }),
    );
    link.download = "atlas-progress.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    say("Файл atlas-progress.json скачан.");
  }
  async function load(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const { app, data } = JSON.parse(await file.text());
      const entries = Object.entries(data).filter(
        ([k, v]) => ours(k) && typeof v === "string",
      );
      if (app !== "css-atlas" || !entries.length) throw Error();
      if (
        !confirm(
          "Прогресс из файла заменит текущий на этом устройстве. Продолжить?",
        )
      )
        return;
      for (const [k, v] of entries) localStorage.setItem(k, v);
      location.reload();
    } catch {
      say(
        "Не получилось прочитать файл. Нужен atlas-progress.json, скачанный с этой страницы.",
      );
    }
  }
  return (
    <section className="panel backup">
      <div>
        <h2>Перенести прогресс</h2>
        <p>
          Всё сохраняется только в этом браузере. Скачайте файл и загрузите его
          на другом компьютере или телефоне.
        </p>
      </div>
      <div className="row">
        <button type="button" className="btn" onClick={save}>
          <Download />
          Скачать
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => input.current.click()}
        >
          <Upload />
          Загрузить
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={load}
          aria-label="Файл прогресса"
        />
      </div>
      <p role="status">{message}</p>
    </section>
  );
}
