import { useMemo } from "react";
import { useLocal } from "./useLocal";
import { modes } from "../data/rounds";
import { db } from "../data/catalog";
const properties = new Map(
  db.filter((a) => a.type === "properties").map((a) => [a.n, a]),
);
import { gameURL } from "../utils/valueGames";

// Keep existing classic scores intact. For value games only store the ID and result bits.
// Labels and article links are derived on read instead of storing thousands of duplicate URLs.
function unpack(x) {
  if (!Array.isArray(x)) return x;
  const [id, mode, flags] = x;
  if (typeof id !== "string" || !Number.isInteger(flags)) return null;
  const match = /^value:([0-3]):([^=]+)=(.+)$/.exec(id);
  if (!match) return null;
  const [, step, name, v] = match,
    a = properties.get(name);
  if (!a || a.type !== "properties") return null;
  const title = [
    "Узнай эффект",
    "Собери CSS",
    "Разберись",
    mode === 4 ? "Настрой" : mode === 0 ? "Каскад" : "Поддержка",
  ][step];
  return {
    id,
    mode,
    ok: !!(flags & 1),
    mastered: !!(flags & 2),
    recovered: !!(flags & 4),
    label: name + " · " + v + " · " + title,
    url: gameURL(a, v, Number(step)),
  };
}
function pack(x) {
  return x.id.startsWith("value:")
    ? [
        x.id,
        x.mode,
        (x.ok ? 1 : 0) | (x.mastered ? 2 : 0) | (x.recovered ? 4 : 0),
      ]
    : x;
}
export function useScores() {
  const [raw, write] = useLocal("atlas-arcade", []);
  const scores = useMemo(
    () =>
      raw
        .map(unpack)
        .filter(
          (x) =>
            typeof x?.id === "string" &&
            typeof x.ok === "boolean" &&
            typeof x.url === "string" &&
            x.url.startsWith("#/article/properties~") &&
            typeof x.label === "string" &&
            Number.isInteger(x.mode) &&
            x.mode >= 0 &&
            x.mode < modes.length,
        ),
    [raw],
  );
  return [scores, (list) => write(list.map(pack))];
}
