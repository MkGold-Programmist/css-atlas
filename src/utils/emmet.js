import { tagByName } from "../data/htmlTags.js";
// Небольшой Emmet: теги, .класс, #id, [атрибут], {текст}, >, +, ^, *число, (группы), $ и lorem.
const words =
  "утром город просыпается медленно в пекарне пахнет хлебом а на углу продают горячий чай и свежие лепёшки к полудню улицы полны людей дети спешат в школу и смеются вечером зажигаются окна".split(
    " ",
  );
function lorem(n) {
  const text = Array.from(
    { length: n },
    (_, i) => words[i % words.length],
  ).join(" ");
  return text[0].toUpperCase() + text.slice(1) + ".";
}
const defaults = {
  a: 'href="#"',
  img: 'src="cat.jpg" alt=""',
  input: 'type="text"',
  label: 'for=""',
  link: 'rel="stylesheet" href="style.css"',
  video: 'src="movie.webm" controls',
  audio: 'src="sound.mp3" controls',
  form: 'action="#"',
};
const inline = new Set(
  "a strong em b i u s small mark span code kbd sub sup abbr label button br img input time q cite".split(
    " ",
  ),
);
const inner = {
  ul: "li",
  ol: "li",
  menu: "li",
  select: "option",
  datalist: "option",
  optgroup: "option",
  table: "tr",
  tbody: "tr",
  thead: "tr",
  tfoot: "tr",
  tr: "td",
  p: "span",
  em: "span",
  strong: "span",
  dl: "dt",
};
export function parse(text) {
  let i = 0,
    climb = 0;
  const fail = () => {
    throw Error("abbreviation");
  };
  function name() {
    const m = /^[\w$-]+/.exec(text.slice(i));
    if (!m) return "";
    i += m[0].length;
    return m[0];
  }
  function until(close) {
    const end = text.indexOf(close, i);
    if (end < 0) fail();
    const part = text.slice(i, end);
    i = end + 1;
    return part;
  }
  function element(parent) {
    const node = {
      tag: name(),
      classes: [],
      id: "",
      attrs: "",
      text: "",
      children: [],
      times: 1,
    };
    const start = i;
    for (;;) {
      const c = text[i];
      if (c === ".") {
        i++;
        node.classes.push(name() || fail());
      } else if (c === "#") {
        i++;
        node.id = name() || fail();
      } else if (c === "[") {
        i++;
        node.attrs = until("]");
      } else if (c === "{") {
        i++;
        node.text = until("}");
      } else break;
    }
    if (!node.tag && start === i) fail();
    const filler = /^lorem(\d*)$/.exec(node.tag);
    if (filler)
      return { ...node, tag: "", text: lorem(Math.min(+filler[1] || 12, 200)) };
    if (
      !node.tag &&
      !(node.text && !node.classes.length && !node.id && !node.attrs)
    )
      node.tag = inner[parent] || "div";
    return node;
  }
  function siblings(parent) {
    const out = [];
    for (;;) {
      let item;
      if (text[i] === "(") {
        i++;
        item = { group: siblings(parent), times: 1 };
        if (text[i++] !== ")") fail();
      } else item = element(parent);
      if (text[i] === "*") {
        i++;
        const n = /^\d+/.exec(text.slice(i));
        if (!n) fail();
        i += n[0].length;
        item.times = Math.min(+n[0], 100);
        if (text[i] === "{" && !item.group) {
          i++;
          item.text = until("}");
        }
      }
      out.push(item);
      if (text[i] === ">") {
        if (item.group) fail();
        i++;
        item.children = siblings(item.tag);
        if (climb && --climb) return out;
        if (i >= text.length || text[i] === ")") return out;
        continue;
      }
      if (text[i] === "+") {
        i++;
        continue;
      }
      if (text[i] === "^") {
        while (text[i] === "^") {
          climb++;
          i++;
        }
        if (text[i] === "+") i++;
        return out;
      }
      return out;
    }
  }
  const tree = siblings("");
  if (i < text.length) fail();
  return tree;
}
const number = (s, n) =>
  s.replace(/\$+/g, (m) => String(n).padStart(m.length, "0"));
function render(nodes, depth, n, stops) {
  const pad = "  ".repeat(depth);
  return nodes.flatMap((node) =>
    Array.from({ length: node.times }, (_, k) => {
      const at = node.times > 1 ? k + 1 : n;
      if (node.group) return render(node.group, depth, at, stops).join("\n");
      const content = number(node.text, at);
      if (!node.tag) return pad + content;
      const extra = node.attrs || defaults[node.tag] || "";
      const open =
        node.tag +
        (node.id ? ' id="' + number(node.id, at) + '"' : "") +
        (node.classes.length
          ? ' class="' + number(node.classes.join(" "), at) + '"'
          : "") +
        (extra ? " " + number(extra.replace(/=([^"'\s]+)/g, '="$1"'), at) : "");
      if (tagByName(node.tag)?.void) return pad + "<" + open + ">";
      const kids = render(node.children, depth + 1, at, stops);
      if (!kids.length)
        return (
          pad +
          "<" +
          open +
          ">" +
          (content || (stops ? "${}" : "")) +
          "</" +
          node.tag +
          ">"
        );
      const flat =
        node.children.length === 1 &&
        kids.length === 1 &&
        (!node.children[0].tag || inline.has(node.children[0].tag)) &&
        !kids[0].includes("\n");
      return flat
        ? pad +
            "<" +
            open +
            ">" +
            content +
            kids[0].trim() +
            "</" +
            node.tag +
            ">"
        : pad +
            "<" +
            open +
            ">" +
            content +
            "\n" +
            kids.join("\n") +
            "\n" +
            pad +
            "</" +
            node.tag +
            ">";
    }),
  );
}
export const skeleton = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Моя страница</title>
</head>
<body>
  <h1>Привет!</h1>
</body>
</html>`;
function known(nodes) {
  return nodes.every((n) =>
    n.group
      ? known(n.group)
      : (!n.tag || tagByName(n.tag) || n.tag.includes("-")) &&
        known(n.children),
  );
}
export function expand(text, stops = false) {
  if (text === "!") return skeleton;
  try {
    const tree = parse(text);
    if (!known(tree)) return null;
    return render(tree, 0, 1, stops).join("\n");
  } catch {
    return null;
  }
}
// Сокращение слева от курсора. Останавливается на пробеле и после закрытого тега.
export function abbreviationBefore(line) {
  let i = line.length,
    deep = 0;
  while (i > 0) {
    const c = line[i - 1];
    if (c === "}" || c === "]") deep++;
    else if (c === "{" || c === "[") {
      if (!deep) break;
      deep--;
    } else if (!deep) {
      if (/\s/.test(c) || c === "<") break;
      if (c === ">" && /<[^<>]*$/.test(line.slice(0, i - 1))) break;
    }
    i--;
  }
  const text = line.slice(i);
  return line[i - 1] === "<" ? "" : text;
}
