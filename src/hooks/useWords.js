import { useMemo } from "react";
import { useLocal } from "./useLocal.js";
import { localDay } from "./useJourney.js";
// Слово хранится как [ступень, день следующего повтора]. С третьей ступени оно считается выученным.
export const gaps = [0, 1, 2, 4, 8, 16, 32];
export const learnedFrom = 3;
export const wordXP = 5;
export function useWords() {
  const [raw, write] = useLocal("atlas-words", {});
  const words = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(raw).filter(
          ([, w]) =>
            Array.isArray(w) &&
            w.every(Number.isInteger) &&
            w[0] >= 0 &&
            w[0] < gaps.length,
        ),
      ),
    [raw],
  );
  const learned = (id) => (words[id]?.[0] ?? 0) >= learnedFrom;
  return {
    words,
    learned,
    count: Object.values(words).filter((w) => w[0] >= learnedFrom).length,
    due: Object.values(words).filter((w) => w[1] <= localDay()).length,
    answer(id, ok) {
      write((old) => {
        // Досрочное повторение не продвигает слово, иначе его можно «выучить» за минуту.
        if (ok && old[id]?.[1] > localDay()) return old;
        const step = ok
          ? Math.min((old[id]?.[0] ?? 0) + 1, gaps.length - 1)
          : Math.max(0, Math.min((old[id]?.[0] ?? 0) - 1, 1));
        return { ...old, [id]: [step, localDay() + gaps[step]] };
      });
    },
    toggle(id) {
      write((old) => {
        const { [id]: was, ...rest } = old;
        return (was?.[0] ?? 0) >= learnedFrom
          ? rest
          : { ...rest, [id]: [learnedFrom, localDay() + gaps[learnedFrom]] };
      });
    },
  };
}
