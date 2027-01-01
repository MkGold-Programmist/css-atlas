import { tr } from "../../utils/lang.js";
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

// Кнопка с подписью: копирует текст и ненадолго показывает результат.
export function CopyText({ text, children, className = "btn" }) {
  const [state, set] = useState("");
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => set(""), 1900);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button
      type="button"
      className={className + (state === "ok" ? " copied" : "")}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(
            typeof text === "function" ? text() : text,
          );
          set("ok");
        } catch {
          set("bad");
        }
      }}
    >
      {state === "ok" ? <Check /> : <Copy />}
      <span aria-live="polite">
        {state === "ok"
          ? tr("Скопировано")
          : state
            ? tr("Выделите код вручную")
            : children}
      </span>
    </button>
  );
}
