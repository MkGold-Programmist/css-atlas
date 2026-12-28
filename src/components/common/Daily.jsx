import { CalendarHeart, Flame, Check, ArrowRight } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { bonus } from "../../hooks/useJourney";
import { taskURL } from "../../utils/routes";
export function Daily() {
  const {
    journey: { daily, streak, claimed, today, days },
  } = useApp();
  return (
    <section className="panel daily">
      <div className="daily-name">
        <span className="medal">
          <CalendarHeart />
        </span>
        <div>
          <small>Задание дня · +{bonus} XP</small>
          <h3>{daily.title}</h3>
        </div>
      </div>
      <div className="week">
        <small>
          <Flame /> Серия в днях · {streak}
        </small>
        <div>
          {Array.from({ length: 7 }, (_, i) => {
            const day = today - 6 + i,
              date = new Date(day * 86400000);
            return (
              <span
                key={day}
                title={date.toLocaleDateString("ru", { timeZone: "UTC" })}
                className={days.includes(day) ? "won" : i === 6 ? "now" : ""}
              >
                {days.includes(day) ? (
                  <Check aria-label="Выполнено" />
                ) : (
                  date.toLocaleDateString("ru", {
                    weekday: "short",
                    timeZone: "UTC",
                  })
                )}
              </span>
            );
          })}
        </div>
      </div>
      {claimed ? (
        <a className="chip" href="#/awards">
          <Check /> Бонус получен
        </a>
      ) : (
        <a className="btn primary" href={taskURL(daily) + "?daily=1"}>
          Решить <ArrowRight />
        </a>
      )}
    </section>
  );
}
