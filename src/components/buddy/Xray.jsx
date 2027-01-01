import { useEffect, useRef, useState } from "react";
import { ArrowRight, ScanLine, X } from "lucide-react";
import { tagByName, tagURL } from "../../data/htmlTags.js";
import { byName } from "../../data/catalog.js";
import { articleURL } from "../../utils/routes.js";
import { Figure } from "./Figure.jsx";
import { beside, useFlight } from "./flight.js";

const px = (v) => parseFloat(v) || 0;
const clear = (c) => /^rgba\(.*, 0\)$|^transparent$/.test(c);
// Что стоит рассказать об элементе: только то, что правда влияет на его вид.
function facts(el) {
  const s = getComputedStyle(el),
    box = el.getBoundingClientRect(),
    out = [];
  const add = (name, value, swatch) =>
    byName(name) && out.push({ name, value, swatch });
  add("display", s.display);
  if (/flex|grid/.test(s.display)) {
    if (px(s.columnGap)) add("gap", s.columnGap);
    if (s.display.includes("grid"))
      add(
        "grid-template-columns",
        s.gridTemplateColumns
          .split(" ")
          .map((x) => Math.round(px(x)) + "px")
          .join(" "),
      );
    else if (s.justifyContent !== "normal")
      add("justify-content", s.justifyContent);
  }
  if (s.position !== "static") add("position", s.position);
  if (el.textContent.trim()) {
    add("font-size", Math.round(px(s.fontSize) * 10) / 10 + "px");
    add("font-weight", s.fontWeight);
    add("color", s.color, s.color);
  }
  if (!clear(s.backgroundColor))
    add("background-color", s.backgroundColor, s.backgroundColor);
  if (s.backgroundImage !== "none")
    add(
      "background-image",
      s.backgroundImage.startsWith("url")
        ? "картинка"
        : s.backgroundImage.split("(")[0] + "()",
      s.backgroundImage.startsWith("url") ? "" : s.backgroundImage,
    );
  const sides = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft];
  if (sides.some(px))
    add(
      "padding",
      [...new Set(sides)].length === 1 ? sides[0] : sides.join(" "),
    );
  if (px(s.borderTopWidth))
    add("border", s.borderTopWidth + " " + s.borderTopStyle, s.borderTopColor);
  if (px(s.borderTopLeftRadius)) add("border-radius", s.borderTopLeftRadius);
  if (s.boxShadow !== "none") add("box-shadow", "есть тень");
  if (s.animationName !== "none") add("animation", s.animationName);
  else if (px(s.transitionDuration))
    add("transition", s.transitionDuration.split(",")[0]);
  return {
    list: out.slice(0, 9),
    size: [box.width, box.height].map(Math.round),
  };
}
// «Рентген»: наведите или коснитесь, и робот расскажет, из чего сделан этот кусочек сайта.
export default function Xray({ look, end, from }) {
  const [over, hover] = useState(null),
    [held, hold] = useState(null);
  const robot = useRef(),
    card = useRef(),
    frame = useRef(),
    layer = useRef();
  const size = innerWidth < 741 ? 78 : 104;
  const target = held || over;
  const now = useRef();
  now.current = target;
  const drive = useFlight(
    robot,
    () => {
      const el = now.current;
      if (!el?.isConnected)
        return {
          x: innerWidth / 2 - size / 2,
          y: innerHeight * 0.3,
          aim: null,
        };
      const r = el.getBoundingClientRect();
      const box = {
        left: Math.max(4, r.left),
        top: Math.max(4, r.top),
        right: Math.min(innerWidth - 4, r.right),
        bottom: Math.min(innerHeight - 4, r.bottom),
      };
      box.width = box.right - box.left;
      box.height = box.bottom - box.top;
      const s = getComputedStyle(el);
      const style = frame.current.style;
      style.transform = `translate(${r.left}px, ${r.top}px)`;
      style.width = r.width + "px";
      style.height = r.height + "px";
      for (const k of ["Top", "Right", "Bottom", "Left"])
        style["border" + k + "Width"] = s["padding" + k];
      return beside(box, size, card.current?.getBoundingClientRect());
    },
    from,
  );
  useEffect(() => {
    // Слой ловит все нажатия, поэтому ссылки под ним не срабатывают.
    const under = (e) => {
      layer.current.style.pointerEvents = "none";
      const el = document.elementFromPoint(e.clientX, e.clientY);
      layer.current.style.pointerEvents = "";
      const inner = el?.closest("svg, iframe, .cm-editor") || el;
      return !inner || inner === document.documentElement
        ? document.body
        : inner;
    };
    const node = layer.current;
    const move = (e) => e.pointerType === "mouse" && hover(under(e));
    const click = (e) => {
      hold(under(e));
    };
    const key = (e) => {
      if (e.key === "Escape") end();
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const name = target?.localName,
    tag = name && tagByName(name),
    about = held?.isConnected && facts(held);
  return (
    <div className="xray">
      <div className="xray-layer" ref={layer} />
      <div className={"xray-frame" + (target ? " on" : "")} ref={frame}>
        {target && <b>{name}</b>}
      </div>
      <div className="tour-robot" ref={robot} style={{ width: size }}>
        <Figure look={look} mood={target ? "point" : "think"} drive={drive} />
      </div>
      <section
        className="xray-card panel"
        ref={card}
        role="dialog"
        aria-label="Рентген"
      >
        <header>
          <ScanLine />
          <h2>{held ? <code>&lt;{name}&gt;</code> : "Рентген"}</h2>
          {about && (
            <small>
              {about.size[0]} × {about.size[1]} px
            </small>
          )}
          <button
            type="button"
            className="icon"
            aria-label="Закрыть рентген"
            onClick={end}
          >
            <X />
          </button>
        </header>
        {about ? (
          <>
            <p>{tag ? tag.desc + "." : "Часть рисунка или особый элемент."}</p>
            <dl>
              {about.list.map((f) => (
                <div key={f.name}>
                  <dt>
                    <a href={articleURL(byName(f.name))} onClick={end}>
                      {f.name}
                    </a>
                  </dt>
                  <dd>
                    {f.swatch && <i style={{ background: f.swatch }} />}
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="row">
              {held.parentElement && held !== document.body && (
                <button
                  type="button"
                  className="chip"
                  onClick={() => hold(held.parentElement)}
                >
                  Что снаружи
                </button>
              )}
              {tag && (
                <a className="chip" href={tagURL(tag)} onClick={end}>
                  О теге {name}
                  <ArrowRight />
                </a>
              )}
            </div>
          </>
        ) : (
          <p>
            Нажмите на любую часть сайта. Покажу тег и свойства, которые сделали
            её такой.
          </p>
        )}
      </section>
    </div>
  );
}
