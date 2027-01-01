import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Globe, Search } from "lucide-react";
import {
  allAttributes,
  demoFor,
  kindNames,
  kindOf,
  readAttribute,
  setAttribute,
} from "../utils/attributes.js";
import { tagURL } from "../data/htmlTags.js";
import { AttributeField } from "../components/lessons/AttributeField.jsx";
import { Preview } from "../components/editor/Preview.jsx";
import { CopyText } from "../components/editor/CopyText.jsx";
import { tagBase } from "../components/editor/Mini.jsx";

function Lab({ a }) {
  const [use, pick] = useState(() => demoFor(a));
  const first = (u) =>
    readAttribute(u.tag.html, u.tag.n, a.name) === null
      ? setAttribute(u.tag.html, u.tag.n, a.name, u.value)
      : u.tag.html;
  const [html, write] = useState(() => first(use));
  const uses = a.uses.length ? a.uses : [use];
  return (
    <div className="attr-lab">
      <div>
        {uses.length > 1 && (
          <div
            className="attr-options"
            role="group"
            aria-label="На каком теге показать"
          >
            {uses.map((u) => (
              <button
                type="button"
                key={u.tag.n}
                aria-pressed={u.tag === use.tag}
                onClick={() => {
                  pick(u);
                  write(first(u));
                }}
              >
                {u.tag.n}
              </button>
            ))}
          </div>
        )}
        <AttributeField
          key={use.tag.n}
          tag={use.tag.n}
          item={use}
          value={readAttribute(html, use.tag.n, a.name)}
          change={(v) => write(setAttribute(html, use.tag.n, a.name, v))}
        />
        <pre>{html}</pre>
        <div className="row">
          <CopyText className="chip" text={html}>
            Копировать
          </CopyText>
          <a className="chip" href={tagURL(use.tag)}>
            Открыть &lt;{use.tag.n}&gt;
          </a>
        </div>
      </div>
      {use.tag.demo ? (
        <p className="notice">
          Результат этого тега на странице не виден, поэтому смотрим только код.
        </p>
      ) : (
        <Preview
          title={"Пример " + a.name}
          html={html}
          baseStyle={tagBase}
          style={use.tag.style || ""}
        />
      )}
    </div>
  );
}
export function Attributes({ query }) {
  const params = new URLSearchParams(query);
  const [q, find] = useState(""),
    [kind, only] = useState(""),
    [active, open] = useState(params.get("name") || "");
  const list = useMemo(
    () =>
      allAttributes().map((a) => ({
        ...a,
        kind: kindOf(a.uses[0]?.tag.n || "p", a.uses[0] || a).kind,
      })),
    [],
  );
  const s = q.trim().toLowerCase();
  const rows = list.filter(
    (a) =>
      (!kind || (kind === "global" ? a.everywhere : a.kind === kind)) &&
      (!s ||
        (
          a.name +
          " " +
          a.help +
          " " +
          a.uses.map((u) => u.tag.n + " " + u.help).join(" ")
        )
          .toLowerCase()
          .includes(s)),
  );
  useEffect(() => {
    if (params.get("name"))
      document
        .querySelector(".attr-list details[open]")
        ?.scrollIntoView({ block: "center" });
  }, []);
  useEffect(() => {
    history.replaceState(
      history.state,
      "",
      "#/attributes" + (active ? "?name=" + encodeURIComponent(active) : ""),
    );
  }, [active]);
  return (
    <div className="page attributes-page">
      <h1>
        Атрибуты <em>HTML</em>
      </h1>
      <p className="lead">
        {list.length} настроек для тегов. Откройте любую, впишите своё значение
        и посмотрите, поймёт ли его браузер.
      </p>
      <div className="attr-find">
        <label className="search">
          <Search />
          <input
            aria-label="Найти атрибут"
            placeholder="Имя, тег или смысл: ширина, адрес"
            value={q}
            onChange={(e) => find(e.target.value)}
          />
        </label>
        <div className="row">
          {[
            ["", "Все"],
            ["global", "Для любого тега"],
            ...Object.entries(kindNames),
          ].map(([k, label]) => (
            <button
              type="button"
              className={"chip" + (kind === k ? " selected" : "")}
              aria-pressed={kind === k}
              key={k}
              onClick={() => only(k)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="attr-list">
        {rows.map((a) => (
          <details
            key={a.name}
            open={active === a.name}
            onToggle={(e) => {
              if (e.currentTarget.open) open(a.name);
              else if (active === a.name) open("");
            }}
          >
            <summary>
              <code>{a.name}</code>
              <span>
                {a.uses[0]?.help && !a.everywhere ? a.uses[0].help : a.help}
              </span>
              <small>
                {a.everywhere ? (
                  <>
                    <Globe />
                    любой тег
                  </>
                ) : (
                  a.uses.map((u) => u.tag.n).join(", ")
                )}
              </small>
              <ChevronDown />
            </summary>
            {active === a.name && <Lab a={a} />}
          </details>
        ))}
        {!rows.length && (
          <p className="notice">
            Такого атрибута нет. Попробуйте описать, что он должен делать.
          </p>
        )}
      </div>
    </div>
  );
}
