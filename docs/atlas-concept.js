const $ = (id) => document.getElementById(id);
const tabs = ["Свойства", "Селекторы", "Функции", "@-правила", "Единицы"];
const signs = ["{ }", ":", "ƒ", "§", "↔"];
const items = [];
function add(
  type,
  group,
  name,
  caption,
  kind,
  property,
  values,
  descriptions,
  keywords = "",
) {
  items.push({
    type,
    group,
    name,
    caption,
    kind,
    property,
    values: values.split("|"),
    descriptions: descriptions.split("|"),
    keywords,
  });
}
add(
  0,
  "Границы",
  "border-radius",
  "Скругление углов",
  "block",
  "border-radius",
  "24px|0|50%",
  "У всех четырёх углов радиус 24 пикселя. Попробуйте заменить 24px на 8px.|Углы снова прямые. Сравните с небольшим радиусом 8px.|Радиусы равны половине ширины и высоты. Прямоугольник превращается в эллипс, квадрат — в круг.",
  "круг",
);
add(
  0,
  "Flexbox",
  "gap",
  "Между карточками",
  "tiles",
  "gap",
  "16px|0|32px",
  "Между соседними карточками по 16 пикселей. К внешним краям ничего не добавляется.|Промежутки исчезают, а внутренние отступы контейнера остаются.|В ряду три карточки и два промежутка. Вместе они занимают 64 пикселя.",
  "отступы расстояние",
);
add(
  0,
  "Текст",
  "text-overflow",
  "Длинное имя файла",
  "file",
  "text-overflow",
  "ellipsis|clip",
  "Многоточие показывает, что имя обрезано. Здесь ширина ограничена, включены overflow: hidden и white-space: nowrap.|Текст обрезается точно на границе. Полное имя остаётся в разметке.",
  "троеточие многоточие обрезать",
);
add(
  0,
  "Эффекты",
  "box-shadow",
  "Тень под элементом",
  "block",
  "box-shadow",
  "0 12px 24px #8454df88|8px 8px #613da4|none",
  "Тень опущена на 12px и размыта на 24px. Первое число отвечает за горизонтальный сдвиг.|Сдвиг вправо и вниз одинаковый. Размытие не задано, край остаётся чётким.|Тень убрана. Размер блока не изменился.",
  "объем объём",
);
add(
  0,
  "Текст",
  "letter-spacing",
  "Интервал букв",
  "text",
  "letter-spacing",
  "3px|0|6px",
  "Между буквами добавлено по три пикселя.|Дополнительного интервала нет.|Слово растягивается, форма букв остаётся прежней.",
  "расстояние",
);
add(
  0,
  "Эффекты",
  "opacity",
  "Прозрачность",
  "block",
  "opacity",
  "0.5|0.2|1",
  "Наполовину прозрачный блок пропускает фон страницы.|Видно только 20% исходной непрозрачности.|Точки под блоком не видны.",
);
add(
  0,
  "Движение",
  "transform",
  "Поворот и масштаб",
  "block",
  "transform",
  "rotate(-12deg)|scale(1.3)|translateX(32px)",
  "Поворот на 12 градусов против часовой стрелки вокруг центра.|Блок становится на 30% крупнее. Место в раскладке не меняется.|Блок перемещается вправо от исходной позиции.",
  "анимация",
);
add(
  0,
  "Движение",
  "animation",
  "Готовые движения",
  "block",
  "animation",
  "rise 1s ease-out|pulse 1s ease|sway 1s ease",
  "Появление снизу. Прозрачность и высота меняются одновременно.|Пульс. На середине пути блок увеличен, в конце возвращается к исходному размеру.|Покачивание. Поворот сначала идёт влево, затем вправо.",
  "анимация появление покачивание пульс",
);
add(
  1,
  "Структура",
  ":nth-child()",
  "Выбор по номеру",
  "tiles",
  "selector",
  ":nth-child(2)|:nth-child(odd)|:nth-child(even)",
  "Подсвечена вторая карточка. Отсчёт начинается с единицы.|Нечётные позиции — первая и третья.|Из трёх карточек только вторая стоит на чётной позиции.",
);
add(
  1,
  "Структура",
  ":first-child",
  "Первый или последний",
  "tiles",
  "selector",
  ":first-child|:last-child",
  "Подсвечен первый ребёнок контейнера.|Подсвечен последний ребёнок контейнера.",
);
add(
  1,
  "Классы",
  ".active",
  "Карточка с классом",
  "tiles",
  "selector",
  ".active|:not(.active)",
  "Класс active есть только у карточки B.|Выбраны все карточки без класса active.",
);
add(
  2,
  "Размеры",
  "clamp()",
  "Границы размера",
  "text",
  "font-size",
  "clamp(16px, 4vw, 36px)|clamp(12px, 2vw, 24px)",
  "Размер букв зависит от ширины окна и остаётся между 16px и 36px.|Нижняя граница — 12px, верхняя — 24px. Измените ширину окна.",
);
add(
  2,
  "Цвет",
  "linear-gradient()",
  "Переход цвета",
  "block",
  "background-image",
  "linear-gradient(90deg, coral, violet)|linear-gradient(180deg, coral, violet)",
  "Цвет меняется слева направо.|После поворота на 90 градусов переход идёт сверху вниз.",
  "градиент",
);
add(
  2,
  "Геометрия",
  "rotate()",
  "Угол поворота",
  "block",
  "transform",
  "rotate(30deg)|rotate(-15deg)",
  "Положительный угол поворачивает блок по часовой стрелке.|Отрицательный угол разворачивает его в другую сторону.",
);
add(
  3,
  "Анимации",
  "@keyframes",
  "Ключевые кадры",
  "block",
  "animation",
  "pulse 1s ease|sway 1s ease|rise 1s ease-out",
  "В середине анимации pulse масштаб достигает 1.28, затем возвращается к единице.|Два промежуточных кадра наклоняют карточку в разные стороны.|Первый кадр смещён вниз на 40px и полностью прозрачен.",
  "движение",
);
add(
  3,
  "Условия",
  "@media",
  "Ширина экрана",
  "tiles",
  "media",
  "600px|900px|1440px",
  "Порог условия — 600px.|Порог условия — 900px.|Порог условия — 1440px.",
  "адаптивность",
);
add(
  4,
  "Шрифт",
  "rem",
  "От корневого шрифта",
  "text",
  "font-size",
  "1rem|1.5rem|2rem",
  "Один корневой размер шрифта.|Размер шрифта в полтора раза больше корневого.|Два корневых размера шрифта.",
);
add(
  4,
  "Шрифт",
  "em",
  "От родительского шрифта",
  "text",
  "font-size",
  "1em|1.5em|2em",
  "Для font-size база — шрифт родителя. Здесь это 15px.|Размер букв составляет 22,5px при родительских 15px.|Размер букв составляет 30px при родительских 15px.",
);
add(
  4,
  "Длина",
  "px",
  "Пиксели CSS",
  "text",
  "font-size",
  "16px|24px|36px",
  "Кегль равен 16 пикселям CSS.|Кегль равен 24 пикселям CSS.|Кегль равен 36 пикселям CSS.",
);
add(
  4,
  "Углы",
  "deg",
  "Градусы",
  "block",
  "transform",
  "rotate(15deg)|rotate(45deg)|rotate(90deg)",
  "Небольшой поворот на 15 градусов.|Одна восьмая оборота.|Четверть оборота.",
);
let type = 0,
  group = "Часто нужны",
  item,
  shown = [],
  off = false;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const $cards = $("cards"),
  query = $("search"),
  field = $("value"),
  scene = $("scene");
