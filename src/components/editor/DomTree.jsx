import { useMemo, useState } from "react";
import { tagByName, tagURL } from "../../data/htmlTags.js";
const removed = "meta,base,script,iframe,object,embed,link";
function read(html) {
  const doc = new DOMParser().parseFromString("<body>" + html, "text/html");
  doc.querySelectorAll(removed).forEach((el) => el.remove());
  const walk = (el, path) =>
    [...el.children].map((child, i) => {
      const at = path + " > :nth-child(" + (i + 1) + ")";
      const own = [...child.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .join(" ");
      return {
        name: child.localName,
        label:
          (child.id ? "#" + child.id : "") +
          [...child.classList].map((c) => "." + c).join(""),
        text: own.slice(0, 24),
        path: at,
        children: child.localName === "svg" ? [] : walk(child, at),
      };
    });
  return walk(doc.body, "body");
}
function Branch({ nodes, depth, show, picked, pick }) {
  return nodes.map((n) => (
    <div key={n.path}>
      <button
        type="button"
        className="tree-line"
        aria-pressed={picked === n.path}
        style={{ paddingLeft: 10 + depth * 14 }}
        onPointerEnter={() => show(n.path)}
        onPointerLeave={() => show(picked)}
        onFocus={() => show(n.path)}
        onClick={() => pick(picked === n.path ? "" : n.path)}
      >
        <code>
          {n.name}
          <i>{n.label}</i>
        </code>
        {n.text && <small>{n.text}</small>}
      </button>
      {picked === n.path && tagByName(n.name) && (
        <p className="tree-help" style={{ marginLeft: 10 + depth * 14 }}>
          {tagByName(n.name).desc}. <a href={tagURL(n.name)}>Подробнее</a>
        </p>
      )}
      <Branch
        nodes={n.children}
        depth={depth + 1}
        show={show}
        picked={picked}
        pick={pick}
      />
    </div>
  ));
}
export function DomTree({ html, onShow }) {
  const nodes = useMemo(() => read(html), [html]);
  const [picked, setPicked] = useState("");
  return (
    <div className="tree">
      <p className="side-note">
        Наведите на строку, и элемент подсветится в результате.
      </p>
      <Branch
        nodes={nodes}
        depth={0}
        show={onShow}
        picked={picked}
        pick={(path) => {
          setPicked(path);
          onShow(path);
        }}
      />
      {!nodes.length && (
        <p className="side-note">Добавьте первый тег в index.html.</p>
      )}
    </div>
  );
}
export const outline = (path) =>
  path
    ? "\n" +
      path +
      "{outline:3px solid #ff4f87!important;outline-offset:3px!important}"
    : "";
