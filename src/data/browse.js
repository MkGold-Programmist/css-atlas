export const basics =
  "color background-color font-size font-weight text-align width height padding margin border border-radius box-shadow display gap justify-content align-items position transform transition animation".split(
    " ",
  );
export const synonyms = {
  "обрезать текст": "text-overflow",
  многоточие: "text-overflow",
  троеточие: "text-overflow",
  "по центру": "justify-content align-items text-align place-items",
  расстояние: "gap margin padding",
  перенос: "white-space overflow-wrap flex-wrap",
  тень: "box-shadow text-shadow drop-shadow()",
  сеткой: "grid display grid-template-columns",
  скругление: "border-radius",
  прозрачность: "opacity",
  поворот: "rotate transform",
  фон: "background background-color",
  размытие: "filter backdrop-filter blur()",
};
export function group({ n, type, cat }) {
  if (type === "properties") return cat;
  if (type === "selectors")
    return n.startsWith("::")
      ? "Псевдоэлементы"
      : /child|of-type|:root|:empty/.test(n)
        ? "Структура"
        : n.startsWith(":")
          ? "Состояния и условия"
          : /Attribute/.test(n)
            ? "Атрибуты"
            : /combinator|separator/.test(n)
              ? "Комбинаторы"
              : "Базовые";
  if (type === "units")
    return /^cq/.test(n)
      ? "Контейнер"
      : /^[sld]?v/.test(n)
        ? "Окно"
        : /^(px|cm|mm|in|Q|pt|pc)$/.test(n)
          ? "Абсолютные длины"
          : /^(deg|turn|rad|grad)$/.test(n)
            ? "Углы"
            : /^(ms|s)$/.test(n)
              ? "Время"
              : /Hz/.test(n)
                ? "Частота"
                : /^(dp|x)/.test(n)
                  ? "Разрешение"
                  : n === "fr"
                    ? "Доли сетки"
                    : n === "%"
                      ? "Проценты"
                      : "Шрифт";
  if (type === "atRules")
    return /media|container|supports/.test(n)
      ? "Условия"
      : /font/.test(n)
        ? "Шрифты"
        : /keyframes|transition|starting/.test(n)
          ? "Движение"
          : /scope|layer|property/.test(n)
            ? "Каскад"
            : /import|namespace|charset/.test(n)
              ? "Подключение"
              : "Другие правила";
  return /gradient/.test(n)
    ? "Градиенты"
    : /color|rgb|hsl|lab|lch|hwb|alpha|cmyk/.test(n)
      ? "Цвет"
      : /repeat|minmax|fit-content/.test(n)
        ? "Сетка"
        : /translate|rotate|skew|scale|matrix|perspective/.test(n)
          ? "Преобразования"
          : /circle|ellipse|path|polygon|rect|inset|shape|ray/.test(n)
            ? "Геометрия"
            : /^(var|env|attr)/.test(n)
              ? "Переменные"
              : /blur|shadow|contrast|grayscale|brightness|invert|saturate|sepia|opacity/.test(
                    n,
                  )
                ? "Фильтры"
                : /^(calc|abs|a?sin|a?cos|a?tan|pow|log|exp|min|max|clamp|hypot|round|sign|sqrt|mod|rem|progress|random)/.test(
                      n,
                    )
                  ? "Расчёты"
                  : "Другие функции";
}
export function belongs(a, category) {
  if (category === "Grid" || category === "Flexbox")
    return (
      a.type === "properties" &&
      (a.n.startsWith(category === "Grid" ? "grid" : "flex") ||
        /^(display|gap|row-gap|column-gap|order|align-|justify-|place-)/.test(
          a.n,
        ))
    );
  return !category || group(a) === category;
}
export function parentLink(a) {
  return "#/?type=" + a.type + "&category=" + encodeURIComponent(group(a));
}
