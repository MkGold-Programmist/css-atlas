import { useId, useRef } from "react";
// Вкладки с плавной подложкой. Закрытые разделы остаются в памяти: правки не теряются.
export function Tabs({ items, tab, pick, name }) {
  const id = useId(),
    list = useRef();
  const at = items.findIndex((x) => x.id === tab);
  function key(e) {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    const next = (at + by + items.length) % items.length;
    pick(items[next].id);
    list.current.children[next].focus();
  }
  return (
    <div className="tab-set">
      <div
        className="tab-list"
        role="tablist"
        aria-label={name}
        ref={list}
        onKeyDown={key}
        style={{ "--at": at, "--count": items.length }}
      >
        {items.map(({ id: key, label, Icon, note }) => (
          <button
            type="button"
            role="tab"
            key={key}
            id={id + key}
            aria-controls={id + key + "p"}
            aria-selected={tab === key}
            tabIndex={tab === key ? 0 : -1}
            onClick={() => pick(key)}
          >
            <Icon />
            {label}
            {note && <small>{note}</small>}
          </button>
        ))}
      </div>
      {items.map(({ id: key, body }) => (
        <div
          className="tab-body"
          role="tabpanel"
          key={key}
          id={id + key + "p"}
          aria-labelledby={id + key}
          hidden={tab !== key}
        >
          {body}
        </div>
      ))}
    </div>
  );
}
