// Подсказки редактора: свойства, значения, теги, атрибуты, Emmet и справка по наведению.
import {
  snippet,
  startCompletion,
  completionStatus,
  acceptCompletion,
  selectedCompletion,
} from "@codemirror/autocomplete";
import {
  EditorView,
  ViewPlugin,
  Decoration,
  WidgetType,
  MatchDecorator,
  hoverTooltip,
  keymap,
} from "@codemirror/view";
import { Prec } from "@codemirror/state";
import { db, byName } from "../../data/catalog.js";
import { popularProperties } from "../../data/popular.js";
import { basics, synonyms } from "../../data/browse.js";
import { optionsFor } from "../../utils/lessonOptions.js";
import {
  tags,
  tagByName,
  tagURL,
  inputTypes,
  globalAttributes,
} from "../../data/htmlTags.js";
import { articleURL } from "../../utils/routes.js";
import { abbreviationBefore, expand } from "../../utils/emmet.js";
import { assets } from "../../utils/assets.js";
import { problems } from "../../utils/diagnose.js";

const properties = db.filter((a) => a.type === "properties" && a.n !== "--*");
const rank = (n) =>
  basics.includes(n)
    ? 60
    : popularProperties.has(n)
      ? 30
      : n[0] === "-"
        ? -40
        : 0;
const colors = [
  "crimson",
  "coral",
  "gold",
  "seagreen",
  "teal",
  "dodgerblue",
  "royalblue",
  "rebeccapurple",
  "hotpink",
  "white",
  "black",
  "transparent",
  "currentColor",
  "#8a5cf6",
  "#64deba",
  "#ffcb69",
];
const isColor = (v) =>
  /^(#[\da-f]{3,8}|[a-z]+)$/i.test(v) &&
  CSS.supports("color", v) &&
  !/^(inherit|initial|unset|revert|revert-layer|currentcolor)$/i.test(v);

// Где стоит курсор: селектор, имя свойства или значение.
export function cssContext(text, pos) {
  const before = text
    .slice(0, pos)
    .replace(/\/\*[\s\S]*?(\*\/|$)/g, (m) => " ".repeat(m.length));
  if (
    /\/\*[^*]*$/.test(text.slice(0, pos)) &&
    before.trimEnd().length < text.slice(0, pos).trimEnd().length &&
    text.slice(0, pos).lastIndexOf("/*") > text.slice(0, pos).lastIndexOf("*/")
  )
    return { kind: "comment" };
  const stack = [];
  let start = 0;
  for (let i = 0; i < before.length; i++) {
    const c = before[i];
    if (c === "{") {
      stack.push(before.slice(start, i).trim());
      start = i + 1;
    } else if (c === "}") {
      stack.pop();
      start = i + 1;
    } else if (c === ";") start = i + 1;
  }
  const segment = before.slice(start),
    owner = stack.at(-1);
  if (
    owner === undefined ||
    /^@(media|supports|container|layer|scope)/.test(owner)
  )
    return { kind: "selector" };
  if (/^@keyframes/.test(owner)) return { kind: "frame" };
  const m = /^\s*(-{0,2}[\w-]+)\s*:\s*/.exec(segment);
  if (!m) return { kind: "property" };
  return {
    kind: "value",
    property: m[1],
    from: start + m[0].length,
    typed: segment.slice(m[0].length),
  };
}
function applyProperty(view, completion, from, to) {
  const line = view.state.doc.lineAt(to),
    rest = line.text.slice(to - line.from),
    has = /^\s*:/.test(rest);
  const insert = completion.label + (has ? "" : ": ;");
  view.dispatch({
    changes: { from, to, insert },
    selection: { anchor: from + completion.label.length + (has ? 0 : 2) },
    userEvent: "input.complete",
  });
  if (!has) setTimeout(() => startCompletion(view), 20);
}
function withValue(doc, from, to, value) {
  const rest = /^[^\n;}]*/.exec(doc.slice(to))[0];
  const end = doc[to + rest.length] === ";" || rest.trim() ? "" : ";";
  return {
    insert: value + end,
    caret: from + value.length + (end || !rest.trim() ? 1 : 0),
  };
}
function applyValue(view, completion, from, to) {
  const { insert, caret } = withValue(
    view.state.doc.toString(),
    from,
    to,
    completion.label,
  );
  view.dispatch({
    changes: { from, to, insert },
    selection: {
      anchor: Math.min(
        caret,
        view.state.doc.length - (to - from) + insert.length,
      ),
    },
    userEvent: "input.complete",
  });
}
const valueInfo = (property, value) => async () => {
  const { describe } = await import("../../data/lessonHelp.js");
  const a = byName(property);
  let text = "";
  try {
    text = a && describe(a, value);
  } catch {}
  if (!text) return null;
  const box = document.createElement("div");
  box.textContent = text;
  return box;
};
const unit = (typed, property) =>
  /^-?\d*\.?\d+[a-z%]*$/i.test(typed)
    ? ["px", "rem", "%", "em", "vw", "vh", "fr", "deg", "s", "ms", ""]
        .map((u) => parseFloat(typed) + u)
        .filter((v) => CSS.supports(property, v))
        .map((label, i) => ({
          label,
          type: "unit",
          detail: "",
          boost: 90 - i,
          value: label,
          apply: applyValue,
        }))
    : [];
