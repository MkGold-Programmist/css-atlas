import { flushSync } from "react-dom";
export const calm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
// Плавная смена экрана. Если браузер не умеет или человек просил меньше движения, меняем сразу.
export function morph(kind, update, after) {
  const root = document.documentElement;
  if (!document.startViewTransition || calm() || document.hidden) {
    flushSync(update);
    after?.();
    return;
  }
  root.dataset.morph = kind;
  const change = document.startViewTransition(() => {
    flushSync(update);
    after?.();
  });
  const quiet = () => {};
  // Быстрые переходы отменяют друг друга, это не ошибка.
  change.ready.catch(quiet);
  change.updateCallbackDone.catch(quiet);
  change.finished.catch(quiet).then(() => {
    document
      .querySelectorAll("[data-morph-title]")
      .forEach((el) => mark(el, false));
    if (!document.activeViewTransition) delete root.dataset.morph;
  });
}
// Одинаковое имя у карточки и заголовка: браузер сам переносит одно в другое.
export function mark(el, on = true) {
  if (!el) return;
  el.style.viewTransitionName = on ? "atlas-title" : "";
  if (on) el.dataset.morphTitle = "";
  else delete el.dataset.morphTitle;
}
