import { useState } from "react";
import { Copy as CopyIcon } from "lucide-react";

export function Copy({ text }) {
  const [msg, set] = useState("");
  return (
    <button
      className="icon"
      title="Копировать"
      aria-label="Копировать"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          set("Готово");
        } catch {
          set("Выделите код");
        }
        setTimeout(() => set(""), 1800);
      }}
    >
      {msg || <CopyIcon />}
    </button>
  );
}
