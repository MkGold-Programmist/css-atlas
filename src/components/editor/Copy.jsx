import { tr } from "../../utils/lang.js";
import { useState } from "react";
import { Copy as CopyIcon } from "lucide-react";

export function Copy({ text }) {
  const [msg, set] = useState("");
  return (
    <button
      className="icon"
      title={tr("Копировать")}
      aria-label={tr("Копировать")}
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