const atRules = {
  "@media": [
    "Стили для размера экрана",
    "@media (max-width: ${600px}) {\n  ${.card} {\n    ${}\n  }\n}",
  ],
  "@keyframes": [
    "Кадры анимации",
    "@keyframes ${move} {\n  from { ${opacity: 0;} }\n  to { ${opacity: 1;} }\n}",
  ],
  "@container": [
    "Стили для ширины контейнера",
    "@container (min-width: ${400px}) {\n  ${}\n}",
  ],
  "@supports": [
    "Если браузер умеет свойство",
    "@supports (${display: grid}) {\n  ${}\n}",
  ],
  "@layer": ["Слой каскада", "@layer ${base} {\n  ${}\n}"],
  "@import": ["Подключить другой файл", '@import url("${style.css}");'],
  "@font-face": [
    "Свой шрифт",
    '@font-face {\n  font-family: "${Имя}";\n  src: url("${font.woff2}");\n}',
  ],
};
const unique = (text, pattern, split) =>
  [
    ...new Set(
      [...text.matchAll(pattern)].flatMap((m) =>
        split ? m[1].trim().split(/\s+/) : [m[1]],
      ),
    ),
  ].filter(Boolean);
export const classesIn = (html) =>
  unique(html, /\bclass\s*=\s*["']([^"']*)["']/gi, true);
const idsIn = (html) => unique(html, /\bid\s*=\s*["']([^"']*)["']/gi);

