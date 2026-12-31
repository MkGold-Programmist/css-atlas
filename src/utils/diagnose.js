import { parser } from "@lezer/css";
import { tags, tagByName } from "../data/htmlTags.js";
import { db } from "../data/catalog.js";
const properties = db.filter((a) => a.type === "properties").map((a) => a.n);

// Число правок до нужного слова. Две переставленные буквы считаются одной ошибкой.
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array(b.length).fill(0),
  ]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}
export function nearest(word, options) {
  let best = null,
    score = Math.max(1, Math.floor(word.length / 3)) + 0.5;
  for (const option of options) {
    if (Math.abs(option.length - word.length) > score) continue;
    const d = distance(word, option);
    if (d < score) [best, score] = [option, d];
  }
  return best;
}
export function cssProblems(source) {
  const out = [];
  const report = (from, to, message, fix, severity = "error") => {
    if (out.length < 30)
      out.push({ from, to: Math.max(to, from), message, severity, fix });
  };
  // Пропущенную «;» ищем сами: парсер после неё путается. Дальше разбираем уже исправленный текст.
  const gaps = [];
  // Комментарии и строки закрываем пробелами: внутри них «имя: значение» ничего не значит.
  const code = source.replace(
    /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
    (m) => (m[0] === "/" ? m.replace(/[^\n]/g, " ") : "x".repeat(m.length)),
  );
  for (const m of code.matchAll(
    /(?<=^|[;{])([ \t]*-?[a-z][\w-]*[ \t]*:[^;{}\n]*[^;{},\s])[ \t]*\n(?=\s*-?[a-z][\w-]*[ \t]*:[^{}\n]*(?:[;}\n]|$))/gim,
  )) {
    const at = m.index + m[1].length;
    gaps.push(at);
    report(at - 1, at, "Пропущена точка с запятой", {
      name: "Добавить ;",
      from: at,
      to: at,
      insert: ";",
    });
  }
  let text = source;
  for (const at of gaps.toReversed())
    text = text.slice(0, at) + ";" + text.slice(at);
  const back = (pos) => pos - gaps.filter((at, i) => at + i < pos).length;
  const add = (from, to, message, fix, severity) =>
    report(
      back(from),
      back(to),
      message,
      fix && { ...fix, from: back(fix.from), to: back(fix.to) },
      severity,
    );
  // Одна поломка даёт парсеру несколько узлов ошибки, а человеку хватит одного сообщения на строку.
  const broken = new Set();
  parser.parse(text).iterate({
    enter(node) {
      if (node.type.isError) {
        const line = lineAt(text, node.from);
        if (broken.has(line)) return;
        broken.add(line);
        const tail = text.slice(node.from).trim();
        add(
          node.from === text.length ? Math.max(0, node.from - 1) : node.from,
          node.to,
          tail
            ? "Здесь лишний или пропущенный знак. Проверьте скобки, двоеточие и точку с запятой"
            : "Не хватает закрывающей скобки }",
          tail
            ? null
            : {
                name: "Закрыть скобку",
                from: text.trimEnd().length,
                to: text.trimEnd().length,
                insert: "\n}",
              },
        );
        return;
      }
      if (node.name !== "Declaration") return;
      const owner = node.node.parent?.parent?.name;
      if (!["RuleSet", "KeyframeList", "KeyframeSelector"].includes(owner))
        return;
      const part = text.slice(node.from, node.to),
        colon = part.indexOf(":");
      if (colon < 0) return;
      const key = part.slice(0, colon).trim(),
        raw = part.slice(colon + 1),
        value = raw.replace(/!important\s*$/i, "").trim();
      if (!/^-?[a-z][\w-]*$/i.test(key) || key.startsWith("--")) return;
      if (!CSS.supports(key, "initial")) {
        // Префиксы других браузеров пишут специально, это не опечатка.
        if (key.startsWith("-")) {
          add(
            node.from,
            node.from + key.length,
            key + " — префикс другого браузера, здесь он не работает",
            null,
            "warning",
          );
          return;
        }
        const known = properties.includes(key);
        const guess = !known && nearest(key.toLowerCase(), properties);
        add(
          node.from,
          node.from + key.length,
          known
            ? "Этот браузер не поддерживает " + key
            : "Нет свойства " +
                key +
                (guess ? ". Может быть, " + guess + "?" : ""),
          guess && {
            name: "Исправить на " + guess,
            from: node.from,
            to: node.from + key.length,
            insert: guess,
          },
          known ? "warning" : "error",
        );
      } else if (value && !CSS.supports(key, value)) {
        broken.add(lineAt(text, node.from));
        add(
          node.from + colon + 1 + raw.search(/\S/),
          node.to,
          /^-?\d+(\.\d+)?$/.test(value) && CSS.supports(key, value + "px")
            ? "Числу нужна единица, например " + value + "px"
            : "Значение не подходит для " + key,
          /^-?\d+(\.\d+)?$/.test(value) && CSS.supports(key, value + "px")
            ? { name: "Добавить px", from: node.to, to: node.to, insert: "px" }
            : null,
        );
      }
    },
  });
  return out;
}
const names = tags.map((t) => t.n);
// Эти теги браузер закрывает сам, поэтому молчим.
const optional = new Set(
  "li p td th tr option optgroup dt dd thead tbody tfoot colgroup rt rp html head body".split(
    " ",
  ),
);
const blocks = new Set(
  "div p ul ol table section article header footer main nav aside h1 h2 h3 h4 h5 h6 form figure blockquote pre dl details fieldset hr".split(
    " ",
  ),
);
export function htmlProblems(text) {
  const out = [],
    stack = [],
    ids = new Set();
  const add = (from, to, message, fix, severity = "error") =>
    out.length < 30 && out.push({ from, to, message, severity, fix });
  // Незакрытая кавычка «съедает» остаток тега, поэтому называем причину прямо.
  for (const m of text
    .replace(/<!--[\s\S]*?(?:-->|$)/g, (s) => s.replace(/[^\n]/g, " "))
    .matchAll(/<[a-z][^<>]*?=\s*("[^"<>]*(?=>)|'[^'<>]*(?=>))(?=>[^"']*(?:<|$))/gi))
    add(
      m.index,
      m.index + m[0].length,
      "Не закрыта кавычка в атрибуте",
      {
        name: "Закрыть кавычку",
        from: m.index + m[0].length,
        to: m.index + m[0].length,
        insert: m[1][0],
      },
    );
  const pattern =
    /<!--[\s\S]*?(?:-->|$)|<!doctype[^>]*>|<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^'"<>])*)(>|(?=<)|$)/gi;
  let m;
  while ((m = pattern.exec(text))) {
    const [all, slash, rawName, attrs, end] = m;
    if (!rawName) continue;
    const name = rawName.toLowerCase(),
      from = m.index,
      to = from + all.length,
      tag = tagByName(name);
    if (!end) {
      add(
        from,
        from + 1 + slash.length + name.length,
        "Тег <" + slash + name + " не закончен: нужна скобка >",
        {
          name: "Добавить >",
          from: from + all.trimEnd().length,
          to: from + all.trimEnd().length,
          insert: ">",
        },
      );
      continue;
    }
    const nameFrom = from + 1 + slash.length;
    if (
      !slash &&
      !tag &&
      !name.includes("-") &&
      !stack.some((s) => ["svg", "math"].includes(s.name))
    ) {
      const guess = nearest(name, names);
      add(
        nameFrom,
        nameFrom + name.length,
        "Нет тега <" +
          name +
          ">" +
          (guess ? ". Может быть, <" + guess + ">?" : ""),
        guess && {
          name: "Исправить на " + guess,
          from: nameFrom,
          to: nameFrom + name.length,
          insert: guess,
        },
      );
    }
    if (slash) {
      if (tag?.void) {
        add(from, to, "<" + name + "> одиночный, закрывать его не нужно", {
          name: "Убрать",
          from,
          to,
          insert: "",
        });
        continue;
      }
      const at = stack.findLastIndex((s) => s.name === name);
      if (at < 0) {
        add(from, to, "Закрывающий </" + name + "> без открывающего", {
          name: "Убрать",
          from,
          to,
          insert: "",
        });
        continue;
      }
      for (const s of stack.splice(at).slice(1))
        if (!optional.has(s.name))
          add(s.from, s.to, "<" + s.name + "> не закрыт до </" + name + ">", {
            name: "Закрыть </" + s.name + ">",
            from,
            to: from,
            insert: "</" + s.name + ">",
          });
      continue;
    }
    const parent = stack.at(-1)?.name;
    if (tag?.old)
      add(
        from,
        to,
        "<" + name + "> устарел. " + tag.text.split(". ").slice(1).join(". "),
        null,
        "warning",
      );
    if (name === "img" && !/\balt\s*=/i.test(attrs))
      add(
        from,
        to,
        "Картинке нужен alt с описанием",
        { name: "Добавить alt", from: to - 1, to: to - 1, insert: ' alt=""' },
        "warning",
      );
    if (
      ["ul", "ol"].includes(parent) &&
      !["li", "script", "template"].includes(name)
    )
      add(
        from,
        to,
        "Прямо внутри <" + parent + "> могут быть только <li>",
        null,
        "warning",
      );
    if (parent === "p" && blocks.has(name) && name !== "p")
      add(
        from,
        to,
        "Внутрь <p> нельзя вложить <" +
          name +
          ">. Браузер закроет абзац раньше",
        null,
        "warning",
      );
    if (
      ["a", "button"].includes(name) &&
      stack.some((s) => ["a", "button"].includes(s.name))
    )
      add(
        from,
        to,
        "Ссылку и кнопку нельзя вкладывать друг в друга",
        null,
        "warning",
      );
    const id = /\bid\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1];
    if (id) {
      if (ids.has(id))
        add(
          from,
          to,
          "id «" + id + "» уже занят. На странице он один",
          null,
          "warning",
        );
      ids.add(id);
    }
    if (tag?.void || /\/\s*$/.test(attrs)) continue;
    if (["script", "style", "textarea", "title", "xmp"].includes(name)) {
      const close = new RegExp("</" + name + "\\s*>", "gi");
      close.lastIndex = to;
      const found = close.exec(text);
      if (!found) add(from, to, "<" + name + "> не закрыт");
      pattern.lastIndex = found ? close.lastIndex : text.length;
      continue;
    }
    if (name === "plaintext") break;
    stack.push({ name, from, to });
  }
  for (const s of stack)
    if (!optional.has(s.name) && tagByName(s.name))
      add(s.from, s.to, "<" + s.name + "> не закрыт", {
        name: "Закрыть в конце",
        from: text.length,
        to: text.length,
        insert: "</" + s.name + ">",
      });
  // При незакрытой кавычке тег не прочитан, и жалобы на лишний закрывающий тег только путают.
  const quote = out.some((x) => x.message.startsWith("Не закрыта кавычка"));
  return out
    .filter((x) => !(quote && x.message.startsWith("Закрывающий")))
    .sort((a, b) => a.from - b.from);
}
export const problems = (text, isHTML) =>
  isHTML ? htmlProblems(text) : cssProblems(text);
export const lineAt = (text, pos) => text.slice(0, pos).split("\n").length;
