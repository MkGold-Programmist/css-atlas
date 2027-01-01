// Витрина: каждый элемент — обычный HTML-файл в src/showcase. Первая строка: описание и что можно настроить.
// Новый элемент: положить туда ещё один файл. Чтобы поставить его повыше, добавьте имя в order.
const files = import.meta.glob("../showcase/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
});
const order =
  "holo owl-login page-pamir daynight vinyl carousel tabbar teapot neon bento page-sound beam coverflow tea plane waves pricing page-studio radial photos todo aurora dock wave-text keycap mood page-cafe liquid stack slider cubes extrude accordion hold reading ticket-button horizon curtain-menu orbit otp marquee compare mesh skeleton words".split(
    " ",
  );
function parse(path, raw) {
  const id = path.split("/").pop().replace(".html", "");
  const end = raw.indexOf("-->");
  const meta = JSON.parse(raw.slice(4, end));
  const [, css, html] = /<style>\n?([\s\S]*?)<\/style>\s*([\s\S]*)$/.exec(
    raw.slice(end + 3),
  );
  return {
    id,
    need: "",
    ...meta,
    css: css.replace(/^ {2}/gm, "").trim(),
    html: html.trim(),
    tune: knobs(meta.tune || {}, css),
  };
}
// Ручки настройки. Начальное значение берём из самого CSS, поэтому второй раз его писать не нужно.
function knobs(tune, css) {
  return Object.entries(tune).map(([name, about]) => {
    const value = new RegExp(name + ":\\s*([^;]+);").exec(css)[1].trim();
    if (!Array.isArray(about))
      return {
        name,
        label: about,
        color: true,
        start: value.length === 4 ? value.replace(/[\da-f]/gi, "$&$&") : value,
      };
    const [label, min, max, step] = about;
    return {
      name,
      label,
      min,
      max,
      step,
      start: parseFloat(value),
      unit: value.replace(/^-?[\d.]+/, ""),
    };
  });
}
const rank = (x) => (order.includes(x.id) ? order.indexOf(x.id) : 999);
export const showcase = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .sort((a, b) => rank(a) - rank(b));
export const showcaseById = (id) => showcase.find((x) => x.id === id);
export const showcaseURL = (x) => "#/showcase/" + x.id;
// Готовый код с выбранными значениями: меняем только первое объявление переменной.
export const tuned = (x, values) =>
  x.tune.reduce(
    (css, k) =>
      values[k.name] === undefined
        ? css
        : css.replace(
            new RegExp("(" + k.name + ":\\s*)[^;]+;"),
            (_, head) => head + values[k.name] + (k.unit || "") + ";",
          ),
    x.css,
  );
export const calmCSS = `
/* Человек просил меньше движения */
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}`;
const names = (x) =>
  (x.names ||= new Set(
    [...x.css.matchAll(/(?:^|[;{\s])(-?[a-z][a-z-]+)\s*:/g)].map((m) => m[1]),
  ));
const tagsOf = (x) =>
  (x.tags ||= new Set(
    [...x.html.matchAll(/<([a-z][a-z0-9]*)/g)].map((m) => m[1]),
  ));
// Особые приёмы ищем по тексту: у них нет своего имени свойства.
const tricks =
  "@property :has() @supports color-mix() clamp() conic-gradient() repeating-linear-gradient() radial-gradient() @keyframes calc() var() :focus-visible :checked ::before counter() blur() drop-shadow() cos() sin()".split(
    " ",
  );
export const uses = (x, name) =>
  names(x).has(name) ||
  (tricks.includes(name) && x.css.includes(name.replace(/\)$/, "")));
export const ingredients = (x) => [
  ...tricks.filter((n) => uses(x, n)),
  ...names(x),
];
// Три примера к странице свойства или тега. У разных страниц они разные.
export function related({ property, tag }, count = 3) {
  const list = showcase.filter((x) =>
    tag ? tagsOf(x).has(tag) : uses(x, property),
  );
  let shift = 0;
  for (const c of property || tag) shift += c.charCodeAt(0);
  // Страницы целиком показываем, только если мелких примеров не хватило.
  const small = list.filter((x) => !x.page),
    pool = small.length >= count ? small : list;
  return pool.length <= count
    ? pool
    : Array.from(
        { length: count },
        (_, i) =>
          pool[(shift + i * Math.ceil(pool.length / count)) % pool.length],
      ).filter((x, i, all) => all.indexOf(x) === i);
}
