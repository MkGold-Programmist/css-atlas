// Готовые блоки для песочницы: [id, название, пояснение, HTML, CSS].
export const blocks = [
  [
    "button",
    "Кнопка",
    "С откликом на наведение и нажатие",
    `<button class="btn" type="button">Записаться</button>`,
    `.btn {
  padding: 14px 26px;
  border: 0;
  border-radius: 14px;
  background: #7446e2;
  color: white;
  font-size: 17px;
  cursor: pointer;
  transition: translate 0.2s;
}
.btn:hover {
  translate: 0 -3px;
}
.btn:active {
  translate: 0 1px;
}`,
  ],
  [
    "product",
    "Карточка товара",
    "Картинка, цена и кнопка",
    `<article class="product">
  <img src="mountain.jpg" alt="Горное озеро">
  <h3>Тур на озеро</h3>
  <p>Два дня, палатка и костёр</p>
  <strong>450 сомони</strong>
</article>`,
    `.product {
  width: 260px;
  padding: 14px;
  border-radius: 20px;
  background: white;
  box-shadow: 0 10px 30px #4a2d9930;
}
.product img {
  width: 100%;
  border-radius: 12px;
}
.product h3 {
  margin: 12px 0 4px;
}
.product p {
  margin: 0 0 12px;
  color: #6b6485;
}`,
  ],
  [
    "menu",
    "Шапка с меню",
    "Логотип слева, ссылки справа",
    `<header class="top">
  <strong>Мой сайт</strong>
  <nav>
    <a href="#about">О нас</a>
    <a href="#price">Цены</a>
    <a href="#contacts">Контакты</a>
  </nav>
</header>`,
    `.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border-radius: 16px;
  background: #241946;
  color: white;
}
.top nav {
  display: flex;
  gap: 18px;
}
.top a {
  color: #d9c9ff;
  text-decoration: none;
}`,
  ],
  [
    "login",
    "Форма входа",
    "Подписи, проверка полей",
    `<form class="login">
  <h2>Вход</h2>
  <label>Почта <input type="email" name="email" required></label>
  <label>Пароль <input type="password" name="password" required></label>
  <button>Войти</button>
</form>`,
    `.login {
  display: grid;
  gap: 14px;
  width: min(100%, 300px);
  padding: 22px;
  border-radius: 20px;
  background: #f1eaff;
}
.login h2 {
  margin: 0;
}
.login label {
  display: grid;
  gap: 6px;
}
.login input,
.login button {
  padding: 11px;
  border: 1px solid #bba7ea;
  border-radius: 10px;
  font: inherit;
}
.login button {
  background: #7446e2;
  color: white;
}`,
  ],
  [
    "gallery",
    "Сетка карточек",
    "Сама подбирает число колонок",
    `<div class="gallery">
  <div>1</div>
  <div>2</div>
  <div>3</div>
  <div>4</div>
  <div>5</div>
  <div>6</div>
</div>`,
    `.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 12px;
}
.gallery div {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: 16px;
  background: #cdbcff;
  font-size: 24px;
}`,
  ],
  [
    "price",
    "Таблица цен",
    "Строки с подсветкой",
    `<table class="price">
  <tr><th>Напиток</th><th>Цена</th></tr>
  <tr><td>Зелёный чай</td><td>10</td></tr>
  <tr><td>Кофе</td><td>18</td></tr>
  <tr><td>Лимонад</td><td>15</td></tr>
</table>`,
    `.price {
  width: 100%;
  border-collapse: collapse;
}
.price th,
.price td {
  padding: 12px;
  border-bottom: 1px solid #ddd2f7;
  text-align: left;
}
.price tr:hover td {
  background: #f1eaff;
}`,
  ],
  [
    "faq",
    "Вопросы и ответы",
    "Раскрываются без JavaScript",
    `<details class="faq" name="faq">
  <summary>Сколько длится курс?</summary>
  <p>Восемь недель.</p>
</details>
<details class="faq" name="faq">
  <summary>Нужен ли опыт?</summary>
  <p>Нет, начинаем с нуля.</p>
</details>`,
    `.faq {
  margin-bottom: 10px;
  padding: 14px 18px;
  border-radius: 14px;
  background: #f1eaff;
}
.faq summary {
  cursor: pointer;
  font-weight: 700;
}`,
  ],
  [
    "profile",
    "Профиль",
    "Круглая фотография и подпись",
    `<div class="profile">
  <img src="avatar.png" alt="Портрет Алии" width="72" height="72">
  <div>
    <strong>Алия Каримова</strong>
    <p>Учит вёрстку</p>
  </div>
</div>`,
    `.profile {
  display: flex;
  align-items: center;
  gap: 16px;
}
.profile img {
  border-radius: 50%;
}
.profile p {
  margin: 4px 0 0;
  color: #6b6485;
}`,
  ],
  [
    "switch",
    "Переключатель",
    "Обычная галочка в новом виде",
    `<label class="switch">
  <input type="checkbox" checked>
  Уведомления
</label>`,
    `.switch {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.switch input {
  appearance: none;
  width: 52px;
  height: 30px;
  margin: 0;
  border-radius: 30px;
  background: radial-gradient(circle 11px at 15px 50%, white 96%, #0000) #b9b2cc;
  transition: background-position 0.2s;
}
.switch input:checked {
  background: radial-gradient(circle 11px at 37px 50%, white 96%, #0000) #2aa884;
}`,
  ],
  [
    "loader",
    "Загрузка",
    "Бесконечная анимация",
    `<div class="loader" role="status" aria-label="Загрузка"></div>`,
    `.loader {
  width: 48px;
  height: 48px;
  border: 6px solid #ddd0ff;
  border-top-color: #7446e2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    rotate: 1turn;
  }
}`,
  ],
];
export const starter = [
  `:root {
  --accent: #7446e2;
}
.card {
  max-width: 320px;
  margin: 20px auto;
  padding: 24px;
  border-radius: 24px;
  background: white;
  box-shadow: 0 16px 40px #4a2d9933;
  text-align: center;
}
.card img {
  border-radius: 50%;
}
.card button {
  padding: 12px 22px;
  border: 0;
  border-radius: 12px;
  background: var(--accent);
  color: white;
  font-size: 16px;
}`,
  `<article class="card">
  <img src="avatar.png" alt="Портрет" width="96" height="96">
  <h2>Привет, я Алия!</h2>
  <p>Это моя первая страница. Попробуйте изменить текст и цвета.</p>
  <button type="button">Написать мне</button>
</article>`,
];
export const plainBase = `* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 20px;
  background: #faf7ff;
  color: #241946;
  font: 16px/1.5 Arial, sans-serif;
}`;
