import { tr } from "../../utils/lang.js";
import { useEffect, useState } from "react";
import { Check, PartyPopper } from "lucide-react";
import { useLocal } from "../../hooks/useLocal.js";

const has = (html, selector) => {
  try {
    return !!new DOMParser()
      .parseFromString(html, "text/html")
      .querySelector(selector);
  } catch {
    return false;
  }
};
// Маленькие задания: код проверяется сам, пока человек печатает.
export function TagTries({ name, tries, html, base }) {
  const [all, save] = useLocal("atlas-tries", {});
  const done = Array.isArray(all?.[name]) ? all[name] : [];
  const [fresh, light] = useState(-1);
  useEffect(() => {
    // Засчитываем только то, чего не было в исходном примере.
    const hit = tries.findIndex(
      ([, s], i) => !done.includes(i) && has(html, s) && !has(base, s),
    );
    if (hit < 0) return;
    save((old) => ({
      ...old,
      [name]: [
        ...new Set([...(Array.isArray(old?.[name]) ? old[name] : []), hit]),
      ],
    }));
    light(hit);
  }, [html, base, all]);
  const ready = tries.every((_, i) => done.includes(i));
  return (
    <section className="tries panel">
      <h2>{tr("Попробуйте сами")}</h2>
      <p>
        {tr(
          "Меняйте HTML в редакторе. Задание отметится, как только получится.",
        )}
      </p>
      <ol>
        {tries.map(([text], i) => (
          <li
            key={text}
            className={
              (done.includes(i) ? "done" : "") + (fresh === i ? " fresh" : "")
            }
          >
            <span>
              {done.includes(i) ? <Check aria-label={tr("Готово")} /> : i + 1}
            </span>
            {text}
          </li>
        ))}
      </ol>
      <p role="status" className="tries-end">
        {ready && (
          <>
            <PartyPopper /> Всё получилось! Можно отметить тег выученным.
          </>
        )}
      </p>
    </section>
  );
}
