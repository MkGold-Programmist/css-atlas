// Маленькие проекты в конце островов.
// Проверка: [что сделать, подсказка, функция]. look(сел) — готовый стиль элемента, at(ширина) — другой экран.
import { plainBase } from "./blocks.js";
const px = (v) => parseFloat(v) || 0;
const many = (d, s) => d.querySelectorAll(s).length;
const text = (d, s) => d.querySelector(s)?.textContent.trim() || "";
const columns = (look, s) => {
  const v = look(s);
  if (!v) return 0;
  if (v.display === "grid") return v.gridTemplateColumns.split(" ").length;
  return v.display === "flex" && !v.flexDirection.startsWith("column") ? 2 : 1;
};
export const projects = [
  {
    id: "card",
    title: "Визитка",
    brief: "Страница о вас: фото, пара слов, умения и почта.",
    lead: "Стили уже готовы, нужен HTML. Пишите о себе, а оформление подхватит теги само.",
    first: 1,
    html: `<!-- Ваша визитка начинается здесь -->
`,
    css: `.card {
  max-width: 340px;
  margin: 24px auto;
  padding: 28px;
  border-radius: 24px;
  background: white;
  box-shadow: 0 16px 40px #24194626;
  text-align: center;
}
.card img {
  width: 110px;
  border-radius: 50%;
}
.card h1 {
  margin: 12px 0 4px;
  color: #6942d9;
}
.card ul {
  padding: 0;
  list-style: none;
}
.card li {
  margin: 6px 0;
  padding: 8px;
  border-radius: 10px;
  background: #f1ecff;
}
`,
    checks: [
      [
        'Оберните всё в <main class="card">',
        'Откройте <main class="card"> в начале и закройте </main> в конце.',
        ({ doc }) => many(doc, "main.card") === 1,
      ],
      [
        "Добавьте фото с описанием alt",
        '<img src="avatar.png" alt="Это я">. Файл avatar.png уже есть.',
        ({ doc }) => !!doc.querySelector(".card img")?.alt.trim(),
      ],
      [
        "Напишите своё имя в h1",
        "Главный заголовок на странице один: <h1>Имя</h1>.",
        ({ doc }) => many(doc, ".card h1") === 1 && !!text(doc, ".card h1"),
      ],
      [
        "Расскажите о себе в абзаце p",
        "Хватит одного предложения, хотя бы десять букв.",
        ({ doc }) => text(doc, ".card p").length >= 10,
      ],
      [
        "Перечислите три умения списком",
        "Снаружи ul, внутри три li.",
        ({ doc }) => many(doc, ".card ul > li") >= 3,
      ],
      [
        "Добавьте ссылку на почту или телефон",
        '<a href="mailto:me@example.com">Написать</a> или href="tel:+992…".',
        ({ doc }) =>
          [...doc.querySelectorAll(".card a")].some(
            (a) =>
              /^(mailto|tel):\S+/.test(a.getAttribute("href") || "") &&
              a.textContent.trim(),
          ),
      ],
    ],
    answer: {
      html: `<main class="card">
  <img src="avatar.png" alt="Портрет Алии">
  <h1>Алия</h1>
  <p>Живу в Душанбе и учусь делать сайты.</p>
  <ul>
    <li>Пеку лепёшки</li>
    <li>Фотографирую горы</li>
    <li>Пишу HTML</li>
  </ul>
  <a href="mailto:aliya@example.com">Написать мне</a>
</main>`,
    },
  },
  {
    id: "menu",
    title: "Меню кафе",
    brief: "Превратите голый текст в меню, которое хочется рассмотреть.",
    lead: "Разметка готова, нужен CSS. Названия и цены меняйте на свои.",
    first: 0,
    html: `<h1>Чайхана «Рохат»</h1>
<p class="about">Готовим с восьми утра</p>
<h2>Горячее</h2>
<ul>
  <li>Плов <b>35 с.</b></li>
  <li>Шурпа <b>28 с.</b></li>
  <li>Манты <b>30 с.</b></li>
</ul>
<h2>Напитки</h2>
<ul>
  <li>Зелёный чай <b>6 с.</b></li>
  <li>Компот <b>8 с.</b></li>
</ul>
`,
    css: `/* Начните с фона всей страницы */
body {

}
`,
    checks: [
      [
        "Дайте странице цвет фона",
        "body { background: #fff4e0; }",
        ({ look }) => {
          const c = look("body").backgroundColor;
          return (
            look("body").backgroundImage !== "none" ||
            ![
              "rgba(0, 0, 0, 0)",
              "rgb(255, 255, 255)",
              "rgb(250, 247, 255)",
            ].includes(c)
          );
        },
      ],
      [
        "Сделайте название крупнее 40px",
        "h1 { font-size: 44px; }",
        ({ look }) => px(look("h1")?.fontSize) > 40,
      ],
      [
        "Поставьте название по центру",
        "h1 { text-align: center; }",
        ({ look }) => look("h1")?.textAlign === "center",
      ],
      [
        "Выделите разделы h2 своим цветом",
        "h2 { color: #b4482e; }",
        ({ look }) => !!look("h2") && look("h2").color !== look("body").color,
      ],
      [
        "Дайте строкам воздух: padding у li не меньше 8px",
        "li { padding: 10px 0; }",
        ({ look }) => px(look("li")?.paddingTop) >= 8,
      ],
      [
        "Раскрасьте цены",
        "b { color: #1f7a5c; }",
        ({ look }) => !!look("li b") && look("li b").color !== look("li").color,
      ],
      [
        "Смените шрифт всей страницы",
        "body { font-family: Georgia, serif; }",
        ({ look }) => !/^"?arial/i.test(look("body").fontFamily),
      ],
    ],
    answer: {
      css: `body {
  max-width: 420px;
  margin: 24px auto;
  padding: 24px;
  background: #fff4e0;
  color: #40281c;
  font-family: Georgia, serif;
}
h1 {
  margin: 0;
  font-size: 44px;
  line-height: 1.1;
  text-align: center;
}
.about {
  text-align: center;
  font-style: italic;
}
h2 {
  color: #b4482e;
}
ul {
  padding: 0;
  list-style: none;
}
li {
  padding: 10px 0;
  border-bottom: 1px dashed #d9b98c;
}
b {
  float: right;
  color: #1f7a5c;
}`,
    },
  },
  {
    id: "city",
    title: "Страница о своём городе",
    brief: "Шапка, приветствие и карточки мест, удобные и на телефоне.",
    lead: "Здесь нужны и HTML, и CSS. Напишите о месте, которое любите.",
    first: 0,
    html: `<header>
  <b>Мой город</b>
  <nav><a href="#places">Места</a></nav>
</header>
<section class="hello">
  <h1>Мой город</h1>
  <p>Почему сюда стоит приехать</p>
</section>
<section class="places" id="places">
  <article>
    <img src="mountain.jpg" alt="Озеро в горах">
    <h2>Озеро</h2>
  </article>
  <article>
    <img src="cat.jpg" alt="Рыжий кот">
    <h2>Двор с котами</h2>
  </article>
</section>
`,
    css: `body {
  padding: 0;
}
header {
  padding: 14px 20px;
  background: #241946;
  color: white;
}
header a {
  color: white;
}
.hello {
  min-height: 200px;
  background: #d9f2ee;
}
.places {
  padding: 20px;
}
`,
    checks: [
      [
        "Впишите в h1 название своего города",
        "Замените слова «Мой город» внутри h1.",
        ({ doc }) => !!text(doc, "h1") && text(doc, "h1") !== "Мой город",
      ],
      [
        "Разведите название и меню в шапке по краям",
        "header { display: flex; justify-content: space-between; }",
        ({ look }) =>
          look("header")?.display === "flex" &&
          look("header").justifyContent === "space-between",
      ],
      [
        "Поставьте приветствие ровно по центру",
        ".hello { display: grid; place-content: center; text-align: center; }",
        ({ look }) => {
          const v = look(".hello");
          if (!v) return false;
          return v.display === "grid"
            ? [v.alignContent, v.alignItems].includes("center") &&
                [v.justifyContent, v.justifyItems].includes("center")
            : v.display === "flex" &&
                v.justifyContent === "center" &&
                v.alignItems === "center";
        },
      ],
      [
        "Добавьте третье место",
        "Скопируйте article целиком и поменяйте текст.",
        ({ doc }) => many(doc, ".places article") >= 3,
      ],
      [
        "Поставьте карточки рядом",
        ".places { display: grid; grid-template-columns: 1fr 1fr 1fr; }",
        ({ look }) => columns(look, ".places") >= 2,
      ],
      [
        "Добавьте расстояние между карточками",
        "gap: 16px;",
        ({ look }) => px(look(".places")?.columnGap) >= 8,
      ],
      [
        "Картинки не шире своих карточек",
        "img { width: 100%; }",
        ({ doc }) =>
          many(doc, ".places img") > 0 &&
          [...doc.querySelectorAll(".places img")].every(
            (i) =>
              i.getBoundingClientRect().width <=
              i.parentElement.getBoundingClientRect().width + 1,
          ),
      ],
      [
        "На телефоне карточки идут одна под другой",
        "@media (max-width: 600px) { .places { grid-template-columns: 1fr; } }",
        ({ look, at }) => {
          const wide = columns(look, ".places") >= 2;
          at(360);
          const narrow = columns(look, ".places") === 1;
          return wide && narrow;
        },
      ],
    ],
    answer: {
      html: `<header>
  <b>Худжанд</b>
  <nav><a href="#places">Места</a></nav>
</header>
<section class="hello">
  <h1>Худжанд</h1>
  <p>Город на Сырдарье, которому больше двух тысяч лет</p>
</section>
<section class="places" id="places">
  <article>
    <img src="mountain.jpg" alt="Озеро в горах">
    <h2>Озеро</h2>
  </article>
  <article>
    <img src="cat.jpg" alt="Рыжий кот">
    <h2>Двор с котами</h2>
  </article>
  <article>
    <img src="mountain.jpg" alt="Закат над водой">
    <h2>Набережная</h2>
  </article>
</section>`,
      css: `body {
  padding: 0;
}
header {
  display: flex;
  justify-content: space-between;
  padding: 14px 20px;
  background: #241946;
  color: white;
}
header a {
  color: white;
}
.hello {
  display: grid;
  place-content: center;
  min-height: 200px;
  background: #d9f2ee;
  text-align: center;
}
.places {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  padding: 20px;
}
img {
  width: 100%;
  border-radius: 14px;
}
h2 {
  font-size: 18px;
}
@media (max-width: 600px) {
  .places {
    grid-template-columns: 1fr;
  }
}`,
    },
  },
];
export const projectById = (id) => projects.find((p) => p.id === id);
export const projectURL = (id) => "#/project/" + id;
// Черновик лежит там же, где файлы песочницы: проект можно открыть и в ней.
export const fileKey = (id) => "atlas-file-path-" + id;
export const startFiles = (p) => [p.css, p.html, plainBase];
