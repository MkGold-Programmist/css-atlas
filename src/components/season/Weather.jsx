import { useEffect, useRef } from "react";
import { calm } from "../../utils/motion.js";

const TAU = Math.PI * 2;
function sprite(size, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.translate(size / 2, size / 2);
  draw(g, size / 2);
  return c;
}
const dot = (color) => (g, r) => {
  const fill = g.createRadialGradient(0, 0, 0, 0, 0, r);
  fill.addColorStop(0, color);
  fill.addColorStop(0.45, color);
  fill.addColorStop(1, color + "00");
  g.fillStyle = fill;
  g.fillRect(-r, -r, r * 2, r * 2);
};
const flake = (color) => (g, r) => {
  g.strokeStyle = color;
  g.lineWidth = r * 0.11;
  g.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    g.rotate(TAU / 6);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, r * 0.88);
    for (const at of [0.42, 0.66]) {
      g.moveTo(0, r * at);
      g.lineTo(r * 0.2, r * (at + 0.19));
      g.moveTo(0, r * at);
      g.lineTo(-r * 0.2, r * (at + 0.19));
    }
    g.stroke();
  }
};
const petal = (from, to) => (g, r) => {
  const fill = g.createLinearGradient(0, -r, 0, r);
  fill.addColorStop(0, from);
  fill.addColorStop(1, to);
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(0, r * 0.9);
  g.bezierCurveTo(-r, r * 0.3, -r * 0.7, -r * 0.8, -r * 0.16, -r * 0.84);
  g.lineTo(0, -r * 0.62);
  g.lineTo(r * 0.16, -r * 0.84);
  g.bezierCurveTo(r * 0.7, -r * 0.8, r, r * 0.3, 0, r * 0.9);
  g.fill();
};
const leaf = (color, vein) => (g, r) => {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, -r * 0.92);
  g.bezierCurveTo(r * 0.85, -r * 0.4, r * 0.62, r * 0.45, 0, r * 0.66);
  g.bezierCurveTo(-r * 0.62, r * 0.45, -r * 0.85, -r * 0.4, 0, -r * 0.92);
  g.fill();
  g.strokeStyle = vein;
  g.lineWidth = r * 0.08;
  g.beginPath();
  g.moveTo(0, -r * 0.66);
  g.lineTo(0, r * 0.95);
  for (const y of [-0.3, 0, 0.3]) {
    g.moveTo(0, r * y);
    g.lineTo(r * 0.34, r * (y - 0.2));
    g.moveTo(0, r * y);
    g.lineTo(-r * 0.34, r * (y - 0.2));
  }
  g.stroke();
};
const fluff = (color) => (g, r) => {
  g.strokeStyle = color;
  g.lineWidth = r * 0.07;
  g.beginPath();
  for (let i = -4; i <= 4; i++) {
    g.moveTo(0, 0);
    g.lineTo(Math.sin(i * 0.3) * r * 0.85, -Math.cos(i * 0.3) * r * 0.85);
  }
  g.moveTo(0, 0);
  g.lineTo(0, r * 0.7);
  g.stroke();
  g.fillStyle = color;
  g.fillRect(-r * 0.09, r * 0.55, r * 0.18, r * 0.35);
};
// Картинки рисуются один раз, потом только переносятся на экран.
const kinds = {
  winter: (light) => {
    const c = light ? "#a5c1e8" : "#ffffff";
    return {
      art: [sprite(24, dot(c)), sprite(24, dot(c)), sprite(40, flake(c))],
      size: [4, 15],
      fall: [26, 62],
      sway: 18,
      spin: 0.5,
      many: 70,
    };
  },
  spring: () => ({
    art: [
      sprite(40, petal("#ffe3f0", "#f58fc0")),
      sprite(40, petal("#ffd0e4", "#ef72ad")),
      sprite(40, petal("#fff2f8", "#f9b3d4")),
    ],
    size: [11, 20],
    fall: [24, 46],
    sway: 46,
    spin: 1.5,
    many: 38,
  }),
  summer: (light) =>
    light
      ? {
          art: [sprite(48, fluff("#a58d5c"))],
          size: [15, 25],
          fall: [-9, 14],
          sway: 52,
          spin: 0.25,
          drift: 15,
          many: 20,
        }
      : {
          art: [sprite(48, dot("#ffe27a")), sprite(48, dot("#c8ff9a"))],
          size: [9, 19],
          fall: [-9, 9],
          sway: 44,
          spin: 0,
          glow: true,
          many: 30,
        },
  autumn: () => ({
    art: [
      sprite(44, leaf("#f2a23c", "#b56a17")),
      sprite(44, leaf("#e0662f", "#98380f")),
      sprite(44, leaf("#d9b53b", "#967618")),
      sprite(44, leaf("#a9562b", "#6b3010")),
    ],
    size: [15, 27],
    fall: [32, 62],
    sway: 62,
    spin: 1.7,
    many: 32,
  }),
};
const between = (a, b) => a + Math.random() * (b - a);

