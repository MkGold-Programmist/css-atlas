import {
  tags,
  tagByName,
  globalAttributes,
  inputTypes,
} from "../data/htmlTags.js";
import { splitAttribute } from "./tagTools.js";

// Готовые варианты для атрибутов, у которых их немного. Остальные — число, адрес или свой текст.
const choices = {
  target: {
    _self: "в этой же вкладке",
    _blank: "в новой вкладке",
    _parent: "в странице, которая держит iframe",
    _top: "во всём окне",
  },
  loading: { lazy: "загрузить, когда докрутят", eager: "загрузить сразу" },
  method: {
    get: "данные видны в адресе",
    post: "данные внутри запроса",
    dialog: "закрыть окно dialog",
  },
  autocomplete: { on: "браузер подсказывает", off: "без подсказок" },
  dir: {
    ltr: "слева направо",
    rtl: "справа налево",
    auto: "решит браузер по тексту",
  },
  scope: {
    col: "для столбца",
    row: "для строки",
    colgroup: "для группы столбцов",
    rowgroup: "для группы строк",
  },
  shape: {
    rect: "прямоугольник",
    circle: "круг",
    poly: "многоугольник",
    default: "вся картинка",
  },
  kind: {
    subtitles: "перевод речи",
    captions: "речь и звуки",
    descriptions: "описание картинки",
    chapters: "главы",
    metadata: "для скриптов",
  },
  closedby: {
    any: "щелчком мимо или Esc",
    closerequest: "только Esc",
    none: "только кнопкой",
  },
  draggable: { true: "можно тащить", false: "нельзя" },
  translate: { yes: "переводить", no: "не переводить" },
  contenteditable: {
    "": "можно править",
    "plaintext-only": "только простой текст",
    false: "нельзя",
  },
  popover: {
    auto: "закроется щелчком мимо",
    manual: "закрывается только кнопкой",
    hint: "маленькая подсказка",
  },
  rel: {
    stylesheet: "файл стилей",
    icon: "иконка вкладки",
    preload: "загрузить заранее",
    canonical: "главный адрес страницы",
  },
  "ol.type": {
    1: "1, 2, 3",
    a: "a, b, c",
    A: "A, B, C",
    i: "i, ii, iii",
    I: "I, II, III",
  },
  "button.type": {
    submit: "отправляет форму",
    button: "ничего не делает сама",
    reset: "очищает форму",
  },
  "input.type": Object.fromEntries(inputTypes.map(([k, v]) => [k, v])),
  "meta.name": {
    description: "описание для поиска",
    viewport: "масштаб на телефоне",
    "theme-color": "цвет панели браузера",
    author: "автор",
  },
};
const numbers = {
  width: 600,
  height: 600,
  colspan: 6,
  rowspan: 6,
  span: 6,
  start: 99,
  maxlength: 200,
  rows: 12,
  size: 10,
  tabindex: 1,
  max: 200,
  low: 100,
  high: 100,
  optimum: 100,
};
const addresses = new Set(["href", "src", "poster", "cite", "action", "data"]);
const names = new Set(["id", "class", "name", "for"]);
const reflected = {
  for: "htmlFor",
  class: "className",
  colspan: "colSpan",
  rowspan: "rowSpan",
  tabindex: "tabIndex",
  contenteditable: "contentEditable",
  maxlength: "maxLength",
  readonly: "readOnly",
  datetime: "dateTime",
  closedby: "closedBy",
  novalidate: "noValidate",
  srclang: "srclang",
  autofocus: "autofocus",
};

export function kindOf(tag, { name, value }) {
  const list =
    choices[tag + "." + name] ||
    (["type", "name"].includes(name) ? null : choices[name]);
  if (list) return { kind: "choice", list };
  if (value === null) return { kind: "flag" };
  if (name === "value" && ["li", "progress", "meter"].includes(tag))
    return { kind: "number", max: 100 };
  if (name in numbers && !(tag === "svg"))
    return { kind: "number", max: numbers[name] };
  if (addresses.has(name)) return { kind: "address" };
  if (names.has(name)) return { kind: "name" };
  return { kind: "text" };
}
export const kindNames = {
  choice: "Выбор из списка",
  flag: "Включить или нет",
  number: "Число",
  address: "Адрес",
  name: "Имя",
  text: "Текст",
};
const blank = () => document.implementation.createHTMLDocument("");
// Ставим атрибут настоящему элементу и спрашиваем браузер, что он понял.
function seen(tag, name, value) {
  const el = blank().createElement(tag);
  el.setAttribute(name, value);
  const key = reflected[name] || name;
  return key in el ? el[key] : undefined;
}
const plural = (n, one, few, many) =>
  n +
  " " +
  (n % 10 === 1 && n % 100 !== 11
    ? one
    : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20)
      ? few
      : many);
