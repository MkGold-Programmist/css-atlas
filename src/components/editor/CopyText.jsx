import { tr } from "../../utils/lang.js";
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { say } from "../../utils/buddy.js";

// Кнопка с подписью: копирует текст и ненадолго показывает результат.
export function CopyText({ text, children, className = "btn", cheer }) {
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
          if (cheer)
            say({
              mood: "joy",
              text: "Код у вас! Вставьте его в index.html и откройте в браузере.",
              time: 5000,
            });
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
