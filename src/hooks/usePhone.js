import { useEffect, useState } from "react";
// Узкий экран и клавиатура на нём. Браузер не меняет размер страницы, когда клавиатура открылась,
// поэтому свободное место узнаём у visualViewport.
const narrow = "(max-width: 740px)";
export function usePhone() {
  const [phone, set] = useState(() => matchMedia(narrow).matches);
  useEffect(() => {
    const query = matchMedia(narrow);
    const change = () => set(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return phone;
}
export function useKeyboard(on) {
  const [open, set] = useState(false);
  useEffect(() => {
    const view = window.visualViewport;
    if (!on || !view) return set(false);
    const root = document.documentElement.style;
    const change = () => {
      root.setProperty("--vv", view.height + "px");
      root.setProperty("--vv-top", view.offsetTop + "px");
      set(view.scale < 1.1 && view.height < innerHeight * 0.8);
    };
    change();
    view.addEventListener("resize", change);
    view.addEventListener("scroll", change);
    return () => {
      view.removeEventListener("resize", change);
      view.removeEventListener("scroll", change);
    };
  }, [on]);
  return open;
}
