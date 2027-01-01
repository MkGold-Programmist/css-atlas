import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { search } from "../../utils/find.js";
export function Palette({ close }) {
  const [q, find] = useState(""),
    [at, move] = useState(0);
  const box = useRef(),
    list = useRef();
  const items = search(q).slice(0, 14);
  useEffect(() => {
    const before = document.activeElement;
    box.current.showModal();
    return () => before?.focus?.({ preventScroll: true });
  }, []);
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: "nearest" });
  }, [at]);
  function open(item) {
    close();
    location.hash = item.url;
  }
  return (
    <dialog
      ref={box}
      className="palette"
      aria-label="Поиск по сайту"
      onClose={close}
      onClick={(e) => e.target === box.current && close()}
    >
      <label className="palette-line">
        <Search />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={items.length ? "palette-" + at : undefined}
          aria-label="Что найти"
          placeholder="Тег, свойство, тема или «тень», «кнопка»"
          value={q}
          onChange={(e) => {
            find(e.target.value);
            move(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (items.length)
                move(
                  (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                    items.length,
                );
            }
            if (e.key === "Enter" && items[at]) {
              e.preventDefault();
              open(items[at]);
            }
          }}
        />
        <kbd>Esc</kbd>
      </label>
      <div id="palette-list" role="listbox" ref={list}>
        {items.map((x, i) => (
          <a
            key={x.url + x.label}
            id={"palette-" + i}
            role="option"
            aria-selected={i === at}
            tabIndex={-1}
            href={x.url}
            onPointerMove={() => at !== i && move(i)}
            onClick={(e) => {
              e.preventDefault();
              open(x);
            }}
          >
            <strong className={x.code ? "mono" : ""}>{x.label}</strong>
            <span>{x.note}</span>
            <small>{x.kind}</small>
          </a>
        ))}
      </div>
      {!items.length && <p>Ничего не нашлось. Попробуйте другое слово.</p>}
    </dialog>
  );
}
