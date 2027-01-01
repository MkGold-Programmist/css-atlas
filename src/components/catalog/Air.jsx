import { useEffect, useRef } from "react";
// Лепестки, листья или блики поверх фона. Вид задаёт тема, см. atlas4.css.
export function Air() {
  const box = useRef();
  useEffect(() => {
    // Шапка ушла с экрана: анимация останавливается и не тратит батарею.
    const watch = new IntersectionObserver(([e]) =>
      box.current?.classList.toggle("rest", !e.isIntersecting),
    );
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  return (
    <div className="air" ref={box} aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <i key={i} style={{ "--i": i }} />
      ))}
    </div>
  );
}
