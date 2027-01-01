import { useEffect, useRef } from "react";
import { calm } from "../../utils/motion.js";
import { Spring } from "./rig.js";
// Полёт робота к элементу страницы. goal() каждый кадр отвечает: { x, y, aim }.
// x, y — левый верхний угол робота, aim — куда показать рукой.
export function useFlight(node, goal, from) {
  const drive = useRef({ tilt: 0, boost: 0, aim: null });
  const ask = useRef(goal);
  ask.current = goal;
  useEffect(() => {
    const el = node.current;
    const first = ask.current() || { x: 0, y: 0 };
    const start = from || first;
    const x = new Spring(start.x, 46, 10.5),
      y = new Spring(start.y, 46, 10.5);
    let frame,
      last = performance.now();
    (function step() {
      frame = requestAnimationFrame(step);
      const now = performance.now(),
        dt = (now - last) / 1000;
      last = now;
      const to = ask.current();
      if (!to) return;
      if (calm()) {
        el.style.transform = `translate(${to.x}px, ${to.y}px)`;
        drive.current.aim = to.aim;
        return;
      }
      const far = Math.hypot(to.x - x.x, to.y - y.x);
      x.to(to.x, dt);
      y.to(to.y, dt);
      const speed = Math.hypot(x.v, y.v);
      // Летит дугой: чем быстрее, тем выше приподнимается.
      const arc = Math.min(46, speed * 0.05);
      el.style.transform = `translate(${x.x.toFixed(1)}px, ${(y.x - arc).toFixed(1)}px)`;
      drive.current.tilt = Math.max(-28, Math.min(28, x.v * 0.045));
      drive.current.boost = Math.min(1.3, speed / 520);
      // Рукой показывает, только когда почти прилетел.
      drive.current.aim = speed < 130 || far < 40 ? to.aim : null;
    })();
    return () => cancelAnimationFrame(frame);
  }, []);
  return drive;
}
// Где встать рядом с рамкой: справа, слева, сверху или снизу, где есть место.
export function beside(box, size, busy) {
  const w = size,
    h = size * 1.12,
    gap = 14;
  const spots = [
    [box.right + gap, box.top + box.height / 2 - h / 2],
    [box.left - gap - w, box.top + box.height / 2 - h / 2],
    [box.right - w, box.top - gap - h],
    [box.right - w, box.bottom + gap],
    [innerWidth - w - 8, box.top + 8],
  ].map(([x, y]) => [
    Math.max(6, Math.min(innerWidth - w - 6, x)),
    Math.max(6, Math.min(innerHeight - h - 6, y)),
  ]);
  const cross = (x, y, b) =>
    Math.max(0, Math.min(x + w, b.right) - Math.max(x, b.left)) *
    Math.max(0, Math.min(y + h, b.bottom) - Math.max(y, b.top));
  const cost = ([x, y]) =>
    cross(x, y, box) + (busy ? cross(x, y, busy) * 3 : 0);
  const [x, y] = spots.reduce((a, b) => (cost(b) < cost(a) - 1 ? b : a));
  // Ближайшая к роботу точка рамки: туда и тянется рука.
  const cx = x + w / 2,
    cy = y + h * 0.53;
  const px = Math.max(box.left, Math.min(box.right, cx)),
    py = Math.max(box.top, Math.min(box.bottom, cy));
  const inside = px === cx && py === cy;
  return {
    x,
    y,
    aim: inside
      ? { x: box.left + box.width / 2 - cx || -1, y: box.top - cy || -1 }
      : { x: px - cx, y: py - cy },
  };
}
