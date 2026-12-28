export function Art({ a }) {
  const map = {
    "border-radius": "round",
    "box-shadow": "shadow",
    background: "gradient",
    display: "flex",
    transform: "turn",
    border: "border",
    animation: "animate",
    filter: "blur",
    opacity: "fade",
    "clip-path": "clip",
    padding: "pad",
    margin: "margin",
    "background-image": "gradient",
    "background-color": "round",
  };
  const style =
    map[a.n] ||
    {
      Типографика: "text",
      "Flexbox и Grid": "flex",
      Границы: "border",
      "Размеры и отступы": "margin",
      Эффекты: "turn",
      "Цвет и фон": "text",
      Анимации: "animate",
    }[a.cat] ||
    "symbol";
  return (
    <div className={"art " + style} aria-hidden="true">
      <i>
        {style === "text" ? (
          "Aa"
        ) : style === "flex" ? (
          <>
            <b />
            <b />
            <b />
          </>
        ) : style === "symbol" ? (
          a.n.length < 17 ? (
            a.n
          ) : (
            "{ }"
          )
        ) : null}
      </i>
    </div>
  );
}
