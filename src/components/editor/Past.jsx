import { useEffect, useRef, useState } from "react";
import { History, Pause, Play } from "lucide-react";
import { calm } from "../../utils/motion.js";
// Запоминает страницу после каждой паузы в работе. Хранится до закрытия вкладки.
export function usePast(text) {
  const [steps, set] = useState(() => [{ text, at: Date.now() }]);
  useEffect(() => {
    const timer = setTimeout(
      () =>
        set((old) =>
          old.at(-1).text.every((x, i) => x === text[i])
            ? old
            : [...old, { text, at: Date.now() }].slice(-80),
        ),
      700,
    );
    return () => clearTimeout(timer);
  }, [text]);
  return steps;
}
const time = (at) =>
  new Date(at).toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" });
export function Past({ steps, at, show, restore }) {
  const now = at ?? steps.length - 1,
    [playing, play] = useState(false);
  const latest = useRef();
  latest.current = { now, steps, show };
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => {
        const { now, steps, show } = latest.current;
        if (now >= steps.length - 1) return play(false);
        show(now + 1);
      },
      calm() ? 1200 : Math.max(160, Math.min(700, 6000 / steps.length)),
    );
    return () => clearInterval(timer);
  }, [playing]);
  // Закрыли панель: возвращаемся к настоящей странице.
  useEffect(() => () => latest.current.show(null), []);
  if (steps.length < 2)
    return (
      <p className="side-note">
        Меняйте код, и здесь появится история. Её можно будет прокрутить назад и
        посмотреть, как страница собиралась.
      </p>
    );
  return (
    <div className="past">
      <div className="past-line">
        <button
          type="button"
          className="icon"
          aria-label={playing ? "Остановить" : "Показать с начала"}
          title={playing ? "Остановить" : "Показать с начала"}
          onClick={() => {
            if (!playing) show(0);
            play(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <input
          type="range"
          aria-label="Шаг истории"
          min="0"
          max={steps.length - 1}
          value={now}
          onChange={(e) => {
            play(false);
            show(+e.target.value);
          }}
        />
      </div>
      <p className="side-note" role="status">
        Шаг {now + 1} из {steps.length}, {time(steps[now].at)}
      </p>
      <button
        type="button"
        className="btn"
        disabled={now === steps.length - 1}
        onClick={() => restore(steps[now].text)}
      >
        <History />
        Вернуться к этому шагу
      </button>
    </div>
  );
}
