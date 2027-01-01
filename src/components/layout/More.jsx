import { useEffect, useRef } from "react";
import {
  Bookmark,
  Brain,
  Gamepad2,
  GraduationCap,
  Images,
  Lightbulb,
  ListChecks,
  Presentation,
  ScanLine,
  Sparkles,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { say } from "../../utils/buddy.js";
import { tr } from "../../utils/lang.js";

const links = [
  ["showcase", "Витрина", Sparkles],
  ["practice", "Практика", Target],
  ["trainer", "Тренажёр", Brain],
  ["games", "Игры", Gamepad2],
  ["goals", "Хочу сделать", Lightbulb],
  ["attributes", "Атрибуты", ListChecks],
  ["topics", "Темы", GraduationCap],
  ["works", "Мои работы", Images],
  ["saved", "Избранное", Bookmark],
  ["awards", "Достижения", Trophy],
  ["teacher", "Учителю", Presentation],
];
// Остальные разделы на телефоне. Выезжает снизу, закрывается касанием мимо или свайпом вниз.
export function More({ page, close }) {
  const { buddy, projector } = useApp();
  const sheet = useRef();
  useEffect(() => {
    const before = document.activeElement;
    sheet.current.focus({ preventScroll: true });
    document.documentElement.classList.add("locked");
    const key = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", key);
    return () => {
      document.documentElement.classList.remove("locked");
      document.removeEventListener("keydown", key);
      before?.focus?.({ preventScroll: true });
    };
  }, []);
  const from = useRef(0);
  const swipe = {
    onTouchStart: (e) => {
      from.current = e.touches[0].clientY;
    },
    onTouchMove: (e) => {
      const by = Math.max(0, e.touches[0].clientY - from.current);
      sheet.current.style.translate = "0 " + by + "px";
    },
    onTouchEnd: (e) => {
      if (e.changedTouches[0].clientY - from.current > 70) close();
      else sheet.current.style.translate = "";
    },
  };
  return (
    <div
      className="more-back"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="more-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={tr("Все разделы")}
        tabIndex={-1}
        ref={sheet}
        {...swipe}
      >
        <header>
          <h2>{tr("Все разделы")}</h2>
          <button
            type="button"
            className="icon"
            aria-label={tr("Закрыть")}
            onClick={close}
          >
            <X />
          </button>
        </header>
        <div className="more-grid">
          {links.map(([id, label, Icon], i) => (
            <a
              key={id}
              href={"#/" + id}
              style={{ "--i": i }}
              aria-current={page === id ? "page" : undefined}
              onClick={close}
            >
              <Icon />
              {tr(label)}
            </a>
          ))}
          {!buddy.hidden && !projector && (
            <button
              type="button"
              style={{ "--i": links.length }}
              onClick={() => {
                close();
                say("xray");
              }}
            >
              <ScanLine />
              {tr("Рентген")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
