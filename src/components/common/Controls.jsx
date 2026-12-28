import {
  Bookmark,
  ChevronDown,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { levels } from "../../data/catalog.js";
import { tiers } from "../../data/tasks.js";
export function Save({ a }) {
  const { saved, setSaved } = useApp(),
    on = saved.includes(a.id);
  return (
    <button
      title={on ? "Удалить из избранного" : "В избранное"}
      aria-label={on ? "Удалить из избранного" : "В избранное"}
      className={"save icon " + (on ? "active" : "")}
      onClick={() =>
        setSaved(on ? saved.filter((x) => x !== a.id) : [...saved, a.id])
      }
    >
      <Bookmark fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Badge({ level, task = false }) {
  return (
    <span className={"badge l" + level}>
      <ChartNoAxesColumnIncreasing />
      {(task ? tiers : levels)[level]}
    </span>
  );
}
export function Select({ value, onChange, name, items }) {
  return (
    <label className="select">
      <select
        aria-label={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{name}</option>
        {items.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <ChevronDown />
    </label>
  );
}
export function Progress({ value, max }) {
  return <progress aria-label="Пройдено" max={max} value={value} />;
}
