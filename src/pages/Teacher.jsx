import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  GraduationCap,
  Plus,
  Presentation,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext.js";
import { useLocal } from "../hooks/useLocal.js";
import { CopyText } from "../components/editor/CopyText.jsx";
import { Badge, Progress } from "../components/common/Controls.jsx";
import {
  itemById,
  maxTasks,
  passed,
  readSet,
  setURL,
  shelves,
} from "../utils/taskSet.js";
import { linkTo } from "../utils/share.js";
import { tr } from "../utils/lang.js";

const empty = { title: "", note: "", ids: [] };
export function Teacher() {
  const { projector, setProjector } = useApp();
  const [raw, write] = useLocal("atlas-teacher", empty);
  const draft = {
    title: String(raw.title ?? ""),
    note: String(raw.note ?? ""),
    ids: (Array.isArray(raw.ids) ? raw.ids : []).filter(itemById),
  };
  const [shelf, pick] = useState("html"),
    [q, find] = useState("");
  const put = (patch) => write({ ...draft, ...patch });
  const { ids } = draft,
    full = ids.length >= maxTasks;
  const list = shelves
    .find(([id]) => id === shelf)[2]
    .filter((x) => x.title.toLowerCase().includes(q.trim().toLowerCase()));
  const move = (i, by) => {
    const next = [...ids];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    put({ ids: next });
  };
  const url = setURL(draft);
  return (
    <div className="page teacher">
      <h1>{tr("Учителю")}</h1>
      <p className="lead">
        Соберите задания к уроку и отправьте классу одну ссылку. Регистрация не
        нужна.
      </p>
      <div className="teacher-body">
        <section className="teacher-shelf">
          <h2>Задания</h2>
          <div className="row" role="group" aria-label="Раздел">
            {shelves.map(([id, name]) => (
              <button
                type="button"
                key={id}
                className={"chip" + (shelf === id ? " selected" : "")}
                aria-pressed={shelf === id}
                onClick={() => pick(id)}
              >
                {name}
              </button>
            ))}
          </div>
          <input
            className="control"
            placeholder="Найти по названию"
            aria-label="Найти задание"
            value={q}
            onChange={(e) => find(e.target.value)}
          />
          <ul>
            {list.map((x) => {
              const on = ids.includes(x.id);
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={!on && full}
                    onClick={() =>
                      put({
                        ids: on
                          ? ids.filter((id) => id !== x.id)
                          : [...ids, x.id],
                      })
                    }
                  >
                    {on ? <Check /> : <Plus />}
                    <span>{x.title}</span>
                    <Badge level={x.tier} task />
                  </button>
                </li>
              );
            })}
            {!list.length && <li>Ничего не нашлось.</li>}
          </ul>
        </section>
        <section className="panel teacher-set">
          <h2>Подборка · {ids.length}</h2>
          <label>
            Название
            <input
              className="control"
              maxLength={80}
              placeholder="Урок 3. Списки"
              value={draft.title}
              onChange={(e) => put({ title: e.target.value })}
            />
          </label>
          <label>
            Что сказать ученикам
            <textarea
              className="control"
              rows={3}
              maxLength={400}
              placeholder="Сделайте до пятницы. Последнее по желанию"
              value={draft.note}
              onChange={(e) => put({ note: e.target.value })}
            />
          </label>
          <ol>
            {ids.map(itemById).map((x, i) => (
              <li key={x.id}>
                <span>
                  {x.title}
                  <small>{x.kind}</small>
                </span>
                <button
                  type="button"
                  className="icon"
                  aria-label={"Выше: " + x.title}
                  disabled={!i}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp />
                </button>
                <button
                  type="button"
                  className="icon"
                  aria-label={"Ниже: " + x.title}
                  disabled={i === ids.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown />
                </button>
                <button
                  type="button"
                  className="icon"
                  aria-label={"Убрать: " + x.title}
                  onClick={() => put({ ids: ids.filter((id) => id !== x.id) })}
                >
                  <X />
                </button>
              </li>
            ))}
          </ol>
          {ids.length ? (
            <div className="row">
              <CopyText className="btn primary" text={linkTo(url)}>
                {tr("Скопировать ссылку")}
              </CopyText>
              <a className="btn" href={url}>
                Открыть как ученик
              </a>
            </div>
          ) : (
            <p>Отметьте задания в списке, они появятся здесь.</p>
          )}
          {full && <p>В одной подборке не больше {maxTasks} заданий.</p>}
        </section>
      </div>
      <section className="panel projector-card">
        <Presentation />
        <div>
          <h2>{tr("Режим проектора")}</h2>
          <p>
            Крупный текст и код, без погоды и помощника. Включается и в меню
            «Оформление».
          </p>
        </div>
        <button
          type="button"
          className={"btn" + (projector ? "" : " primary")}
          aria-pressed={projector}
          onClick={() => setProjector(!projector)}
        >
          {projector ? tr("Выключить") : tr("Включить")}
        </button>
      </section>
    </div>
  );
}
export function TaskSet({ query }) {
  const app = useApp();
  const [match] = useLocal("atlas-match", {});
  const { title, note, items } = readSet(query);
  const [, keep] = useLocal("atlas-set", "");
  useEffect(() => {
    if (items.length) keep(query);
  }, [query]);
  const ok = items.map((x) => passed(x, { ...app, match }));
  const count = ok.filter(Boolean).length,
    next = ok.indexOf(false);
  if (!items.length)
    return (
      <div className="page">
        <h1>Подборка пуста</h1>
        <p className="lead">
          В ссылке нет ни одного задания. Попросите учителя прислать её ещё раз.
        </p>
        <a className="btn" href="#/practice">
          {tr("Практика")}
        </a>
      </div>
    );
  return (
    <div className="page task-set">
      <span className="kicker">
        <GraduationCap /> Задания от учителя
      </span>
      <h1>{title || "Подборка заданий"}</h1>
      {note && <p className="lead">{note}</p>}
      <div className="set-progress">
        <Progress max={items.length} value={count} />
        <strong>
          {count} из {items.length}
        </strong>
      </div>
      <ol>
        {items.map((x, i) => (
          <li key={x.id} style={{ "--i": i }}>
            <a
              className={ok[i] ? "done" : i === next ? "now" : ""}
              href={x.url}
            >
              <span>{ok[i] ? <Check aria-label="Решено" /> : i + 1}</span>
              <strong>{x.title}</strong>
              <small>{x.kind}</small>
              <ArrowRight />
            </a>
          </li>
        ))}
      </ol>
      <p role="status">
        {next < 0
          ? "Всё решено! Можно показать эту страницу учителю."
          : "Решения сохраняются в этом браузере. Вернуться сюда можно по той же ссылке или из раздела «Обучение»."}
      </p>
    </div>
  );
}
