import { dailyTask } from "../data/daily";
export { dailyTask };
import { useEffect, useState } from "react";
import { tasks } from "../data/tasks";
import { experience } from "../data/achievements";
import { useLocal } from "./useLocal";

export const goals = {
  full: ["Весь CSS", []],
  style: [
    "Визуальный дизайн",
    "ink sunrise round ghost frame stripe glow poster shape motion token checker responsive-type final".split(
      " ",
    ),
  ],
  layout: [
    "Вёрстка и адаптивность",
    "inset center type label space flex column order tracks fluid mosaic absolute breakpoints container elastic final".split(
      " ",
    ),
  ],
};
export function localDay(date = new Date()) {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}
export const bonus = 20;
export function useJourney(done) {
  const [storedGoal, setGoal] = useLocal("atlas-goal", "full");
  const [start, setStart] = useLocal("atlas-start", 0);
  const [days, setDays] = useLocal("atlas-days", []);
  const [today, setToday] = useState(() => localDay());
  useEffect(() => {
    function refresh() {
      setToday(localDay());
    }
    const timer = setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const goal = Object.hasOwn(goals, storedGoal) ? storedGoal : "full";
  const ids = goals[goal][1];
  const route = [
    ...tasks.filter((t) => t.track != null),
    ...tasks.filter((t) => t.track == null),
  ].filter(
    (t) =>
      t.tier >= start &&
      (!ids.length ||
        ids.includes(t.id) ||
        (goal === "style" ? [1, 2, 7] : [0, 3, 4, 5, 6]).includes(t.track)),
  );
  const next = route.find((t) => !done.includes(t.id));
  const claimed = days.includes(today);
  let streak = 0;
  while (days.includes(today - (claimed ? 0 : 1) - streak)) streak++;
  function claim(id) {
    const day = localDay();
    setToday(day);
    if (dailyTask(day).id !== id || days.includes(day)) return 0;
    setDays((old) => (old.includes(day) ? old : [...old, day]));
    return bonus;
  }
  return {
    goal,
    setGoal,
    start,
    setStart,
    route,
    next,
    today,
    days,
    streak,
    claimed,
    claim,
    daily: dailyTask(today),
    xp: experience(done) + days.length * bonus,
  };
}
