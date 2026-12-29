import { useEffect, useState } from "react";
export function useLocal(key, initial) {
  const [val, set] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key)) ?? initial;
      if (Array.isArray(initial)) {
        if (!Array.isArray(value)) return initial;
        if (key === "atlas-days")
          return [...new Set(value.filter(Number.isSafeInteger))];
        if (["atlas-complete", "atlasSaved", "atlas-history"].includes(key))
          return [...new Set(value.filter((i) => typeof i === "string"))];
        if (
          key.startsWith("atlas-file-") &&
          (value.length !== initial.length ||
            value.some((i) => typeof i !== "string"))
        )
          return initial;
        return value;
      }
      if (
        key === "atlas-start" &&
        (!Number.isInteger(value) || value < 0 || value > 4)
      )
        return 0;
      if (initial === null) return typeof value === "string" ? value : null;
      return typeof value === typeof initial && !Array.isArray(value)
        ? value
        : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }, [val, key]);
  return [val, set];
}