// Ответ вида [принято, объяснение]. Вторая часть всегда говорит, что увидит браузер.
export function verdict(tag, item, value) {
  const { name } = item,
    { kind, list } = kindOf(tag, item),
    v = value ?? "";
  if (kind === "flag")
    return v
      ? [
          false,
          "Значение здесь не нужно. Даже " +
            name +
            '="false" включает атрибут, выключить его можно только удалением.',
        ]
      : [true, "Атрибут есть, значит включено."];
  if (kind === "choice") {
    const key = Object.keys(list).find(
      (k) => k.toLowerCase() === v.trim().toLowerCase(),
    );
    if (key !== undefined && v === v.trim())
      return [true, (key || "без значения") + ": " + list[key] + "."];
    if (name === "target" && v && v[0] !== "_")
      return [
        true,
        "Своё имя вкладки. Ссылки с таким же именем откроются в ней.",
      ];
    if (["rel", "name", "autocomplete"].includes(name))
      return [
        !!v.trim(),
        v.trim()
          ? "Это не самое частое значение. Проверьте, что написали его верно."
          : "Пустое значение ничего не сообщает.",
      ];
    const real = seen(tag, name, v);
    return [
      false,
      "Браузер не знает «" +
        v +
        "»" +
        (typeof real === "string" && real && real !== v
          ? " и возьмёт обычное значение: " + real + "."
          : " и не станет его учитывать."),
    ];
  }
  if (kind === "number") {
    if (/^-?\d+(\.\d+)?$/.test(v)) {
      if (Number(v) < 0 && !["tabindex", "start", "value"].includes(name))
        return [false, "Меньше нуля нельзя, браузер это пропустит."];
      if (
        v.includes(".") &&
        !["value", "max", "low", "high", "optimum"].includes(name)
      )
        return [false, "Нужно целое число. Дробную часть браузер отбросит."];
      return [
        true,
        ["width", "height"].includes(name)
          ? "Это " + v + " пикселей."
          : "Число понятно браузеру.",
      ];
    }
    if (/^\d+\s*px$/.test(v))
      return [
        false,
        "Единицы здесь не пишут: просто " +
          parseInt(v) +
          ". Слово px нужно только в CSS.",
      ];
    return [
      false,
      v ? "Здесь нужно число, например " + item.value + "." : "Впишите число.",
    ];
  }
  if (kind === "address") {
    if (!v.trim()) return [false, "Адрес пустой."];
    if (/\s/.test(v.trim()))
      return [false, "В адресе есть пробел. Уберите его или замените на %20."];
    if (/^www\./i.test(v))
      return [
        false,
        "Без https:// браузер будет искать файл с таким именем на вашем же сайте.",
      ];
    if (/^javascript:/i.test(v))
      return [
        false,
        "Так код в ссылки не пишут. Для действия возьмите button.",
      ];
    if (v[0] === "#")
      return [
        true,
        v === "#"
          ? "Ссылка на начало этой страницы."
          : "Переход к элементу с id «" + v.slice(1) + "» на этой странице.",
      ];
    if (/^mailto:/i.test(v)) return [true, "Откроет почту."];
    if (/^tel:/i.test(v)) return [true, "Предложит позвонить."];
    if (/^(https?:)?\/\//i.test(v)) {
      try {
        return [true, "Другой сайт: " + new URL(v, "https://a.a").host + "."];
      } catch {
        return [false, "Адрес записан с ошибкой."];
      }
    }
    return [
      true,
      v[0] === "/"
        ? "Путь от корня вашего сайта."
        : "Файл рядом с этой страницей.",
    ];
  }
  if (name === "class") {
    const n = v.trim().split(/\s+/).filter(Boolean);
    return n.length
      ? [
          true,
          plural(n.length, "класс", "класса", "классов") +
            ". В CSS: " +
            n.map((c) => "." + CSS.escape(c)).join(" и "),
        ]
      : [false, "Впишите имя класса."];
  }
  if (["id", "for", "name"].includes(name)) {
    if (!v.trim()) return [false, "Впишите имя."];
    if (name === "id" && /\s/.test(v))
      return [
        false,
        "В id не бывает пробелов. Возьмите дефис: " +
          v.trim().replace(/\s+/g, "-"),
      ];
    if (name === "id" && /^\d/.test(v))
      return [true, "Работает, но в CSS имя с цифры писать неудобно."];
    return [
      true,
      name === "id"
        ? "В CSS: #" + CSS.escape(v)
        : name === "for"
          ? "Найдёт поле с таким id."
          : "Имя понятно.",
    ];
  }
  if (name === "lang" || name === "srclang") {
    try {
      const [code] = Intl.getCanonicalLocales(v);
      const title = new Intl.DisplayNames(["ru"], { type: "language" }).of(
        code,
      );
      return title && title.toLowerCase() !== code.toLowerCase()
        ? [true, "Язык: " + title + "."]
        : [false, "Такого языка браузер не знает. Примеры: ru, tg, en."];
    } catch {
      return [false, "Нужен код языка, например ru, tg или en."];
    }
  }
  if (name === "alt")
    return [
      true,
      v.trim()
        ? "Этот текст прочитают вслух, если картинку не видно."
        : "Пустой alt означает: картинка только для красоты, её можно пропустить.",
    ];
  if (name === "datetime") {
    const ok =
      /^\d{4}(-\d\d(-\d\d([T ]\d\d:\d\d.*)?)?)?$|^\d\d:\d\d/.test(v) &&
      (/^\d\d:/.test(v) || !isNaN(new Date(v)));
    return ok
      ? [true, "Программы поймут эту дату."]
      : [false, "Запишите как 2027-03-21 или 18:30."];
  }
  if (name === "media") {
    const q = matchMedia(v).media;
    return q === "not all"
      ? [false, "Условие записано с ошибкой."]
      : [
          true,
          matchMedia(v).matches
            ? "Сейчас условие выполняется."
            : "Сейчас условие не выполняется.",
        ];
  }
  if (name === "style") {
    const box = blank().createElement("i");
    box.setAttribute("style", v);
    const want = v.split(";").filter((x) => x.trim()).length;
    return box.style.length && want
      ? [true, "Браузер понял: " + box.style.cssText.slice(0, 90)]
      : [false, "Нужна запись как в CSS: color: crimson"];
  }
  return v.trim()
    ? [true, "Подойдёт любой текст."]
    : [false, "Пустое значение здесь ничего не даёт."];
}
// Меняет или добавляет значение в первом таком теге примера.
export function setAttribute(html, tag, name, value) {
  const open = new RegExp(
    "<" + tag + "(?=[\\s>/])((?:\"[^\"]*\"|'[^']*'|[^\"'>])*)>",
    "i",
  ).exec(html);
  if (!open) return html;
  const safe = name.replace(/[^\w-]/g, "");
  const written =
    value === null ||
    (value === "" && kindOf(tag, { name, value: null }).kind === "flag")
      ? name
      : name +
        '="' +
        value.replace(/&/g, "&amp;").replace(/"/g, "&quot;") +
        '"';
  const old = new RegExp(
    "(^|\\s)" +
      safe +
      "(?:\\s*=\\s*(?:\"[^\"]*\"|'[^']*'|[^\\s\"'>]+))?(?=[\\s/]|$)",
    "i",
  );
  const next = old.test(open[1])
    ? open[1].replace(old, (_, gap) => gap + written)
    : open[1].replace(/\s*(\/?)$/, (_, end) => " " + written + end);
  const at = open.index + 1 + tag.length;
  return html.slice(0, at) + next + html.slice(at + open[1].length);
}
export function readAttribute(html, tag, name) {
  const box = document.createElement("template");
  box.innerHTML = html;
  return box.content.querySelector(tag)?.getAttribute(name) ?? null;
}
let list;
// Все атрибуты сайта: имя, объяснение и теги, которые его принимают.
export function allAttributes() {
  if (list) return list;
  const map = new Map();
  for (const raw of globalAttributes) {
    const a = splitAttribute(raw);
    map.set(a.name, { ...a, everywhere: true, uses: [] });
  }
  for (const t of tags)
    for (const raw of t.attrs) {
      const a = splitAttribute(raw);
      if (!map.has(a.name))
        map.set(a.name, { ...a, everywhere: false, uses: [] });
      map.get(a.name).uses.push({ tag: t, ...a });
    }
  return (list = [...map.values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  ));
}
export const attributeURL = (name) =>
  "#/attributes?name=" + encodeURIComponent(name);
// На чём показать атрибут, который подходит любому тегу.
export const demoFor = (a) =>
  a.uses.find((u) => !u.tag.demo) || { tag: tagByName("p"), ...a };