export const cssSource = (other) => (ctx) => {
  const text = ctx.state.doc.toString(),
    where = cssContext(text, ctx.pos);
  if (where.kind === "property") {
    const word = ctx.matchBefore(/[-\wа-яё]*/i);
    if (!word.text && !ctx.explicit) return null;
    // Русское слово тоже находит свойство: «тень» предложит box-shadow.
    if (/[а-яё]/i.test(word.text)) {
      const q = word.text.toLowerCase(),
        known = Object.entries(synonyms)
          .filter(([k]) => k.startsWith(q))
          .flatMap(([, v]) => v.split(" "));
      const options = properties
        .filter(
          (a) =>
            known.includes(a.n) ||
            (q.length > 2 && a.desc.toLowerCase().includes(q)),
        )
        .sort(
          (a, b) =>
            known.includes(b.n) - known.includes(a.n) || rank(b.n) - rank(a.n),
        )
        .slice(0, 30)
        .map((a) => ({
          label: a.n,
          detail: a.desc,
          type: "property",
          apply: applyProperty,
        }));
      return { from: word.from, options, filter: false };
    }
    return {
      from: word.from,
      validFor: /^[-\w]*$/,
      options: [
        ...properties.map((a) => ({
          label: a.n,
          detail: a.desc,
          type: "property",
          boost: rank(a.n),
          apply: applyProperty,
        })),
        ...unique(text, /(--[\w-]+)\s*:/g).map((label) => ({
          label,
          detail: "Ваша переменная",
          type: "variable",
          apply: applyProperty,
        })),
      ],
    };
  }
  if (where.kind === "value") {
    const a = byName(where.property) || { n: where.property };
    const spaced = /[\s,(]/.test(where.typed),
      word = spaced
        ? ctx.matchBefore(/[^\s,()]*/)
        : { from: where.from, text: where.typed };
    if (!ctx.explicit && spaced && !word.text) return null;
    const all = a.id ? optionsFor(a) : { main: [], globals: [] };
    const list = [...all.main, ...all.globals]
      .filter((v) => !spaced || !v.includes(" "))
      .slice(0, 220);
    const paint =
      /color|background|fill|stroke|border|shadow/.test(where.property) ||
      where.property.startsWith("--");
    if (paint)
      for (const c of colors)
        if (
          !list.includes(c) &&
          (spaced ||
            where.property.startsWith("--") ||
            CSS.supports(where.property, c))
        )
          list.push(c);
    const variables = unique(text, /(--[\w-]+)\s*:/g)
      .filter((v) => v !== where.property)
      .map((v) => "var(" + v + ")");
    const options = [
      ...unit(word.text, where.property),
      ...variables.map((label) => ({
        label,
        detail: "Ваша переменная",
        type: "variable",
        boost: 5,
        value: label,
        apply: applyValue,
      })),
      ...list.map((label, i) => ({
        label,
        value: label,
        type: isColor(label) ? "color" : "value",
        boost: all.globals.includes(label) ? -60 : Math.max(-30, 20 - i),
        info: a.id && !spaced ? valueInfo(a.n, label) : undefined,
        apply: applyValue,
      })),
    ];
    return options.length
      ? { from: word.from, options, validFor: /^[-\w%.#]*$/ }
      : null;
  }
  if (where.kind === "frame") {
    const word = ctx.matchBefore(/[\w%]*/);
    return word.text || ctx.explicit
      ? {
          from: word.from,
          options: ["from", "to", "50%"].map((label) => ({
            label,
            type: "keyword",
          })),
        }
      : null;
  }
  if (where.kind === "selector") {
    const at = ctx.matchBefore(/@[\w-]*/);
    if (at)
      return {
        from: at.from,
        options: Object.entries(atRules).map(([label, [detail, code]]) => ({
          label,
          detail,
          type: "keyword",
          apply: snippet(code),
        })),
      };
    const colon = ctx.matchBefore(/::?[\w-]*/);
    if (colon)
      return {
        from: colon.from,
        validFor: /^::?[\w-]*$/,
        options: db
          .filter((x) => x.type === "selectors" && x.n[0] === ":")
          .map((x) => ({
            label: x.n.replace("()", ""),
            detail: x.desc,
            type: "keyword",
            boost:
              /^(:hover|:focus-visible|:nth-child\(\)|:has\(\)|::before|::after|:first-child|:last-child|:checked)$/.test(
                x.n,
              )
                ? 40
                : 0,
            apply: x.n.endsWith("()")
              ? snippet(x.n.slice(0, -1) + "${})")
              : x.n,
          })),
      };
    const word = ctx.matchBefore(/[.#]?[\w-]*/);
    if (!word.text && !ctx.explicit) return null;
    const html = other();
    const rule = (label, detail, boost) => ({
      label,
      detail,
      type: "class",
      boost,
      apply: snippet(label + " {\n  ${}\n}"),
    });
    const present = new Set(
      [...html.matchAll(/<([a-z][\w-]*)/gi)].map((m) => m[1].toLowerCase()),
    );
    return {
      from: word.from,
      validFor: /^[.#]?[\w-]*$/,
      options: [
        ...classesIn(html).map((c) =>
          rule("." + c, "Класс из вашего HTML", 60),
        ),
        ...idsIn(html).map((c) => rule("#" + c, "id из вашего HTML", 50)),
        rule(":root", "Место для общих переменных", 0),
        ...tags
          .filter((t) => !t.old)
          .map((t) => rule(t.n, t.desc, present.has(t.n) ? 40 : -20)),
      ],
    };
  }
  return null;
};

const starters = {
  a: 'a href="${https://example.com}">${Текст ссылки}</a>',
  img: 'img src="${cat.jpg}" alt="${Описание}">',
  input: 'input type="${text}" name="${name}">',
  label: "label>${Подпись} <input></label>",
  ul: "ul>\n\t<li>${Пункт}</li>\n\t<li>${Пункт}</li>\n</ul>",
  ol: "ol>\n\t<li>${Шаг}</li>\n\t<li>${Шаг}</li>\n</ol>",
  button: 'button type="button">${Нажми}</button>',
  select: "select>\n\t<option>${Вариант}</option>\n</select>",
  details:
    "details>\n\t<summary>${Вопрос}</summary>\n\t<p>${Ответ}</p>\n</details>",
  table:
    "table>\n\t<tr><th>${Название}</th><th>${Цена}</th></tr>\n\t<tr><td>${Чай}</td><td>${12}</td></tr>\n</table>",
  figure:
    'figure>\n\t<img src="${mountain.jpg}" alt="${Описание}">\n\t<figcaption>${Подпись}</figcaption>\n</figure>',
  video: 'video src="${movie.webm}" controls width="300"></video>',
  audio: 'audio src="${sound.mp3}" controls></audio>',
  picture:
    'picture>\n\t<source media="(width < 500px)" srcset="cat.jpg">\n\t<img src="mountain.jpg" alt="${Описание}">\n</picture>',
};
const tagOptions = tags.map((t) => ({
  label: t.n,
  detail: (t.old ? "Устарел. " : "") + t.desc,
  type: "tag",
  boost: t.old ? -80 : 20 - t.level * 15,
  apply(view, completion, from, to) {
    const next = view.state.sliceDoc(to, to + 1);
    if (next === ">")
      view.dispatch({
        changes: { from, to, insert: t.n },
        selection: { anchor: from + t.n.length + 1 },
      });
    else
      snippet(
        starters[t.n] || (t.void ? t.n + ">" : t.n + ">${}</" + t.n + ">"),
      )(view, completion, from, to);
  },
}));
const attribute = (raw, boost) => {
  const [code, detail] = raw.split("|"),
    eq = code.indexOf("=");
  const name = eq < 0 ? code : code.slice(0, eq),
    value = eq < 0 ? "" : code.slice(eq + 1);
  return {
    label: name,
    detail,
    type: "attribute",
    boost,
    apply: eq < 0 ? name : snippet(name + '="${' + value + '}"'),
  };
};
export const htmlSource = (other) => (ctx) => {
  const before = ctx.state.sliceDoc(Math.max(0, ctx.pos - 3000), ctx.pos);
  const close = /<\/([\w-]*)$/.exec(before);
  if (close) {
    const stack = [];
    for (const m of before
      .slice(0, close.index)
      .matchAll(/<(\/?)([a-z][\w-]*)[^<>]*>/gi)) {
      if (tagByName(m[2])?.void) continue;
      if (m[1])
        stack.splice(
          stack.lastIndexOf(m[2]) < 0 ? stack.length : stack.lastIndexOf(m[2]),
        );
      else stack.push(m[2]);
    }
    return {
      from: ctx.pos - close[1].length,
      options: [...new Set(stack.reverse())].map((label, i) => ({
        label,
        detail: i ? "" : "Закрыть последний тег",
        type: "tag",
        boost: -i,
        apply:
          ctx.state.sliceDoc(ctx.pos, ctx.pos + 1) === ">"
            ? label
            : label + ">",
      })),
    };
  }
  const start = /<([\w-]*)$/.exec(before);
  if (start)
    return {
      from: ctx.pos - start[1].length,
      options: tagOptions,
      validFor: /^[\w-]*$/,
    };
  const inside =
    /<([a-z][\w-]*)(\s(?:"[^"]*"|'[^']*'|[^"'<>])*(?:["'][^"'<>]*)?)$/i.exec(
      before,
    );
  if (inside) {
    const tag = tagByName(inside[1].toLowerCase());
    const val = /([\w:-]+)\s*=\s*["']([^"'<>]*)$/.exec(inside[2]);
    if (val && (inside[2].match(/["']/g) || []).length % 2) {
      const name = val[1],
        typed = name === "class" ? val[2].split(/\s/).at(-1) : val[2];
      const css = other();
      let list = [];
      if (name === "class")
        list = unique(css, /\.([a-z][\w-]*)/gi).map((c) => [
          c,
          "Класс из вашего CSS",
        ]);
      else if (name === "type" && tag?.n === "input") list = inputTypes;
      else if (/^(src|srcset|poster)$/.test(name))
        list = Object.keys(assets).map((n) => [n, "Учебный файл"]);
      else if (name === "href" || name === "for" || name === "commandfor")
        list = idsIn(ctx.state.doc.toString()).map((n) => [
          (name === "href" ? "#" : "") + n,
          "id с этой страницы",
        ]);
      else
        list = (tag?.attrs || [])
          .filter((x) => x.startsWith(name + "="))
          .map((x) => [
            x.split("|")[0].slice(name.length + 1),
            x.split("|")[1],
          ]);
      return list.length
        ? {
            from: ctx.pos - typed.length,
            options: list.map(([label, detail]) => ({
              label,
              detail,
              type: "value",
            })),
          }
        : null;
    }
    const word = ctx.matchBefore(/[\w:-]*/);
    if (!word.text && !ctx.explicit && !/\s$/.test(before)) return null;
    const own = tag?.attrs || [];
    const taken = new Set(
      [...inside[2].matchAll(/([\w:-]+)\s*(?==|\s|$)/g)].map((m) => m[1]),
    );
    return {
      from: word.from,
      validFor: /^[\w:-]*$/,
      options: [
        ...own.map((x) => attribute(x, 40)),
        ...globalAttributes
          .filter(
            (x) => !own.some((y) => y.split(/[=|]/)[0] === x.split(/[=|]/)[0]),
          )
          .map((x) => attribute(x, 0)),
      ].filter((o) => o.label === word.text || !taken.has(o.label)),
    };
  }
  const line = ctx.state.doc.lineAt(ctx.pos),
    abbr = abbreviationBefore(line.text.slice(0, ctx.pos - line.from));
  if (!abbr || (/^[\w-]+$/.test(abbr) && !tagByName(abbr) && !ctx.explicit))
    return null;
  const code = expand(abbr, true);
  if (!code) return null;
  return {
    from: ctx.pos - abbr.length,
    filter: false,
    options: [
      {
        label: abbr,
        detail: "Развернуть · Tab",
        type: "emmet",
        info: () => {
          const pre = document.createElement("pre");
          pre.textContent = expand(abbr);
          return pre;
        },
        apply: snippet(tabs(code)),
      },
    ],
  };
};
const tabs = (code) =>
  code.replace(/^(?: {2})+/gm, (s) => "\t".repeat(s.length / 2));
export const tabExpand = Prec.highest(
  keymap.of([
    {
      key: "Tab",
      run(view) {
        if (completionStatus(view.state) === "active" && acceptCompletion(view))
          return true;
        const { main } = view.state.selection;
        if (!main.empty) return false;
        const line = view.state.doc.lineAt(main.head),
          before = line.text.slice(0, main.head - line.from),
          abbr = abbreviationBefore(before),
          code = abbr && expand(abbr, true);
        if (!code || /<[^<>]*$/.test(before)) return false;
        snippet(tabs(code))(view, null, main.head - abbr.length, main.head);
        return true;
      },
    },
  ]),
);
export const tabAccept = Prec.highest(
  keymap.of([{ key: "Tab", run: acceptCompletion }]),
);

// Примерка: пока подсказка выделена, наружу уходит текст с этим значением.
export const fitting = (send) => {
  let last = null;
  return EditorView.updateListener.of((u) => {
    const { state } = u,
      pick = completionStatus(state) === "active" && selectedCompletion(state);
    let next = null;
    if (pick?.value) {
      const text = state.doc.toString(),
        pos = state.selection.main.head,
        where = cssContext(text, pos);
      if (where.kind === "value") {
        const from = /[\s,(]/.test(where.typed)
          ? pos - /[^\s,()]*$/.exec(where.typed)[0].length
          : where.from;
        next = {
          property: where.property,
          value: pick.value,
          text:
            text.slice(0, from) +
            withValue(text, from, pos, pick.value).insert +
            text.slice(pos),
        };
      }
    }
    if (next?.text === last?.text) return;
    last = next;
    send(next);
  });
};
const optionMark = {
  position: 20,
  render(completion) {
    const i = document.createElement("i");
    i.className = "cm-kind kind-" + completion.type;
    if (completion.type === "color") i.style.background = completion.label;
    else
      i.textContent =
        {
          property: "◆",
          value: "=",
          unit: "#",
          tag: "<>",
          attribute: "@",
          emmet: "⇥",
          class: ".",
          keyword: ":",
          variable: "$",
        }[completion.type] || "";
    return i;
  },
};
export const completionConfig = (isHTML, other) => ({
  override: [(isHTML ? htmlSource : cssSource)(other)],
  icons: false,
  addToOptions: [optionMark],
  maxRenderedOptions: 60,
});

class Swatch extends WidgetType {
  constructor(color, from) {
    super();
    Object.assign(this, { color, from });
  }
  eq(o) {
    return o.color === this.color && o.from === this.from;
  }
  toDOM(view) {
    const input = document.createElement("input");
    input.type = "color";
    input.className = "cm-swatch";
    input.title = "Выбрать цвет";
    input.setAttribute("aria-label", "Выбрать цвет " + this.color);
    const c = this.color.slice(1);
    input.value =
      "#" +
      (c.length < 5
        ? [...c.slice(0, 3)].map((x) => x + x).join("")
        : c.slice(0, 6));
    let size = this.color.length;
    const { from } = this;
    input.oninput = () => {
      view.dispatch({
        changes: { from, to: from + size, insert: input.value },
        userEvent: "input.color",
      });
      size = input.value.length;
    };
    return input;
  }
  // Во время выбора не пересоздаём поле, иначе системная палитра закроется.
  updateDOM(dom) {
    return document.activeElement === dom;
  }
  ignoreEvent() {
    return true;
  }
}
const hex = new MatchDecorator({
  regexp: /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])/gi,
  decorate(add, from, to, match, view) {
    const line = view.state.doc.lineAt(from);
    if (line.text.slice(0, from - line.from).includes(":"))
      add(
        from,
        from,
        Decoration.widget({ widget: new Swatch(match[0], from), side: -1 }),
      );
  },
});
export const swatches = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.decorations = hex.createDeco(view);
    }
    update(u) {
      // Позиции в виджетах абсолютные, поэтому строим заново.
      if (u.docChanged || u.viewportChanged)
        this.decorations = hex.createDeco(u.view);
    }
  },
  { decorations: (v) => v.decorations },
);
export const help = (isHTML) =>
  hoverTooltip((view, pos) => {
    const line = view.state.doc.lineAt(pos),
      at = pos - line.from;
    let from = at,
      to = at;
    while (from > 0 && /[\w-]/.test(line.text[from - 1])) from--;
    while (to < line.text.length && /[\w-]/.test(line.text[to])) to++;
    const word = line.text.slice(from, to);
    if (!word) return null;
    const isTag = isHTML && /<\/?$/.test(line.text.slice(0, from)),
      item = isHTML
        ? isTag && tagByName(word.toLowerCase())
        : /^\s*:/.test(line.text.slice(to)) &&
          byName(word)?.type === "properties" &&
          byName(word);
    if (!item) return null;
    return {
      pos: line.from + from,
      end: line.from + to,
      above: true,
      create() {
        const dom = document.createElement("div");
        dom.className = "cm-help";
        const name = document.createElement("strong"),
          text = document.createElement("p"),
          link = document.createElement("a");
        name.textContent = isTag ? "<" + item.n + ">" : item.n;
        text.textContent = item.desc;
        link.textContent = "Открыть в справочнике";
        link.href = isTag ? tagURL(item) : articleURL(item);
        dom.append(name, text, link);
        return { dom };
      },
    };
  });
export const lintSource = (isHTML) => (view) =>
  problems(view.state.doc.toString(), isHTML).map(({ fix, ...p }) => ({
    ...p,
    to: Math.min(p.to, view.state.doc.length),
    actions: fix
      ? [
          {
            name: fix.name,
            apply: (v) =>
              v.dispatch({
                changes: { from: fix.from, to: fix.to, insert: fix.insert },
              }),
          },
        ]
      : [],
  }));
// Число под курсором для ползунка в строке состояния.
export function numberAt(state) {
  const pos = state.selection.main.head,
    line = state.doc.lineAt(pos);
  for (const m of line.text.matchAll(
    /(?<![\w#.-])-?\d*\.?\d+(px|rem|em|%|vw|vh|deg|fr|s|ms|ch)?(?![\w-])/g,
  )) {
    const from = line.from + m.index,
      to = from + m[0].length;
    if (pos >= from && pos <= to && line.text.slice(0, m.index).includes(":"))
      return { from, to, value: parseFloat(m[0]), unit: m[1] || "" };
  }
  return null;
}
