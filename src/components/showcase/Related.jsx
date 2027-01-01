import { ArrowRight } from "lucide-react";
import { related } from "../../data/showcase.js";
import { Card } from "./Card.jsx";

// «Вживую»: где это свойство или тег работает в современных элементах.
export function Related({ property, tag }) {
  const list = related({ property, tag });
  if (!list.length) return null;
  const name = property || "<" + tag + ">";
  return (
    <section className="related">
      <div className="related-head">
        <h2>
          <code>{name}</code> вживую
        </h2>
        <a className="crumb" href="#/showcase">
          Вся витрина
          <ArrowRight />
        </a>
      </div>
      <p>Эти элементы работают на нём. Откройте любой и заберите код.</p>
      <div className="show-grid three">
        {list.map((x, i) => (
          <Card x={x} key={x.id} i={i} />
        ))}
      </div>
    </section>
  );
}
