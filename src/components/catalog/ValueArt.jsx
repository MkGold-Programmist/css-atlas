import { useLayoutEffect, useRef } from "react";
import { motionOf } from "../../data/cardMotion.js";
import { Scene, css } from "./Art.jsx";

// Показать можно то, что видно на неподвижной фигуре.
export const canDraw = (a, v) => {
  const spec = motionOf(a);
  return (
    !!spec.frames &&
    !spec.scroll &&
    !spec.move &&
    !["symbol", "cursor"].includes(spec.scene) &&
    !/^(inherit|initial|unset|revert|revert-layer)$/.test(v) &&
    CSS.supports(spec.prop, v)
  );
};
// Та же фигура, что на карточке каталога, но с одним заданным значением.
export function ValueArt({ a, v }) {
  const root = useRef();
  const spec = motionOf(a);
  useLayoutEffect(() => {
    const shape = root.current.querySelector("i"),
      kids = [...shape.querySelectorAll("b")];
    const nodes = {
      i: [shape],
      b: kids.slice(0, 1),
      2: kids.slice(1, 2),
      all: kids,
      art: [root.current],
      img: [...shape.querySelectorAll("img")],
      span: [...shape.querySelectorAll("span")],
      shape: [...shape.querySelectorAll("svg > *")],
    }[spec.on];
    if (spec.run) shape.style.animation = spec.run;
    if (spec.turn) shape.style.rotate = "28deg";
    for (const x of nodes) x.style.setProperty(spec.prop, v);
  }, [a, v]);
  return (
    <div
      ref={root}
      className={"art value-art s-" + spec.scene}
      aria-hidden="true"
    >
      <i key={v} style={css(spec.base)}>
        <Scene name={spec.scene} a={a} child={css(spec.child)} />
      </i>
    </div>
  );
}
