import { useEffect, useRef, useState } from "react";
import { calmCSS } from "../../data/showcase.js";

const policy =
  "default-src 'none';style-src 'unsafe-inline';img-src data:;font-src data:";
const doc = (css, html) =>
  '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="' +
  policy +
  '"><style>' +
  css +
  calmCSS +
  "</style><body>" +
  html;
// Живой элемент в рамке без скриптов. Появляется рядом с экраном и исчезает вдали от него,
// поэтому полсотни анимаций не работают одновременно.
export function Live({ x, css = x.css, fit = false, width, title = x.title }) {
  const box = useRef();
  const [near, see] = useState(!fit),
    [ready, show] = useState(false),
    [size, measure] = useState(null);
  useEffect(() => {
    if (!fit) return;
    const eye = new IntersectionObserver(
      ([e]) => {
        see(e.isIntersecting);
        if (!e.isIntersecting) show(false);
      },
      { rootMargin: "240px 0px" },
    );
    const ruler = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      if (w && h)
        measure(
          x.page ? w / 1180 : Math.min(1, w / 350, x.tall ? h / 450 : h / 290),
        );
    });
    eye.observe(box.current);
    ruler.observe(box.current);
    return () => {
      eye.disconnect();
      ruler.disconnect();
    };
  }, []);
  const k = fit ? size : 1;
  return (
    <div
      ref={box}
      className={"live" + (ready ? " ready" : "") + (fit ? " fit" : "")}
      style={width ? { width } : undefined}
    >
      {near && k && (
        <iframe
          sandbox=""
          title={title}
          tabIndex={fit ? -1 : undefined}
          srcDoc={doc(css, x.html)}
          onLoad={() => show(true)}
          style={
            k === 1
              ? undefined
              : {
                  width: 100 / k + "%",
                  height: 100 / k + "%",
                  transform: "scale(" + k + ")",
                }
          }
        />
      )}
    </div>
  );
}
