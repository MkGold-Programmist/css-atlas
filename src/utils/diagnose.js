import { parser } from "@lezer/css";
import { db } from "../data/catalog.js";
import { nearest, htmlProblems } from "./markup.js";
export { nearest, htmlProblems };
const properties = db.filter((a) => a.type === "properties").map((a) => a.n);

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
export const problems = (text, isHTML) =>
  isHTML ? htmlProblems(text) : cssProblems(text);
export const lineAt = (text, pos) => text.slice(0, pos).split("\n").length;
