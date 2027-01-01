import { useId, useState } from "react";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { kindOf, verdict } from "../../utils/attributes.js";
// Значение атрибута можно вписать любое. Рядом сразу видно, понял ли его браузер.
export function AttributeField({ tag, item, value, change }) {
  const id = useId();
  const { kind, list, max } = kindOf(tag, item);
  const [free, type] = useState(false);
  const [ok, text] = verdict(tag, item, value);
  const known = list && Object.hasOwn(list, value ?? "");
  const many = list && Object.keys(list).length > 5;
  return (
    <div className={"attr-field" + (ok ? "" : " wrong")}>
      {kind === "choice" &&
        (many ? (
          <select
            aria-label={"Значение " + item.name}
            value={known ? (value ?? "") : "?"}
            onChange={(e) => change(e.target.value)}
          >
            {!known && <option value="?">{value || "—"}</option>}
            {Object.entries(list).map(([k, help]) => (
              <option key={k} value={k}>
                {k} — {help}
              </option>
            ))}
          </select>
        ) : (
          <div
            className="attr-options"
            role="group"
            aria-label={"Значение " + item.name}
          >
            {Object.entries(list).map(([k, help]) => (
              <button
                type="button"
                key={k}
                title={help}
                aria-pressed={(value ?? "") === k}
                onClick={() => change(k)}
              >
                {k || "без значения"}
              </button>
            ))}
          </div>
        ))}
      {kind === "number" && (
        <input
          type="range"
          aria-label={"Ползунок " + item.name}
          min="0"
          max={max}
          value={parseInt(value) || 0}
          onChange={(e) => change(e.target.value)}
        />
      )}
      {(kind !== "choice" || free || !known) && kind !== "flag" && (
        <input
          id={id}
          className="attr-text"
          aria-label={"Своё значение " + item.name}
          value={value ?? ""}
          placeholder={item.value || ""}
          spellCheck={false}
          autoCapitalize="off"
          onChange={(e) => change(e.target.value)}
        />
      )}
      {kind === "choice" && known && !free && (
        <button type="button" className="attr-own" onClick={() => type(true)}>
          Вписать своё
        </button>
      )}
      <p role="status">
        {ok ? (
          <CircleCheck aria-label="Браузер понял" />
        ) : (
          <TriangleAlert aria-label="Ошибка" />
        )}
        {text}
      </p>
    </div>
  );
}
