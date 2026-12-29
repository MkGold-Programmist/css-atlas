const opening = (tag) =>
  new RegExp("<" + tag + "(?=[\\s>/])((?:\"[^\"]*\"|'[^']*'|[^\"'>])*)>", "i");
const attr = (name) =>
  new RegExp(
    "\\s" +
      name.replace(/[^\w-]/g, "") +
      "(?:\\s*=\\s*(?:\"[^\"]*\"|'[^']*'|[^\\s\"'>]+))?(?=[\\s/]|$)",
    "i",
  );
export function splitAttribute(raw) {
  const [code, help] = raw.split("|"),
    eq = code.indexOf("=");
  return eq < 0
    ? { name: code, value: null, help }
    : { name: code.slice(0, eq), value: code.slice(eq + 1), help };
}
export const written = ({ name, value }) =>
  value === null ? name : name + '="' + value + '"';
export const hasAttribute = (html, tag, name) =>
  attr(name).test(opening(tag).exec(html)?.[1] ?? "");
export function toggleAttribute(html, tag, item) {
  const m = opening(tag).exec(html);
  if (!m) return html;
  const next = attr(item.name).test(m[1])
    ? m[1].replace(attr(item.name), "")
    : m[1].replace(/\s*(\/?)$/, " " + written(item) + "$1");
  const at = m.index + 1 + tag.length;
  return html.slice(0, at) + next + html.slice(at + m[1].length);
}
let frame;
function lab() {
  if (frame?.isConnected) return frame;
  frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.title = "";
  frame.style.cssText =
    "position:fixed;left:-2000px;top:0;width:500px;height:300px;visibility:hidden;border:0";
  document.body.append(frame);
  return frame;
}
const watch =
  "margin-top margin-bottom margin-left padding-left font-size font-weight font-style font-family text-decoration-line text-align vertical-align white-space list-style-type background-color color cursor border-top-style unicode-bidi direction".split(
    " ",
  );
// Настоящие стили по умолчанию берём у браузера, а не из таблицы.
export function browserStyle(tag) {
  const doc = lab().contentDocument,
    win = lab().contentWindow;
  const el = doc.createElement(tag),
    plain = doc.createElement("span");
  if (tag === "a") el.href = "#";
  doc.body.append(el, plain);
  const a = win.getComputedStyle(el),
    b = win.getComputedStyle(plain);
  const result = {
    display: a.display,
    rules: watch
      .filter((k) => a.getPropertyValue(k) !== b.getPropertyValue(k))
      .map((k) => [k, a.getPropertyValue(k)]),
  };
  el.remove();
  plain.remove();
  return result;
}
export const behaviour = {
  block: "Начинается с новой строки и занимает всю ширину",
  inline: "Стоит в строке вместе с текстом",
  "inline-block": "Стоит в строке, но слушается ширины и высоты",
  none: "Сам по себе на экране не виден",
  "list-item": "Блок с маркером",
  table: "Таблица, ширина по содержимому",
  "table-row": "Строка таблицы",
  "table-cell": "Ячейка таблицы",
};
