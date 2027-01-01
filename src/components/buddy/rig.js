import { calm } from "../../utils/motion.js";
// Куда смотреть: один слушатель на всех роботов страницы.
const pointer = { x: 0, y: 0, at: 0 };
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  const see = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.at = performance.now();
  };
  addEventListener("pointermove", see, { passive: true });
  addEventListener("pointerdown", see, { passive: true });
}
// Пружина: каждая часть тела тянется к своей цели и немного проскакивает её.
export class Spring {
  constructor(x = 0, stiff = 120, damp = 14) {
    Object.assign(this, { x, v: 0, stiff, damp });
  }
  to(goal, dt) {
    // Мелкими шагами, чтобы после паузы пружина не взорвалась.
    for (let left = Math.min(dt, 0.1); left > 0; left -= 0.016) {
      const h = Math.min(left, 0.016);
      this.v += ((goal - this.x) * this.stiff - this.v * this.damp) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}
const limit = (v, m) => Math.max(-m, Math.min(m, v));
// Позы рук: [x, y, поворот] для левой и правой.
function hands(mood, t, drive) {
  const sway = Math.sin(t * 1.9) * 3,
    back = Math.sin(t * 1.9 + 1.4) * 3;
  const rest = [
    [41, 162 + sway, 8],
    [159, 162 + back, -8],
  ];
  const aim = drive?.aim;
  if (mood === "point" && aim) {
    const a = Math.atan2(aim.y, aim.x),
      reach = 82 + Math.sin(t * 5) * 5;
    return [
      rest[0],
      [
        // Когда показывает вверх или вниз, рука идёт сбоку и не закрывает лицо.
        100 + Math.cos(a) * reach + (1 - Math.abs(Math.cos(a))) * 74,
        118 + Math.sin(a) * reach,
        (a * 180) / Math.PI + 90,
      ],
    ];
  }
  if (drive?.boost > 0.35)
    return [
      [38 - drive.boost * 6, 172, 24],
      [162 + drive.boost * 6, 172, -24],
    ];
  return (
    {
      hi: [rest[0], [172, 76, 14 + Math.sin(t * 9) * 24]],
      joy: [
        [22, 70 + Math.sin(t * 11) * 8, -18],
        [178, 70 + Math.cos(t * 11) * 8, 18],
      ],
      think: [
        [66, 166, 30],
        [134, 122 + Math.sin(t * 2.5) * 2, -34],
      ],
      wow: [
        [44, 112, -28],
        [156, 112, 28],
      ],
      sleep: [
        [70, 168, 26],
        [130, 168, -26],
      ],
    }[mood] || rest
  );
}
// Оживляет рисунок. Возвращает функцию, которая всё останавливает.
export function bring(svg, feel, drive) {
  const part = {};
  svg.querySelectorAll("[data-part]").forEach((el) => {
    part[el.dataset.part] = el;
  });
  const put = (name, value) => part[name]?.setAttribute("transform", value);
  const yaw = new Spring(0, 70, 13),
    pitch = new Spring(0, 70, 13),
    tilt = new Spring(0, 90, 11),
    drag = new Spring(0, 60, 8),
    lift = new Spring(0, 60, 9),
    ears = new Spring(0, 140, 9),
    flame = new Spring(1, 90, 12);
  const [[lx, ly], [rx, ry]] = hands(feel.current, 0);
  const arm = [
    [new Spring(lx, 95, 11), new Spring(ly, 95, 11), new Spring(0, 120, 12)],
    [new Spring(rx, 95, 11), new Spring(ry, 95, 11), new Spring(0, 120, 12)],
  ];
  let frame,
    last = performance.now(),
    blink = last + 1800,
    wander = [0, 0],
    nextLook = 0,
    box = null,
    boxAt = 0,
    skip = 0;
  function draw(now) {
    const t = now / 1000,
      mood = feel.current,
      d = drive?.current,
      dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    // Взгляд: за курсором, а если он давно стоит, то по сторонам.
    if (!box || now - boxAt > 400) {
      box = svg.getBoundingClientRect();
      boxAt = now;
    }
    let gx, gy;
    if (d?.aim) {
      const far = Math.hypot(d.aim.x, d.aim.y) || 1;
      gx = d.aim.x / far;
      gy = d.aim.y / far;
    } else if (now - pointer.at < 3500 && pointer.at) {
      gx = limit((pointer.x - box.left - box.width / 2) / 260, 1);
      gy = limit((pointer.y - box.top - box.height * 0.35) / 260, 1);
    } else {
      if (now > nextLook) {
        wander =
          Math.random() < 0.4
            ? [0, 0]
            : [Math.random() * 1.5 - 0.75, Math.random() * 0.9 - 0.4];
        nextLook = now + 1600 + Math.random() * 2600;
      }
      [gx, gy] = wander;
    }
    if (mood === "sleep") [gx, gy] = [0, 0.5];
    if (mood === "think") [gx, gy] = [0.5, -0.8];
    if (mood === "joy") gy = -0.3;
    const a = yaw.to(gx, dt),
      b = pitch.to(gy, dt),
      lean = tilt.to(d?.tilt || 0, dt),
      late = drag.to(d?.tilt || 0, dt);
    const hop = mood === "joy" ? -Math.abs(Math.sin(t * 7)) * 13 : 0;
    const high = lift.to(mood === "sleep" ? 9 : 0, dt);
    const bob = Math.sin(t * 1.9) * (mood === "sleep" ? 2 : 4) + high + hop;
    put(
      "whole",
      `translate(0 ${bob.toFixed(2)}) rotate(${lean.toFixed(2)} 100 120)`,
    );
    put(
      "body",
      `translate(${(-a * 2.5).toFixed(2)} 0) rotate(${((late - lean) * 0.8 - a * 2).toFixed(2)} 100 124)`,
    );
    put(
      "head",
      `translate(${(a * 5).toFixed(2)} ${(b * 3.5).toFixed(2)}) rotate(${(a * 4 + (lean - late) * 0.5 + (mood === "think" ? 7 : 0)).toFixed(2)} 100 122)`,
    );
    put("face", `translate(${(a * 8).toFixed(2)} ${(b * 5).toFixed(2)})`);
    put("eyes", `translate(${(a * 5).toFixed(2)} ${(b * 3.5).toFixed(2)})`);
    // Дальняя сторона головы уходит, ближняя показывается больше: получается поворот.
    put("podL", `translate(${(-a * 5).toFixed(2)} 0)`);
    put("podR", `translate(${(-a * 5).toFixed(2)} 0)`);
    const fold = ears.to(
      mood === "sleep" ? 34 : mood === "joy" || mood === "wow" ? -12 : b * 9,
      dt,
    );
    const twitch = Math.sin(t * 0.7) > 0.985 ? Math.sin(t * 60) * 5 : 0;
    put("earL", `rotate(${(-fold + twitch - a * 5).toFixed(2)} 0 18)`);
    put("earR", `rotate(${(-fold + a * 5).toFixed(2)} 0 18)`);
    hands(mood, t, d).forEach(([x, y, r], i) => {
      const [sx, sy, sr] = arm[i];
      put(
        i ? "handR" : "handL",
        `translate(${sx.to(x, dt).toFixed(2)} ${sy.to(y, dt).toFixed(2)}) rotate(${sr.to(r, dt).toFixed(2)})`,
      );
    });
    const power =
      flame.to(mood === "sleep" ? 0.35 : 0.8 + (d?.boost || 0) * 1.1, dt) +
      Math.sin(t * 31) * 0.05;
    put(
      "jet",
      `translate(100 184) scale(${(0.8 + power * 0.2).toFixed(3)} ${power.toFixed(3)}) translate(-100 -184)`,
    );
    if (now > blink + 150) blink = now + 1900 + Math.random() * 3800;
    const shut =
      now > blink && mood !== "sleep" ? Math.abs((now - blink) / 75 - 1) : 1;
    put(
      "lids",
      `translate(0 78) scale(1 ${Math.max(0.08, shut).toFixed(2)}) translate(0 -78)`,
    );
  }
  if (calm()) {
    // Меньше движения: одна готовая поза, которая меняется вместе с настроением.
    const pose = () => {
      last = performance.now() - 100;
      for (let i = 0; i < 40; i++) draw(last + 100);
    };
    pose();
    const watch = new MutationObserver(pose);
    watch.observe(svg, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }
  listen();
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    const d = drive?.current;
    // В покое хватает 30 кадров, во сне 15. В полёте рисуем каждый.
    const every = d?.boost || d?.tilt ? 1 : feel.current === "sleep" ? 4 : 2;
    if (++skip % every || document.hidden) return;
    draw(now);
  };
  frame = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(frame);
}
