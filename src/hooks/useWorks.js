import { useLocal } from "./useLocal.js";
// Какие проекты уже собраны. Сами файлы лежат рядом с файлами песочницы.
export const workXP = 100;
const known = ["card", "menu", "city"];
export function useWorks() {
  const [raw, write] = useLocal("atlas-works", []);
  return {
    made: known.filter((id) => raw.includes(id)),
    add: (id) => write((old) => (old.includes(id) ? old : [...old, id])),
  };
}
