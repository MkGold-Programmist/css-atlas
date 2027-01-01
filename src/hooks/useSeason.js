import { useEffect, useState } from "react";
import { holidayOf, seasonOf, untilMidnight, wishes } from "../utils/season.js";
import { useLocal } from "./useLocal.js";
// Сам следит за датой: в полночь и при возвращении на вкладку проверяет её заново.
export function useSeason() {
  const [stored, wish] = useLocal("atlas-season", "auto");
  const choice = wishes.includes(stored) ? stored : "auto";
  const [now, check] = useState(() => new Date());
  useEffect(() => {
    let timer;
    const refresh = () => {
      clearTimeout(timer);
      check((old) => {
        const date = new Date();
        return date.toDateString() === old.toDateString() ? old : date;
      });
      timer = setTimeout(refresh, untilMidnight());
    };
    const back = () => !document.hidden && refresh();
    refresh();
    document.addEventListener("visibilitychange", back);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, []);
  const season = ["auto", "off"].includes(choice) ? seasonOf(now) : choice;
  return {
    choice,
    wish,
    season,
    holiday: choice === "auto" ? holidayOf(now) : "",
    on: choice !== "off",
  };
}
