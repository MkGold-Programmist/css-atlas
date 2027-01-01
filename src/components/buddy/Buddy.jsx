import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { seasons } from "../../utils/season.js";
import { tips, tours } from "../../data/tours.js";
import { localDay } from "../../hooks/useJourney.js";
import { tr } from "../../utils/lang.js";
import { Figure } from "./Figure.jsx";

const Panel = lazy(() => import("./Panel.jsx"));
const Tour = lazy(() => import("./Tour.jsx"));
const wishes = {
  newyear:
    "С Новым годом! Снизу растёт сугроб, его можно разгрести мышкой или пальцем.",
  navruz: "С Наврузом! Пусть в этом году всё получается с первого раза.",
};
const hello = {
  winter: "Сегодня идёт снег.",
  spring: "Сегодня летят лепестки сакуры.",
  summer: "Сегодня тепло.",
  autumn: "Сегодня листопад.",
};
// Помощник работает без интернета и без ИИ: все ответы заранее записаны в src/data.
export function Buddy({ page }) {
  const { buddy, setBuddy, season, words, done } = useApp();
  const kind = page === "article" ? "property" : page || "home";
  const [bubble, show] = useState(null),
    [open, setOpen] = useState(false),
    [tour, guide] = useState(null),
    [asleep, sleep] = useState(false);
  const root = useRef(),
    face = useRef(),
    timer = useRef();
  function speak(next, time = 11000) {
    clearTimeout(timer.current);
    show(next);
    if (next) timer.current = setTimeout(() => show(null), time);
  }
  // Пока идёт разговор или экскурсия, сам он новых тем не начинает.
  const talking = useRef(false);
  talking.current = !!(open || tour || bubble);
  const start = () => {
    speak(null);
    setOpen(false);
    guide(tours[kind] || tours.other);
  };
  // Кто угодно на странице может попросить его отозваться: utils/buddy.js.
  useEffect(() => {
    const hear = (e) => {
      sleep(false);
      speak(e.detail);
    };
    addEventListener("atlas-buddy", hear);
    return () => {
      removeEventListener("atlas-buddy", hear);
      clearTimeout(timer.current);
    };
  }, []);
  // Знакомство, приветствие раз в день и одна подсказка на раздел. Чаще не отвлекает.
  useEffect(() => {
    setOpen(false);
    guide(null);
    speak(null);
    const wait = setTimeout(() => {
      if (talking.current) return;
      const today = localDay(),
        seen = buddy.seen || {};
      if (!buddy.met) {
        setBuddy((old) => ({ ...old, met: true, day: today }));
        return speak(
          {
            mood: "hi",
            text:
              tr("Привет! Я Атлик.") +
              " " +
              tr(
                wishes[season.holiday] ||
                  "Помогу найти нужное и покажу, где что лежит.",
              ),
            actions: [[tr("Покажи сайт"), start]],
          },
          20000,
        );
      }
      if (buddy.day !== today) {
        setBuddy((old) => ({ ...old, day: today }));
        return speak({
          mood: "hi",
          text:
            (season.holiday
              ? tr(wishes[season.holiday])
              : tr("С возвращением!") +
                " " +
                (season.on ? tr(hello[season.season]) : "")) +
            (words.due
              ? " " + tr("Пора повторить карточки:") + " " + words.due + "."
              : ""),
          actions: words.due ? [[tr("Повторить"), "#/trainer"]] : null,
        });
      }
      if (tips[kind] && !seen[kind]) {
        setBuddy((old) => ({ ...old, seen: { ...old.seen, [kind]: 1 } }));
        speak({
          mood: "",
          text: tips[kind],
          actions: tours[kind] ? [["Покажи, что здесь", start]] : null,
        });
      }
    }, 1800);
    return () => clearTimeout(wait);
  }, [kind]);
  // Радуется вместе с учеником.
  const before = useRef([words.count, done.length]);
  useEffect(() => {
    const [w, d] = before.current;
    before.current = [words.count, done.length];
    if (words.count > w)
      speak({
        mood: "joy",
        text:
          words.count % 10
            ? "Отлично, запомнили! Всего выучено: " + words.count + "."
            : "Ого, уже " + words.count + "! Так держать.",
      });
    else if (done.length > d)
      speak({
        mood: "joy",
        text: "Задание решено! Хотите следующее?",
        actions: [["К заданиям", "#/practice"]],
      });
  }, [words.count, done.length]);
  // Глаза следят за курсором. Полторы минуты тишины, и он засыпает.
  useEffect(() => {
    let nap,
      frame = 0;
    const awake = (e) => {
      clearTimeout(nap);
      nap = setTimeout(() => sleep(true), 90000);
      sleep(false);
      if (!("clientX" in e) || frame) return;
      const { clientX: x, clientY: y } = e;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = face.current?.getBoundingClientRect();
        if (!box) return;
        const dx = x - box.left - box.width / 2,
          dy = y - box.top - box.height * 0.38,
          far = Math.hypot(dx, dy) || 1,
          step = Math.min(3, far / 40);
        face.current.style.setProperty("--lx", (dx / far) * step + "px");
        face.current.style.setProperty("--ly", (dy / far) * step + "px");
      });
    };
    awake({});
    addEventListener("pointermove", awake, { passive: true });
    addEventListener("keydown", awake);
    return () => {
      clearTimeout(nap);
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", awake);
      removeEventListener("keydown", awake);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (
        e.type === "keydown"
          ? e.key === "Escape"
          : !root.current.contains(e.target)
      ) {
        setOpen(false);
        if (e.type === "keydown") face.current.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  const mood = tour
    ? "hi"
    : open
      ? "think"
      : (bubble?.mood ?? (asleep ? "sleep" : ""));
  const look = season.holiday || season.season;
  return (
    <>
      <aside
        ref={root}
        className={
          "buddy" +
          (buddy.left ? " left" : "") +
          // Там, где работают с кодом, он только выглядывает снизу.
          (["play", "task", "project", "games"].includes(page) &&
          !open &&
          !bubble
            ? " peeping"
            : "") +
          (tour ? " busy" : "")
        }
        aria-label="Помощник Атлик"
      >
        {open && (
          <Suspense fallback={null}>
            <Panel
              start={start}
              close={() => setOpen(false)}
              speak={(x) => {
                setOpen(false);
                speak(x);
              }}
              place={seasons[season.season]}
            />
          </Suspense>
        )}
        <div className="buddy-say" role="status">
          {bubble && !open && !tour && (
            <div className="bubble panel">
              <p>{bubble.text}</p>
              {bubble.actions && (
                <div className="row">
                  {bubble.actions.map(([label, act]) =>
                    typeof act === "string" ? (
                      <a
                        className="chip"
                        key={label}
                        href={act}
                        onClick={() => speak(null)}
                      >
                        {label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="chip"
                        key={label}
                        onClick={() => {
                          speak(null);
                          act();
                        }}
                      >
                        {label}
                      </button>
                    ),
                  )}
                </div>
              )}
              <button
                type="button"
                className="icon"
                aria-label="Закрыть подсказку"
                onClick={() => speak(null)}
              >
                <X />
              </button>
            </div>
          )}
        </div>
        <button
          ref={face}
          type="button"
          className="buddy-face"
          aria-expanded={open}
          aria-label="Позвать помощника"
          title="Атлик поможет"
          onClick={() => {
            speak(null);
            setOpen(!open);
          }}
        >
          <Figure look={look} mood={mood} />
        </button>
      </aside>
      {tour && (
        <Suspense fallback={null}>
          <Tour
            steps={tour}
            look={look}
            end={(all) => {
              guide(null);
              if (all)
                speak(
                  {
                    mood: "joy",
                    text: "Вот и всё! Если что, нажмите на меня.",
                  },
                  6000,
                );
            }}
          />
        </Suspense>
      )}
    </>
  );
}
