// Only expose complete numeric tokens, never fragments of a hex color or identifier.
const token =
  /(?<![\w.#-])-?(?:\d*\.)?\d+(?:px|r?em|%|v[wh]|deg|turn|ms|s|fr)?(?![\w.%])/g;
function bounds(n, unit, num, v, i) {
  const signed =
    /^(margin|inset|left|right|top|bottom|translate|transform|rotate|letter-spacing|word-spacing|outline-offset|order|z-index)|delay$/.test(
      n,
    );
  if (unit === "deg") return [-360, 360, 1];
  if (unit === "turn") return [-1, 1, 0.005];
  if (unit === "ms") return [0, 3000, 10];
  if (unit === "s") return [0, 8, 0.1];
  if (unit === "fr") return [0.1, 6, 0.1];
  if (unit === "em" || unit === "rem") return [signed ? -4 : 0, 8, 0.05];
  if (unit === "%" || unit === "vw" || unit === "vh")
    return [signed ? -100 : 0, unit === "%" && num > 100 ? 300 : 100, 1];
  if (unit === "px")
    return [
      signed ? -100 : 0,
      /width|height|size/.test(n) && n !== "font-size" ? 480 : 120,
      1,
    ];
  if (n === "font-weight") return [100, 900, 100];
  if (n.endsWith("opacity") || /^(sepia|grayscale|invert)\(/.test(v))
    return [0, 1, 0.01];
  if (
    ["scale", "line-height"].includes(n) ||
    /^(scale|brightness|contrast|saturate)\(/.test(v)
  )
    return [0, 3, 0.05];
  if (n === "aspect-ratio") return [1, 24, 1];
  if (n === "flex" && i < 2) return [0, 6, 1];
  if (n === "order" || n === "z-index") return [-10, 10, 1];
  return [0, 12, 1];
}
function names(n, v, count) {
  if (n.includes("radius"))
    return count === 1
      ? ["Радиус"]
      : v.includes("/")
        ? ["По горизонтали", "По вертикали"]
        : count === 2
          ? ["Верхний левый и нижний правый", "Два других угла"]
          : ["Слева сверху", "Справа сверху", "Справа снизу", "Слева снизу"];
  if (/^(margin|padding)$/.test(n) && !v.includes("("))
    return [
      [],
      ["Отступ"],
      ["По вертикали", "По горизонтали"],
      ["Сверху", "По бокам", "Снизу"],
      ["Сверху", "Справа", "Снизу", "Слева"],
    ][count];
  if (n === "flex") return ["Рост", "Сжатие", "Базовый размер"];
  if (n === "aspect-ratio") return ["Ширина", "Высота"];
  if (n === "gap")
    return count === 1 ? ["Промежуток"] : ["Между рядами", "Между колонками"];
  if (v.startsWith("clamp(")) return ["Минимум", "Гибкий размер", "Максимум"];
  if (v.startsWith("repeat(") && /^repeat\(\d/.test(v))
    return ["Повторы", "Размер дорожки"];
  if (n.endsWith("-shadow"))
    return ["Сдвиг по X", "Сдвиг по Y", "Размытие", "Расширение"];
  return [];
}
export function numericFields(n, v) {
  if (/["'#]/.test(v) && !/shadow|border|outline|gradient|decoration/.test(n))
    return [];
  if (/url\(|cubic-bezier|steps\(|rgb\(|hsl\(|oklch\(/.test(v)) return [];
  const tokens = [...v.matchAll(token)];
  if (tokens.length > 4) return [];
  const labels = names(n, v, tokens.length);
  return tokens.flatMap(([raw], i) => {
    const num = parseFloat(raw);
    let unit = raw.replace(/^-?[\d.]+/, "");
    if (
      !unit &&
      num === 0 &&
      CSS.supports(
        n,
        v.slice(0, tokens[i].index) +
          "1px" +
          v.slice(tokens[i].index + raw.length),
      ) &&
      !CSS.supports(
        n,
        v.slice(0, tokens[i].index) +
          "1" +
          v.slice(tokens[i].index + raw.length),
      )
    )
      unit = "px";
    let [min, max, step] = bounds(n, unit, num, v, i);
    const replace = (x) =>
      v.slice(0, tokens[i].index) +
      x +
      unit +
      v.slice(tokens[i].index + raw.length);
    if (!CSS.supports(n, replace(min))) min = 0;
    if (!CSS.supports(n, replace(min))) min = 1;
    if (!CSS.supports(n, replace(max)) || !CSS.supports(n, replace(min)))
      return [];
    return [
      {
        index: i,
        min: Math.min(min, num),
        max: Math.max(max, num),
        step,
        value: num,
        unit,
        label:
          labels[i] ||
          (tokens.length === 1 ? "Значение" : "Параметр " + (i + 1)),
      },
    ];
  });
}
export function withNumbers(v, edits) {
  let i = 0;
  return v.replace(token, (raw) => edits[i++] ?? raw);
}

// Свойства, где значение пишут сами: размер, число, угол или время.
const words =
  /^(background|text-decoration|font|font-weight|animation|transition|offset|mask|-webkit-mask|text-emphasis|view-transition.*)$/;
const known = new Map();
export function typedKey(key) {
  if (!known.has(key))
    known.set(
      key,
      !words.test(key) &&
        ["13px", "13", "0.5", "300ms", "13deg"].some((v) =>
          CSS.supports(key, v),
        ),
    );
  return known.get(key);
}
export function cleanTyped(key, raw) {
  const text = raw.trim().replace(/(\d),(\d)/g, "$1.$2");
  if (!text) return { value: null };
  if (/[;{}\\]|url\s*\(/i.test(text) || text.length > 120)
    return { error: "Только само значение, без точки с запятой" };
  if (CSS.supports(key, text)) return { value: text };
  // Забытая единица: 24 превращаем в 24px.
  const fixed = text.replace(/(?<![\w.#%-])(-?\d*\.?\d+)(?![\w.%])/g, "$1px");
  if (fixed !== text && CSS.supports(key, fixed)) return { fixed };
  if (/^-/.test(text) && CSS.supports(key, text.slice(1)))
    return { error: "Отрицательное значение здесь не работает" };
  if (/\d\s+(px|r?em|%|v[wh]|fr|deg|m?s)\b/.test(text))
    return { error: "Уберите пробел между числом и единицей" };
  return { error: "Такое значение браузер не примет" };
}
