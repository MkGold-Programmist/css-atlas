import { optionsFor } from "./lessonOptions";
import { describe } from "../data/lessonHelp";
import { missions, sources } from "../data/valueMissions";
import { numericFields, withNumbers } from "./numeric";
import { articleURL } from "./routes";

export const isCascade = (v) => Object.hasOwn(sources, v);
export const gameId = (a, v, i) => "value:" + i + ":" + a.n + "=" + v;
export const gameURL = (a, v, i = 0) =>
  articleURL(a) +
  "?" +
  new URLSearchParams({ preview: v, game: gameId(a, v, i) });
export function shuffled(items, seed) {
  const copy = [...items];
  let s = 17;
  for (const c of String(seed)) s = (Math.imul(s, 31) + c.charCodeAt(0)) >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function distinct(list) {
  return [...new Set(list.filter(Boolean))];
}
function challenge(lesson, seed) {
  const { a, v, primary } = lesson;
  const name = a.n;
  if (isCascade(v))
    return [
      "Откуда правило " + name + " получит значение при " + v + "?",
      sources[v],
      ...shuffled(
        Object.values(sources).filter((x) => x !== sources[v]),
        seed,
      ).slice(0, 2),
      primary.help,
    ];
  const special = missions[name + ":" + v];
  if (special) return special;
  if (/^(?:-webkit-)?line-clamp$/.test(name) && /^\d+$/.test(v))
    return [
      "В статье восемь строк. Сколько останется при работающем ограничении в " +
        v +
        " стр.? ",
      v + " стр.",
      "Все 8 стр.",
      "0 стр.",
      "Ограничитель задаёт максимум отображаемых строк. Старый вариант WebKit требует вертикального -webkit-box.",
    ];
  if (/^(-ms-)?scrollbar-.*color/.test(name))
    return [
      "Какую часть оформления меняет " + name + "?",
      a.desc,
      "Кегль подписи",
      "Форму курсора",
      primary.help,
    ];
  if (
    (name === "opacity" ||
      name === "fill-opacity" ||
      name === "stroke-opacity") &&
    /^(?:0?\.\d+|0|1)$/.test(v)
  )
    return [
      "Какой непрозрачности соответствует " + v + "?",
      Math.round(+v * 100) + "%",
      "Меняет только ширину",
      "Не имеет числовой шкалы",
      primary.help,
    ];
  if (
    /^(margin|padding|inset|border-(width|style|color))$/.test(name) &&
    !v.includes("(")
  ) {
    const parts = v.split(/\s+/);
    const bottom = parts[2] || parts[0];
    return [
      "Какое значение получает нижняя сторона при записи " +
        name +
        ": " +
        v +
        "?",
      bottom,
      ...distinct([
        ...parts,
        "Не задано",
        "Зависит от длины текста",
        "Наследуется автоматически",
      ])
        .filter((x) => x !== bottom)
        .slice(0, 2),
      "Порядок сторон — верх, право, низ, лево. Если третьего компонента нет, низ повторяет верх.",
    ];
  }
  if (/^-?[\d.]+(ms|s)$/.test(v)) {
    const ms = parseFloat(v) * (v.endsWith("ms") ? 1 : 1000);
    if (ms !== 0)
      return [
        "Переведите " + name + ": " + v + " в миллисекунды.",
        ms + " ms",
        ms * 10 + " ms",
        ms / 10 + " ms",
        "Одна секунда содержит 1000 миллисекунд.",
      ];
  }
  const receiver = primary.sel;
  if (receiver.includes("::") || receiver.includes("nth-child"))
    return [
      "Куда в этом примере адресована декларация " +
        primary.key +
        ": " +
        v +
        "?",
      receiver,
      ".stage > header",
      ".box + footer",
      primary.help +
        " Селектор перед фигурными скобками определяет цель правила.",
    ];
  const meanings = distinct(
    shuffled(
      optionsFor(a).main.filter((x) => x !== v),
      seed,
    ).map((x) => describe(a, x)),
  ).filter((t) => t !== primary.help && t.length < 185);
  const distractors = distinct([...meanings, ...Object.values(sources)])
    .filter((x) => x !== primary.help)
    .slice(0, 2);
  return [
    "Как в справочнике объясняется " + primary.key + ": " + v + "?",
    primary.help,
    ...distractors,
    a.desc +
      ". " +
      (lesson.note || "Проверьте действие в сравнении с другим значением."),
  ];
}
export function valueGames(lesson, attempt = 0) {
  const { a, v, primary } = lesson;
  const seed = a.n + ":" + v + ":" + attempt;
  const { main, all } = optionsFor(a);
  const pool = distinct([
    ...shuffled(isCascade(v) ? all.filter(isCascade) : main, seed),
    ...all,
  ]).filter((x) => x !== v);
  const alternatives = pool.filter((x) => describe(a, x) !== primary.help);
  const candidates = distinct([...alternatives, ...pool]).filter(
    (x) => isCascade(v) === isCascade(x),
  );
  const options = [v, ...(candidates.length ? candidates : pool).slice(0, 2)];
  const question = challenge(lesson, seed);
  const fields =
    lesson.supported && !isCascade(v) ? numericFields(primary.key, v) : [];
  const field = fields.find(
    (f) =>
      f.max > f.min &&
      f.value >= f.min &&
      f.value <= f.max &&
      [f.min, f.max].every((x) =>
        CSS.supports(primary.key, withNumbers(v, { [f.index]: x + f.unit })),
      ),
  );
  const split = /^[a-zA-Z\d.%-]+(?: [a-zA-Z\d.%-]+){1,4}$/.test(v)
    ? v.split(" ")
    : [v];
  const pieces = [primary.key, ":", ...split, ";"];
  const steps = [
    {
      name: "Узнай эффект",
      type: "match",
      prompt: "Какое значение из статьи использовано в образце?",
      options: shuffled(options, seed),
      answer: v,
      why: primary.help,
    },
    {
      name: "Собери CSS",
      type: "assemble",
      prompt:
        "Соберите декларацию для " +
        primary.sel +
        ". Завершите её точкой с запятой.",
      pieces,
      answer: pieces.join("\n"),
      why: "Сначала имя свойства, затем двоеточие и значение. Точка с запятой отделяет декларации.",
    },
    {
      name: "Разберись",
      type: "reason",
      prompt: question[0],
      options: shuffled(question.slice(1, 4), seed + "why"),
      answer: question[1],
      why: question[4],
    },
  ];
  if (field)
    steps.push({
      name: "Настрой",
      type: "tune",
      prompt:
        "Верните исходное значение параметра «" +
        field.label +
        "». Сопоставьте результат с образцом.",
      field,
      answer: field.value,
      why: primary.help,
    });
  else if (!lesson.supported) {
    const negative = (attempt + a.n.length + v.length) % 2 === 0;
    const code =
      ".tag { color: coral; }\n@supports " +
      (negative ? "not " : "") +
      "(" +
      primary.key +
      ": " +
      v +
      ") {\n  .tag { color: teal; }\n}";
    steps.push({
      name: "Поддержка",
      type: "supports",
      prompt: "Какой цвет получит надпись в этом браузере?",
      code,
      options: shuffled(["coral", "teal"], seed),
      answer: negative ? "teal" : "coral",
      why:
        "Браузер не принимает эту пару свойства и значения. " +
        (negative
          ? "Условие not истинно, применяется второе правило."
          : "Блок @supports пропускается, остаётся первое правило."),
    });
  } else {
    const competitor = options.find((x) => x !== v);
    const names = shuffled([v, competitor], seed + "order");
    const mode = (attempt + a.n.length + v.length) % 3;
    const code =
      (mode === 1 ? "div.box" : ".box") +
      " { " +
      primary.key +
      ": " +
      names[0] +
      (mode === 2 ? " !important" : "") +
      "; }\n.box { " +
      primary.key +
      ": " +
      names[1] +
      "; }";
    steps.push({
      name: "Каскад",
      type: "cascade",
      prompt:
        "Оба правила подходят к div.box. Какая запись получит приоритет до разрешения значения?",
      code,
      options: shuffled(names, seed + "pick"),
      answer: names[mode ? 0 : 1],
      why: [
        "При равной важности и специфичности в одном слое побеждает более позднее правило.",
        "Селектор div.box специфичнее .box, так как дополнительно содержит имя тега.",
        "Декларация с !important приоритетнее обычной в этих двух авторских правилах.",
      ][mode],
    });
  }
  return steps.map((step, i) => ({ ...step, id: gameId(a, v, i) }));
}
