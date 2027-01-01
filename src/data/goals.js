// «Хочу сделать»: готовый ответ на задачу. why — по строке на каждое важное свойство или тег.
// Слова в words нужны для поиска: как об этом сказал бы человек без знания CSS.
export const goalGroups = {
  place: "Расположить",
  text: "Текст",
  image: "Картинки",
  button: "Кнопки и ссылки",
  form: "Формы",
  page: "Страница",
  move: "Движение",
};
const goal = (id, group, title, words, html, css, why) => ({
  id,
  group,
  title,
  words,
  html,
  css,
  why,
});
export const goalURL = (g) => "#/goals?id=" + g.id;
export const goals = [
  goal(
    "center",
    "place",
    "Поставить блок по центру",
    "центр середина посередине выровнять центрировать",
    `<div class="box">
  <b>Я в центре</b>
</div>`,
    `.box {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  background: #eee7ff;
}`,
    [
      ["display", "включает раскладку flex"],
      ["justify-content", "центр по горизонтали"],
      ["align-items", "центр по вертикали"],
      ["height", "без высоты центрировать по вертикали негде"],
    ],
  ),
  goal(
    "row",
    "place",
    "Поставить элементы в ряд",
    "ряд строка рядом горизонтально линия",
    `<div class="row">
  <div>Чай</div>
  <div>Кофе</div>
  <div>Сок</div>
</div>`,
    `.row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.row div {
  padding: 16px 24px;
  border-radius: 12px;
  background: #cdbcff;
}`,
    [
      ["display", "дети встают в ряд"],
      ["flex-wrap", "не поместились — переходят на новую строку"],
      ["gap", "расстояние между ними"],
    ],
  ),
  goal(
    "edges",
    "place",
    "Логотип слева, меню справа",
    "шапка меню края развести навигация хедер",
    `<header>
  <b>Чайхана</b>
  <nav>
    <a href="#">Меню</a>
    <a href="#">Адрес</a>
  </nav>
</header>`,
    `header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-radius: 14px;
  background: #241946;
  color: white;
}
nav {
  display: flex;
  gap: 16px;
}
a {
  color: inherit;
}`,
    [
      ["justify-content", "space-between разводит детей к краям"],
      ["align-items", "ставит их на одну линию"],
      ["color", "inherit берёт белый цвет от шапки"],
    ],
  ),
  goal(
    "cards",
    "place",
    "Сетка карточек, которая сама подстраивается",
    "сетка карточки плитка каталог товары колонки адаптивная grid",
    `<div class="cards">
  <div>Плов</div>
  <div>Самбуса</div>
  <div>Лагман</div>
  <div>Курутоб</div>
</div>`,
    `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 14px;
}
.cards div {
  padding: 30px 16px;
  border-radius: 14px;
  background: #ffe08a;
  text-align: center;
}`,
    [
      ["display", "включает сетку"],
      [
        "grid-template-columns",
        "колонки не уже 130px, сколько поместится, столько и будет",
      ],
      ["gap", "промежутки между карточками"],
    ],
  ),
  goal(
    "badge",
    "place",
    "Ярлык в углу карточки",
    "ярлык скидка угол поверх бейдж метка",
    `<div class="card">
  <span>-20%</span>
  Чайник
</div>`,
    `.card {
  position: relative;
  width: 220px;
  padding: 70px 20px 20px;
  border-radius: 16px;
  background: #cdeee8;
}
.card span {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 10px;
  border-radius: 20px;
  background: #ff4f87;
  color: #2a0413;
}`,
    [
      ["position", "relative у карточки, absolute у ярлыка"],
      ["top", "отступ от верха карточки"],
      ["right", "отступ от правого края"],
    ],
  ),
  goal(
    "sticky",
    "place",
    "Шапка, которая не уезжает",
    "липкая закрепить прокрутка шапка sticky приклеить",
    `<div class="window">
  <header>Я остаюсь</header>
  <p>Прокрутите этот блок вниз.</p>
  <p>Текст</p><p>Текст</p><p>Текст</p>
  <p>Текст</p><p>Конец</p>
</div>`,
    `.window {
  height: 200px;
  overflow: auto;
  background: white;
}
header {
  position: sticky;
  top: 0;
  padding: 14px;
  background: #7446e2;
  color: white;
}`,
    [
      ["position", "sticky едет со страницей, потом прилипает"],
      ["top", "на каком расстоянии от верха прилипнуть"],
    ],
  ),
  goal(
    "space",
    "place",
    "Добавить воздух внутри и снаружи",
    "отступ расстояние воздух поля padding margin",
    `<p class="in">Внутри просторно</p>
<p class="out">Снаружи просторно</p>`,
    `p {
  margin: 0;
  background: #ffd3e2;
}
.in {
  padding: 24px;
}
.out {
  margin: 24px;
}`,
    [
      ["padding", "отступ внутри, фон его закрашивает"],
      ["margin", "отступ снаружи, он прозрачный"],
    ],
  ),
  goal(
    "gradient-text",
    "text",
    "Текст с градиентом",
    "градиент переливается цветной текст заголовок красивый",
    `<h1>Навруз</h1>`,
    `h1 {
  width: fit-content;
  background: linear-gradient(90deg, #7446e2, #ff4f87);
  background-clip: text;
  color: transparent;
  font-size: 56px;
}`,
    [
      ["background-clip", "фон виден только внутри букв"],
      ["color", "сами буквы прозрачные"],
      ["width", "градиент по ширине текста, а не всей строки"],
    ],
  ),
  goal(
    "ellipsis",
    "text",
    "Обрезать длинный текст многоточием",
    "многоточие троеточие обрезать длинный одна строка",
    `<p>Очень длинное название товара, которое не помещается</p>`,
    `p {
  width: 240px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}`,
    [
      ["white-space", "запрещает перенос строк"],
      ["overflow", "прячет лишнее"],
      ["text-overflow", "ставит многоточие"],
    ],
  ),
  goal(
    "readable",
    "text",
    "Сделать текст удобным для чтения",
    "читать статья строки интервал межстрочный удобно",
    `<p>Чай пришёл в Среднюю Азию по Шёлковому пути. Его пьют из пиалы, наливают понемногу и никуда не спешат.</p>`,
    `p {
  max-width: 60ch;
  font-size: 18px;
  line-height: 1.6;
}`,
    [
      ["max-width", "в строке не больше 60 знаков"],
      ["line-height", "расстояние между строками"],
      ["font-size", "размер, который не заставляет щуриться"],
    ],
  ),
  goal(
    "shadow-text",
    "text",
    "Текст поверх фотографии",
    "текст на фото картинке читаемый подпись затемнить",
    `<div class="photo"><h2>Искандеркуль</h2></div>`,
    `.photo {
  display: flex;
  align-items: end;
  height: 200px;
  padding: 20px;
  border-radius: 18px;
  background:
    linear-gradient(transparent, #160b2ecc),
    url(mountain.jpg) center / cover;
}
h2 {
  margin: 0;
  color: white;
}`,
    [
      ["background", "градиент лежит поверх фото и затемняет низ"],
      ["align-items", "end опускает текст вниз"],
    ],
  ),
  goal(
    "markers",
    "text",
    "Список без точек",
    "список точки маркеры убрать",
    `<ul>
  <li>Хлеб</li>
  <li>Молоко</li>
</ul>`,
    `ul {
  margin: 0;
  padding: 0;
  list-style: none;
}`,
    [
      ["list-style", "убирает точки"],
      ["padding", "убирает место, где они стояли"],
    ],
  ),
  goal(
    "avatar",
    "image",
    "Круглая фотография",
    "круг круглая аватар аватарка фото картинка скруглить",
    `<img src="avatar.png" alt="Алия">`,
    `img {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  object-fit: cover;
}`,
    [
      ["border-radius", "50% превращает квадрат в круг"],
      ["object-fit", "cover не даёт лицу сплющиться"],
      ["width", "ширина и высота должны быть равны"],
    ],
  ),
  goal(
    "fit",
    "image",
    "Картинка, которая не вылезает",
    "картинка вылезает большая ширина адаптивная телефон помещается",
    `<div><img src="mountain.jpg" alt="Озеро"></div>`,
    `div {
  width: 260px;
  padding: 12px;
  background: #eee7ff;
}
img {
  display: block;
  max-width: 100%;
  height: auto;
}`,
    [
      ["max-width", "не шире своего родителя"],
      ["height", "auto сохраняет пропорции"],
      ["display", "block убирает щель под картинкой"],
    ],
  ),
  goal(
    "zoom",
    "image",
    "Картинка приближается при наведении",
    "увеличить приблизить наведение зум фото hover",
    `<div class="frame">
  <img src="mountain.jpg" alt="Озеро">
</div>`,
    `.frame {
  width: 260px;
  height: 170px;
  overflow: hidden;
  border-radius: 18px;
}
img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: scale 0.4s;
}
.frame:hover img {
  scale: 1.12;
}`,
    [
      ["scale", "увеличивает картинку"],
      ["overflow", "рамка прячет лишнее"],
      ["transition", "делает движение плавным"],
    ],
  ),
  goal(
    "caption",
    "image",
    "Картинка с подписью",
    "подпись картинка описание figure",
    `<figure>
  <img src="cat.jpg" alt="Рыжий кот" width="240" height="160">
  <figcaption>Мурзик, 3 года</figcaption>
</figure>`,
    `figure {
  width: fit-content;
  margin: 0;
  text-align: center;
}
figcaption {
  margin-top: 8px;
}`,
    [
      ["<figure>", "связывает картинку и подпись"],
      ["<figcaption>", "сама подпись"],
    ],
  ),
  goal(
    "button",
    "button",
    "Красивая кнопка",
    "кнопка красивая оформить цвет button",
    `<button>Записаться</button>`,
    `button {
  padding: 14px 28px;
  border: 0;
  border-radius: 14px;
  background: #7446e2;
  color: white;
  font: 600 17px Arial, sans-serif;
  cursor: pointer;
  transition: background 0.2s;
}
button:hover {
  background: #5b2fca;
}`,
    [
      ["border", "0 убирает серую рамку браузера"],
      ["padding", "делает кнопку крупнее"],
      ["cursor", "показывает, что можно нажать"],
    ],
  ),
  goal(
    "press",
    "button",
    "Кнопка, которая вдавливается",
    "нажатие вдавить кнопка active объёмная",
    `<button>Нажми меня</button>`,
    `button {
  padding: 14px 28px;
  border: 0;
  border-radius: 14px;
  background: #28bfae;
  box-shadow: 0 6px 0 #14796d;
  font: 700 17px Arial, sans-serif;
}
button:active {
  translate: 0 5px;
  box-shadow: 0 1px 0 #14796d;
}`,
    [
      ["box-shadow", "нижняя тень выглядит как толщина"],
      ["translate", "кнопка опускается на место тени"],
    ],
  ),
  goal(
    "link",
    "button",
    "Ссылка без подчёркивания",
    "ссылка подчеркивание убрать черта цвет",
    `<a href="#">Расписание</a>`,
    `a {
  color: #5b2fca;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}`,
    [
      ["text-decoration", "none убирает черту"],
      ["color", "ссылка должна отличаться от текста"],
    ],
  ),
  goal(
    "tab",
    "button",
    "Открыть ссылку в новой вкладке",
    "новая вкладка ссылка открыть target",
    `<a href="https://example.com" target="_blank">История чая</a>`,
    ``,
    [
      ["<a>", "атрибут target со значением _blank"],
      ["@target", "где открывать ссылку"],
    ],
  ),
  goal(
    "call",
    "button",
    "Ссылка на телефон или почту",
    "телефон позвонить почта email номер",
    `<a href="tel:+992000000000">Позвонить</a>
<a href="mailto:hello@example.com">Написать</a>`,
    `a {
  display: inline-block;
  margin: 6px;
  padding: 12px 20px;
  border-radius: 12px;
  background: #cdbcff;
  color: #241946;
}`,
    [
      ["<a>", "ссылка начинается с tel: или mailto:"],
      ["@href", "куда она ведёт"],
    ],
  ),
  goal(
    "field",
    "form",
    "Поле с подписью",
    "поле ввод подпись форма имя input label",
    `<label>
  Ваше имя
  <input name="name" placeholder="Алия">
</label>`,
    `label {
  display: grid;
  gap: 6px;
  max-width: 260px;
}
input {
  padding: 12px;
  border: 2px solid #b9a8ec;
  border-radius: 10px;
  font: inherit;
}
input:focus {
  border-color: #7446e2;
  outline: none;
}`,
    [
      ["<label>", "нажатие на подпись ставит курсор в поле"],
      ["<input>", "само поле"],
      [":focus", "вид поля, пока в нём печатают"],
    ],
  ),
  goal(
    "required",
    "form",
    "Не дать отправить пустую форму",
    "обязательное поле проверка пустая форма required",
    `<form>
  <input type="email" name="mail" required placeholder="Почта">
  <button>Отправить</button>
</form>`,
    `input, button {
  padding: 12px;
  font: inherit;
}`,
    [
      ["@required", "поле нельзя оставить пустым"],
      ["@type", "email проверит, что это похоже на почту"],
      ["<form>", "проверка срабатывает при отправке"],
    ],
  ),
  goal(
    "choice",
    "form",
    "Выбор из списка",
    "список выбор выпадающий вариант select",
    `<select name="city">
  <option>Душанбе</option>
  <option>Худжанд</option>
  <option>Бохтар</option>
</select>`,
    `select {
  padding: 12px;
  border-radius: 10px;
  font: inherit;
}`,
    [
      ["<select>", "сам список"],
      ["<option>", "один вариант"],
    ],
  ),
  goal(
    "spoiler",
    "page",
    "Текст, который раскрывается",
    "раскрыть спойлер вопросы ответы аккордеон спрятать",
    `<details>
  <summary>Есть ли доставка?</summary>
  <p>Да, привезём за час.</p>
</details>`,
    `details {
  padding: 14px;
  border-radius: 12px;
  background: #eee7ff;
}
summary {
  cursor: pointer;
  font-weight: 700;
}`,
    [
      ["<details>", "раскрывается сам, скрипты не нужны"],
      ["<summary>", "видимая строка"],
    ],
  ),
  goal(
    "table",
    "page",
    "Аккуратная таблица",
    "таблица расписание цены строки рамка table",
    `<table>
  <tr><th>Блюдо</th><th>Цена</th></tr>
  <tr><td>Плов</td><td>35</td></tr>
  <tr><td>Лагман</td><td>30</td></tr>
</table>`,
    `table {
  border-collapse: collapse;
}
th, td {
  padding: 10px 18px;
  border-bottom: 1px solid #b9a8ec;
  text-align: left;
}`,
    [
      ["border-collapse", "двойные рамки становятся одной"],
      ["<table>", "строки tr, заголовки th, ячейки td"],
    ],
  ),
  goal(
    "phone",
    "page",
    "Другой вид на телефоне",
    "телефон мобильный адаптив экран медиа маленький",
    `<div class="two">
  <div>Меню</div>
  <div>Адрес</div>
</div>`,
    `.two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.two div {
  padding: 24px;
  background: #ffe08a;
}
@media (max-width: 600px) {
  .two {
    grid-template-columns: 1fr;
  }
}`,
    [
      ["@media", "правила внутри работают только на узком экране"],
      ["grid-template-columns", "две колонки становятся одной"],
    ],
  ),
  goal(
    "card",
    "page",
    "Карточка с тенью",
    "карточка тень блок красивый товар",
    `<article>
  <h3>Зелёный чай</h3>
  <p>Собран весной в горах.</p>
</article>`,
    `article {
  max-width: 260px;
  padding: 22px;
  border-radius: 20px;
  background: white;
  box-shadow: 0 12px 30px #24194626;
}
h3, p {
  margin: 0 0 8px;
}`,
    [
      ["box-shadow", "сдвиг вниз, размытие и бледный цвет"],
      ["border-radius", "мягкие углы"],
      ["padding", "воздух вокруг текста"],
    ],
  ),
  goal(
    "hide",
    "page",
    "Спрятать элемент",
    "спрятать скрыть убрать невидимый",
    `<p>Виден</p>
<p class="gone">Спрятан</p>
<p>Виден</p>`,
    `.gone {
  display: none;
}`,
    [
      ["display", "none убирает элемент и его место"],
      ["visibility", "hidden прячет, но место оставляет"],
      ["@hidden", "то же самое прямо в HTML"],
    ],
  ),
  goal(
    "smooth",
    "move",
    "Плавная смена цвета",
    "плавно переход анимация наведение цвет transition",
    `<div class="box">Наведите</div>`,
    `.box {
  padding: 40px;
  border-radius: 16px;
  background: #cdbcff;
  text-align: center;
  transition: background 0.5s;
}
.box:hover {
  background: #ffcf5c;
}`,
    [
      ["transition", "что менять плавно и за сколько секунд"],
      [":hover", "вид под курсором"],
    ],
  ),
  goal(
    "pulse",
    "move",
    "Пульсирующая точка",
    "пульс мигает анимация бесконечно keyframes онлайн",
    `<span class="dot"></span> Сейчас открыто`,
    `.dot {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #1fa97c;
  animation: pulse 1s infinite alternate;
}
@keyframes pulse {
  to {
    scale: 1.5;
    opacity: 0.4;
  }
}`,
    [
      ["animation", "имя, время и сколько раз повторять"],
      ["@keyframes", "что меняется по ходу движения"],
    ],
  ),
  goal(
    "loader",
    "move",
    "Крутящийся кружок загрузки",
    "загрузка крутится спиннер вращение лоадер",
    `<div class="loader"></div>`,
    `.loader {
  width: 54px;
  height: 54px;
  border: 6px solid #cdbcff;
  border-top-color: #7446e2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    rotate: 360deg;
  }
}`,
    [
      ["border-top-color", "одна сторона другого цвета"],
      ["animation", "linear крутит с одной скоростью"],
      ["rotate", "полный оборот"],
    ],
  ),
];
export const goalById = (id) => goals.find((g) => g.id === id);
