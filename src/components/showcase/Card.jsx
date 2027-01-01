import { ArrowUpRight } from "lucide-react";
import { showcaseURL } from "../../data/showcase.js";
import { Live } from "./Live.jsx";

// Страницы и прокрутку в карточке не трогаем: иначе палец застревал бы внутри примера.
const locked = (x) => x.page || x.cat === "Прокрутка";
export function Card({ x, i = 0 }) {
  return (
    <article
      className={"show-card" + (x.page ? " wide" : "")}
      style={{ "--i": i % 6 }}
      data-card={"show-" + x.id}
    >
      <div className="show-stage" inert={locked(x)}>
        <Live x={x} fit />
      </div>
      <a href={showcaseURL(x)} className={locked(x) ? "cover" : ""}>
        <span>
          <small>{x.cat}</small>
          <h3>{x.title}</h3>
        </span>
        <ArrowUpRight />
      </a>
    </article>
  );
}
