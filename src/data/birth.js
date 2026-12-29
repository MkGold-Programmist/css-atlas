// Девять шагов от текста к странице. css накапливается, html меняется на указанных шагах.
const raw = `Чайхана Рохат
Горячий плов и зелёный чай в центре города
Меню
Плов 35 сомони
Шурпа 28 сомони
Чай 5 сомони
Забронировать стол`;
const page = `<header>
  <h1>Чайхана «Рохат»</h1>
  <p>Горячий плов и зелёный чай в центре города</p>
  <a class="btn" href="#menu">Забронировать стол</a>
</header>
<main id="menu">
  <h2>Меню</h2>
  <ul>
    <li><img src="mountain.jpg" alt=""><b>Плов</b> <span>35 сомони</span></li>
    <li><img src="mountain.jpg" alt=""><b>Шурпа</b> <span>28 сомони</span></li>
    <li><img src="mountain.jpg" alt=""><b>Чай</b> <span>5 сомони</span></li>
  </ul>
</main>`;
export const birth = [
  {
    name: "Просто текст",
    note: "Без тегов браузер склеивает всё в одну строку. Он не знает, где заголовок, а где цена.",
    lang: "html",
    code: raw,
    html: raw,
  },
  {
    name: "Появились теги",
    note: "Теперь понятно, что есть что. Размеры заголовков и точки у списка браузер добавил сам.",
    lang: "html",
    code: page,
    html: page,
  },
  {
    name: "Шрифт и воздух",
    note: "Два правила для body, и текст уже легче читать.",
    css: `body {
  margin: 0;
  font: 17px/1.5 system-ui, sans-serif;
  color: #2b1c12;
}
header, main {
  padding: 32px;
}`,
  },
  {
    name: "Цвет",
    note: "Тёплый фон создаёт настроение, контрастный текст остаётся читаемым.",
    css: `body {
  background: #fff8ee;
}
header {
  background: #14532d;
  color: #fff8ee;
}`,
  },
  {
    name: "Порядок размеров",
    note: "Главное крупнее, второстепенное тише. Взгляд сам находит, с чего начать.",
    css: `h1 {
  margin: 0;
  font-size: 40px;
  line-height: 1.1;
}
header p {
  margin: 10px 0 22px;
  opacity: 0.85;
}`,
  },
  {
    name: "Кнопка",
    note: "Ссылка получила фон и отступы. Теперь видно, что её можно нажать.",
    css: `.btn {
  display: inline-block;
  padding: 13px 24px;
  border-radius: 12px;
  background: #ffc861;
  color: #2b1c12;
  font-weight: 700;
  text-decoration: none;
}`,
  },
  {
    name: "Сетка",
    note: "Grid сам решает, сколько карточек поместится в ряд. Сузьте окно и проверьте.",
    css: `ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
li img {
  display: block;
  width: 100%;
  margin-bottom: 10px;
}`,
  },
  {
    name: "Карточки",
    note: "Скругление и мягкая тень отделяют блюда друг от друга.",
    css: `li {
  padding: 12px;
  border-radius: 18px;
  background: white;
  box-shadow: 0 8px 24px #6b3f1a1f;
}
li img {
  border-radius: 10px;
}
li span {
  display: block;
  color: #14693a;
}`,
  },
  {
    name: "Отклик",
    note: "Наведите указатель на карточку или кнопку. Страница отвечает, и пользоваться ей приятнее.",
    css: `li, .btn {
  transition: translate 0.25s, box-shadow 0.25s;
}
li:hover, .btn:hover {
  translate: 0 -5px;
  box-shadow: 0 16px 32px #6b3f1a33;
}`,
  },
];
