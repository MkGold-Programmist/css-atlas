import { flushSync } from "react-dom";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { seasons } from "../../utils/season.js";
import { tips, tours } from "../../data/tours.js";
import { localDay } from "../../hooks/useJourney.js";
import { tr } from "../../utils/lang.js";
import { Figure } from "./Figure.jsx";
import { Spring } from "./rig.js";
import { calm } from "../../utils/motion.js";

const Panel = lazy(() => import("./Panel.jsx"));
const Tour = lazy(() => import("./Tour.jsx"));
const Xray = lazy(() => import("./Xray.jsx"));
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
    [xray, scan] = useState(false),
    [tucked, tuck] = useState(false),
    [asleep, sleep] = useState(false);
  const root = useRef(),
    face = useRef(),
    timer = useRef(),
    drive = useRef({ tilt: 0, boost: 0, aim: null }),
    home = useRef(null);
  function speak(next, time = 11000) {
    clearTimeout(timer.current);
    show(next);
    if (next) timer.current = setTimeout(() => show(null), time);
  }
  // Пока идёт разговор или экскурсия, сам он новых тем не начинает.
  const talking = useRef(false);
  talking.current = !!(open || tour || xray || bubble);
  // В полёт он отправляется со своего места в углу.
  const launch = () => {
    const box = face.current.getBoundingClientRect();
    home.current = { x: box.left, y: box.top };
    speak(null);
    setOpen(false);
  };
  const start = () => {
    launch();
    guide(tours[kind] || tours.other);
  };
  const inspect = () => {
    launch();
    scan(true);
  };
  // Кто угодно на странице может попросить его отозваться: utils/buddy.js.
  useEffect(() => {
    const hear = (e) => {
      sleep(false);
      if (e.detail === "xray") return inspect();
      speak(e.detail, e.detail.time);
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
    scan(false);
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
  // Полторы минуты тишины, и он засыпает.
  useEffect(() => {
    let nap;
    const awake = () => {
      clearTimeout(nap);
      nap = setTimeout(() => sleep(true), 90000);
      sleep(false);
    };
    awake();
    addEventListener("pointermove", awake, { passive: true });
    addEventListener("pointerdown", awake, { passive: true });
    addEventListener("keydown", awake);
    return () => {
      clearTimeout(nap);
      removeEventListener("pointermove", awake);
      removeEventListener("pointerdown", awake);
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
  // На телефоне при прокрутке вниз робот уходит за край, чтобы не закрывать текст.
  useEffect(() => {
    let last = scrollY;
    const slide = () => {
      if (Math.abs(scrollY - last) < 24) return;
      tuck(scrollY > last && scrollY > 160);
      last = scrollY;
    };
    addEventListener("scroll", slide, { passive: true });
    return () => removeEventListener("scroll", slide);
  }, []);
  // Робота можно взять и бросить: он долетит до ближнего нижнего угла.
  const dragged = useRef(false);
  function grab(e) {
    dragged.current = false;
    if (e.button || open) return;
    const node = face.current,
      box = node.getBoundingClientRect(),
      x = new Spring(0, 260, 22),
      y = new Spring(0, 260, 22);
    let goal = [0, 0],
      frame = 0,
      last = 0,
      free = false;
    const paint = () => {
      const now = performance.now(),
        dt = (now - last) / 1000;
      last = now;
      x.to(goal[0], dt);
      y.to(goal[1], dt);
      node.style.translate = x.x.toFixed(1) + "px " + y.x.toFixed(1) + "px";
      drive.current.tilt = Math.max(-34, Math.min(34, x.v * 0.04));
      drive.current.boost = Math.min(1, Math.hypot(x.v, y.v) / 700);
      if (free && Math.hypot(x.x, y.x) < 0.6 && Math.hypot(x.v, y.v) < 8) {
        node.style.translate = "";
        drive.current.tilt = drive.current.boost = 0;
        return;
      }
      frame = requestAnimationFrame(paint);
    };
    const move = (m) => {
      const dx = m.clientX - e.clientX,
        dy = m.clientY - e.clientY;
      if (!dragged.current) {
        if (Math.hypot(dx, dy) < 8) return;
        dragged.current = true;
        speak(null);
        last = performance.now();
        frame = requestAnimationFrame(paint);
      }
      goal = [dx, dy];
    };
    const drop = (m) => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", drop);
      node.removeEventListener("pointercancel", drop);
      document.documentElement.classList.remove("carrying");
      if (!dragged.current) return;
      const left =
        box.left + box.width / 2 + m.clientX - e.clientX < innerWidth / 2;
      if (calm()) {
        cancelAnimationFrame(frame);
        node.style.translate = "";
        setBuddy((old) => ({ ...old, left }));
        return;
      }
      // Угол сменился: сдвиг считаем уже от нового места, на экране робот не прыгает.
      const before = node.getBoundingClientRect().left;
      flushSync(() => setBuddy((old) => ({ ...old, left })));
      x.x += before - node.getBoundingClientRect().left;
      x.stiff = y.stiff = 70;
      x.damp = y.damp = 10;
      goal = [0, 0];
      free = true;
    };
    // Захват сразу: резкое движение уводит палец с робота раньше первого события.
    // Рамки с примерами на это время выключены, иначе они перехватили бы указатель.
    node.setPointerCapture(e.pointerId);
    document.documentElement.classList.add("carrying");
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", drop);
    node.addEventListener("pointercancel", drop);
  }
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
          (tucked && !open && !bubble ? " tucked" : "") +
          (tour || xray ? " busy" : "")
        }
        aria-label="Помощник Атлик"
      >
        {open && (
          <Suspense fallback={null}>
            <Panel
              start={start}
              xray={inspect}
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
          onPointerDown={grab}
          onDragStart={(e) => e.preventDefault()}
          onClick={() => {
            // Конец перетаскивания — не нажатие.
            if (dragged.current) return;
            speak(null);
            setOpen(!open);
          }}
        >
          <Figure look={look} mood={mood} drive={drive} />
        </button>
      </aside>
      {tour && (
        <Suspense fallback={null}>
          <Tour
            steps={tour}
            look={look}
            from={home.current}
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
      {xray && (
        <Suspense fallback={null}>
          <Xray look={look} from={home.current} end={() => scan(false)} />
        </Suspense>
      )}
    </>
  );
}
