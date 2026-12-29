import { useState } from "react";
import { Gamepad2, Columns2 } from "lucide-react";
import { CompareValues } from "./ValueScene";
import { optionsFor } from "../../utils/lessonOptions";
import { Arcade } from "./Arcade";
import { isCascade } from "../../utils/valueGames";
export function ValueActions({ lesson, play = false }) {
  const [expanded, toggle] = useState(false);
  const [game, open] = useState(false);
  const { a, v } = lesson;
  const { all, main } = optionsFor(a);
  const others = all.filter((x) => x !== v);
  const [other, set] = useState(
    () => others.find((x) => main.includes(x) && !isCascade(x)) || others[0],
  );
  return (
    <div className="quest-actions">
      {play && (
        <button className="btn primary" onClick={() => open(true)}>
          <Gamepad2 />
          Мини-игры по значению
        </button>
      )}
      <details onToggle={(e) => toggle(e.currentTarget.open)}>
        <summary>
          <Columns2 />
          Сравнить значения
        </summary>
        <label>
          Второй вариант
          <select
            aria-label="Второй вариант"
            value={other}
            onChange={(e) => set(e.target.value)}
          >
            {others.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        {expanded && (
          <CompareValues key={other} lesson={lesson} other={other} />
        )}
      </details>
      {game && <Arcade lesson={lesson} close={() => open(false)} />}
    </div>
  );
}