function button(label, active, handler) {
  const b = document.createElement("button");
  b.textContent = label;
  b.setAttribute("aria-pressed", active);
  b.onclick = handler;
  return b;
}
function paint(el, entry, value) {
  el.className = "demo " + entry.kind;
  el.removeAttribute("style");
  el.replaceChildren();
  if (entry.kind === "tiles") {
    for (let i of ["A", "B", "C"]) {
      const t = document.createElement("i");
      t.textContent = i;
      if (i === "B") t.className = "active";
      el.append(t);
    }
  } else if (entry.kind === "text") el.textContent = "Луна";
  else if (entry.kind === "file") el.textContent = "Набережная_под_луной.png";
  apply(el, entry, value);
}
function apply(el, entry, v) {
  const key = entry.property;
  if (key === "selector") {
    for (const child of el.children)
      child.style.opacity = !v || child.matches(v) ? 1 : 0.22;
  } else if (key === "media") {
    el.style.gap =
      v && matchMedia("(min-width: " + v + ")").matches ? "34px" : "4px";
  } else if (key === "animation" && el !== scene) {
    el.style.transform = "rotate(-12deg)";
  } else {
    el.style.setProperty(key, v);
  }
}
function valid(v) {
  if (item.property === "selector") return item.values.includes(v);
  if (item.property === "media") return /^\d+px$/.test(v);
  if (item.property === "animation") return item.values.includes(v);
  return (
    v.length > 0 &&
    !/url|var\(|[;{}]/i.test(v) &&
    CSS.supports(item.property, v)
  );
}
function update() {
  const v = field.value.trim(),
    ok = valid(v),
    i = item.values.indexOf(v);
  field.setAttribute("aria-invalid", !ok);
  $("note").className = ok ? "" : "bad";
  if (!ok) {
    $("note").textContent =
      "Проверьте запись. На экране сохранён предыдущий вариант.";
    return;
  }
  const key = item.property;
  let tip = "Можно изменить значение прямо в строке кода.";
  if (key === "selector")
    tip = "Подсвечены совпавшие карточки. Выберите один из вариантов.";
  if (key === "media")
    tip =
      "Окно " +
      innerWidth +
      "px. Условие " +
      (matchMedia("(min-width: " + v + ")").matches
        ? "выполнено — gap: 34px."
        : "не выполнено — gap: 4px.");
  if (key === "animation")
    tip = reduced.matches
      ? "Системное уменьшение движения включено."
      : "Выберите анимацию и нажмите «Повторить».";
  $("note").textContent = tip;
  $("explain").textContent =
    item.descriptions[i] ||
    "Собственный вариант. Сравните его с исходным оформлением кнопкой под примером.";
  Array.from($("options").children).forEach((b, j) =>
    b.setAttribute("aria-pressed", j === i),
  );
  apply(scene, item, off ? "" : v);
  $("run").textContent =
    key === "animation" ? "Повторить" : off ? "Применить" : "Без правила";
  if (key === "selector")
    $("label").textContent = ".row > i" + v + " { opacity: 1 }";
  if (key === "media")
    $("label").textContent =
      "@media (min-width: " + v + ") { .row { gap: 34px } }";
}
function select(entry, b) {
  item = entry;
  off = false;
  Array.from($cards.children).forEach((c) =>
    c.setAttribute("aria-pressed", c === b),
  );
  $("title").textContent = item.name;
  $("label").textContent =
    item.property === "selector" ? ".row > i" : item.property + ":";
  field.hidden = item.property === "media" || item.property === "selector";
  field.nextElementSibling.hidden = field.hidden;
  field.readOnly = item.property === "animation";
  field.value = item.values[0];
  $("options").replaceChildren(
    ...item.values.map((v, i) =>
      button(v, i === 0, () => {
        field.value = v;
        off = false;
        update();
      }),
    ),
  );
  paint(scene, item, field.value);
  update();
}
function render() {
  const oldTabs = $("tabs").scrollLeft,
    oldGroups = $("groups").scrollLeft;
  const q = query.value.trim().toLowerCase();
  const kinds = items.filter((a) => a.type === type);
  const groups = [...new Set(kinds.map((a) => a.group))];
  groups.unshift("Все");
  if (type === 0) groups.unshift("Часто нужны", "Основы");
  if (!groups.includes(group)) group = groups[0];

  $("groups").replaceChildren(
    ...groups.map((g) =>
      button(g, g === group, () => {
        group = g;
        render();
        $("groups").children[groups.indexOf(g)].focus({ preventScroll: true });
      }),
    ),
  );
  $("groups").scrollLeft = oldGroups;
  $("tabs").replaceChildren(
    ...tabs.map((name, i) => {
      const b = button(name, i === type, () => {
        type = i;
        query.value = "";
        group = i === 0 ? "Часто нужны" : "Все";
        render();
        $("tabs").children[i].focus({ preventScroll: true });
      });
      const sign = document.createElement("b");
      sign.textContent = signs[i];
      b.prepend(sign);
      return b;
    }),
  );
  $("tabs").scrollLeft = oldTabs;
  shown =
    group === "Основы"
      ? [items[0], items[1], items[4], items[5]]
      : group === "Часто нужны"
        ? kinds.slice(0, 6)
        : group === "Все"
          ? kinds
          : kinds.filter((a) => a.group === group);
  if (q)
    shown = shown.filter((a) =>
      [a.name, a.caption, a.group, a.keywords, ...a.values, ...a.descriptions]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  $("details").hidden = !shown.length;
  $("empty").hidden = shown.length > 0;
  $cards.replaceChildren(
    ...shown.map((entry, i) => {
      const b = button("", false, () => select(entry, b));
      const art = document.createElement("span"),
        demo = document.createElement("span");
      art.className = "art";
      art.setAttribute("aria-hidden", true);
      art.style.setProperty(
        "--paint",
        ["#aa71e5", "#42c8b1", "#ef9e52", "#f785c1"][i % 4],
      );
      paint(demo, entry, entry.values[0]);
      art.append(demo);
      const label = document.createElement("strong"),
        caption = document.createElement("small");
      label.textContent = entry.name;
      caption.textContent = entry.caption;
      b.append(art, label, caption);
      return b;
    }),
  );
  $cards.scrollLeft = 0;
  if (shown.length) select(shown[0], $cards.firstChild);
  arrows();
}
function arrows() {
  $("prev").disabled = $cards.scrollLeft < 2;
  $("next").disabled =
    $cards.scrollLeft + $cards.clientWidth >= $cards.scrollWidth - 2;
}
function move(dir) {
  if (shown.length)
    $cards.scrollBy({
      left:
        dir *
        ($cards.children[1]?.offsetLeft - $cards.firstChild.offsetLeft ||
          $cards.clientWidth),
      behavior: reduced.matches ? "instant" : "smooth",
    });
}
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
$cards.onscroll = arrows;
window.onresize = () => {
  arrows();
  if (item?.property === "media" && !$("details").hidden) update();
};
field.oninput = () => {
  off = false;
  update();
};

$("run").onclick = () => {
  if (!valid(field.value.trim())) {
    field.focus();
    return;
  }
  if (item.property === "animation") {
    scene.style.animation = "none";
    void scene.offsetWidth;
  } else off = !off;
  update();
};
$("theme").onclick = () => {
  $("theme").textContent = document.documentElement.classList.toggle("night")
    ? "☼ Светлая тема"
    : "☾ Тёмная тема";
};
query.oninput = render;
$("reset").onclick = () => {
  query.value = "";
  group = "Все";
  render();
  query.focus();
};
window.onkeydown = (e) => {
  if (
    ((e.ctrlKey || e.metaKey) && e.code === "KeyK") ||
    (e.key === "/" && e.target.tagName !== "INPUT")
  ) {
    e.preventDefault();
    query.focus();
  }
  if (e.target === query && e.key === "Enter") $cards.firstChild?.focus();
  if (
    e.target.closest(".rail") &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  ) {
    e.preventDefault();
    (e.key === "ArrowRight"
      ? e.target.nextElementSibling
      : e.target.previousElementSibling
    )?.focus();
  }
};
render();
