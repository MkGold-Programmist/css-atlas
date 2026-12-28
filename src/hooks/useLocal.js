import { useEffect, useState } from "react";
export function useLocal(key, initial) {
  const [val, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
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