// Погода поверх страницы. quiet: на рабочих страницах над текстом почти ничего не летит.
export function Weather({ season, light, quiet }) {
  const ref = useRef(),
    calmly = useRef(quiet);
  calmly.current = quiet;
  useEffect(() => {
    if (calm()) return;
    const canvas = ref.current,
      g = canvas.getContext("2d"),
      kind = kinds[season](light);
    let w, h, floor, column, items, drift, frame, last, slow;
    let gust = 0,
      pointer = null,
      scrolled = scrollY;
    const step = 7;
    const make = (fresh) => {
      const depth = Math.random();
      return {
        x: between(-40, w + 40),
        y: fresh ? between(-60, -20) : between(-20, h),
        depth,
        size: kind.size[0] + depth ** 2 * (kind.size[1] - kind.size[0]),
        fall: between(...kind.fall) * (0.6 + depth * 0.7),
        phase: between(0, TAU),
        turn: between(0, TAU),
        art: kind.art[Math.floor(Math.random() * kind.art.length)],
        rest: 0,
      };
    };
    function measure() {
      // Снежинки мягкие, поэтому чёткость выше обычной им не нужна, а рисовать её дорого.
      const ratio = 1;
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      // На телефоне снизу меню: снег ложится на него.
      const nav = document.querySelector("header nav");
      floor =
        nav && getComputedStyle(nav).position === "fixed"
          ? nav.getBoundingClientRect().top
          : h;
      const main = document.querySelector("main").getBoundingClientRect();
      column = [main.left - 8, main.right + 8];
      const many = Math.round(kind.many * Math.min(1, Math.max(0.4, w / 1400)));
      items = Array.from({ length: many }, () => make());
      const old = drift;
      drift =
        season === "winter"
          ? Float32Array.from(
              { length: Math.ceil(w / step) + 2 },
              (_, i) =>
                old?.[i] ?? 5 + 3 * Math.sin(i / 9) + 2 * Math.sin(i / 4),
            )
          : null;
    }
    // Сугроб внизу окна растёт, а курсор или палец его разгребает.
    function snow(dt) {
      if (pointer && pointer.y > floor - 46) {
        const at = pointer.x / step;
        for (
          let i = Math.max(0, Math.floor(at - 7));
          i < at + 7 && i < drift.length;
          i++
        ) {
          const near = 1 - Math.abs(i - at) / 7;
          if (near > 0) drift[i] *= 1 - near * Math.min(1, dt * 9);
        }
      }
      // Снег осыпается туда, где ниже, поэтому ямы зарастают плавно.
      for (let i = 1; i < drift.length - 1; i++)
        drift[i] +=
          ((drift[i - 1] + drift[i + 1]) / 2 - drift[i]) *
          Math.min(1, dt * 0.5);
      g.beginPath();
      g.moveTo(0, floor + 2);
      drift.forEach((y, i) => g.lineTo(i * step, floor - y));
      g.lineTo(w, floor + 2);
      g.globalAlpha = 0.94;
      g.fillStyle = light ? "#dbe7f7" : "#eef4ff";
      g.fill();
    }
    function draw(time) {
      frame = requestAnimationFrame(draw);
      // Тридцати кадров погоде хватает, остальное время достаётся странице.
      if (last && time - last < 30) return;
      const dt = Math.min(0.05, (time - (last || time)) / 1000);
      // Устройству тяжело: оставляем половину частиц.
      slow = (slow || 0) * 0.97 + (time - (last || time)) * 0.03;
      last = time;
      if (slow > 50 && items.length > 10) {
        items.length = Math.ceil(items.length / 2);
        slow = 0;
      }
      g.clearRect(0, 0, w, h);
      gust *= 1 - dt * 1.6;
      const moved = scrollY - scrolled;
      scrolled = scrollY;
      for (const p of items) {
        if (p.rest) {
          p.rest -= dt;
          if (p.rest <= 0) Object.assign(p, make(true));
        } else {
          p.phase += dt * (0.7 + p.depth * 0.6);
          p.x +=
            (Math.cos(p.phase) * kind.sway +
              gust * (0.4 + p.depth) +
              (kind.drift || 0)) *
            dt;
          p.y += p.fall * dt - moved * 0.12 * p.depth;
          p.turn += kind.spin * dt * Math.sin(p.phase * 0.7);
          const ground =
            floor -
            (drift
              ? drift[
                  Math.max(
                    0,
                    Math.min(drift.length - 1, Math.round(p.x / step)),
                  )
                ]
              : p.size * 0.35);
          if (p.fall > 0 && p.y > ground && kind.fall[0] > 0) {
            if (drift) {
              const at = Math.round(p.x / step);
              if (at > 0 && at < drift.length - 1 && drift[at] < 24)
                drift[at] += 0.5 + p.depth;
              Object.assign(p, make(true));
            } else {
              // Лист и лепесток немного лежат, потом исчезают.
              p.y = ground;
              p.rest = between(3, 9);
            }
          }
          if (p.y > h + 60) p.y = -40;
          if (p.y < -70) p.y = h + 30;
          if (p.x > w + 50) p.x = -40;
          if (p.x < -50) p.x = w + 40;
        }
        let alpha = 0.45 + p.depth * 0.5;
        if (kind.glow) alpha *= 0.5 + 0.5 * Math.sin(p.phase * 2.3);
        if (p.rest && p.rest < 1.5) alpha *= p.rest / 1.5;
        if (calmly.current && !p.rest && p.x > column[0] && p.x < column[1])
          alpha *= 0.1;
        if (alpha < 0.03) continue;
        g.globalAlpha = alpha;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.turn);
        // Лепесток кувыркается: ширина меняется, будто он поворачивается к нам ребром.
        if (kind.spin > 1)
          g.scale(0.45 + 0.55 * Math.abs(Math.cos(p.phase)), 1);
        g.drawImage(p.art, -p.size / 2, -p.size / 2, p.size, p.size);
        g.restore();
      }
      if (drift) snow(dt);
      g.globalAlpha = 1;
    }
    const start = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    const move = (e) => {
      if (pointer)
        gust = Math.max(
          -170,
          Math.min(170, gust + (e.clientX - pointer.x) * 0.35),
        );
      pointer = { x: e.clientX, y: e.clientY };
    };
    const leave = () => (pointer = null);
    measure();
    start();
    let timer;
    const resize = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 120);
    };
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", start);
    };
  }, [season, light]);
  return (
    <canvas
      ref={ref}
      className="weather"
      data-season={season}
      aria-hidden="true"
    />
  );
}
