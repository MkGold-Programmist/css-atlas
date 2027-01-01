import { useState } from "react";
import { say } from "../../utils/buddy.js";
// Новогодняя гирлянда под шапкой. Лампочки можно гасить и зажигать мышью.
const colors = ["#ff6b8b", "#ffcf5c", "#6fe3c1", "#8fb6ff", "#c79bff"];
export function Garland() {
  const [off, set] = useState(() => new Set());
  const count = 22;
  function click(i) {
    const next = new Set(off);
    if (!next.delete(i)) next.add(i);
    set(next);
    if (next.size === count) {
      say({
        mood: "wow",
        text: "Вы погасили всю гирлянду! Сейчас включу обратно.",
      });
      setTimeout(() => set(new Set()), 1800);
    }
  }
  return (
    <div className="garland" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          className={off.has(i) ? "off" : ""}
          style={{ "--i": i, "--c": colors[i % colors.length] }}
          onClick={() => click(i)}
        />
      ))}
    </div>
  );
}
