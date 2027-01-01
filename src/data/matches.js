// «Повтори картинку»: [id, название, подсказка, HTML, CSS в начале, ответ].
const level = (id, title, hint, html, start, answer) => ({
  id,
  title,
  hint,
  html,
  start,
  answer,
});
export const matches = [
  level(
    "color",
    "Цвет",
    "background, color",
    `<div class="box">Привет</div>`,
    `.box {
  width: 200px;
  padding: 40px;
  background: #dddddd;
}`,
    `.box {
  width: 200px;
  padding: 40px;
  background: #7446e2;
  color: white;
}`,
  ),
  level(
    "circle",
    "Круг",
    "width, height, border-radius",
    `<div class="ball"></div>`,
    `.ball {
  width: 80px;
  height: 80px;
  background: #ff7aa8;
}`,
    `.ball {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: #ff7aa8;
}`,
  ),
  level(
    "air",
    "Воздух",
    "padding, border-radius",
    `<p class="note">Чай готов</p>`,
    `.note {
  display: inline-block;
  margin: 0;
  background: #ffe08a;
}`,
    `.note {
  display: inline-block;
  margin: 0;
  padding: 20px 40px;
  border-radius: 16px;
  background: #ffe08a;
}`,
  ),
  level(
    "row",
    "В ряд",
    "display, gap",
    `<div class="row">
  <i></i>
  <i></i>
  <i></i>
</div>`,
    `i {
  display: block;
  width: 60px;
  height: 60px;
  background: #28bfae;
}`,
    `.row {
  display: flex;
  gap: 20px;
}
i {
  display: block;
  width: 60px;
  height: 60px;
  background: #28bfae;
}`,
  ),
  level(
    "edges",
    "По краям",
    "justify-content, align-items",
    `<div class="top">
  <b>Логотип</b>
  <span>Войти</span>
</div>`,
    `.top {
  display: flex;
  height: 70px;
  padding: 0 20px;
  background: #241946;
  color: white;
}`,
    `.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 70px;
  padding: 0 20px;
  background: #241946;
  color: white;
}`,
  ),
  level(
    "badge",
    "Ярлык в углу",
    "position, top, right",
    `<div class="card">
  <span class="sale">-20%</span>
</div>`,
    `.card {
  width: 220px;
  height: 140px;
  border-radius: 18px;
  background: #cdbcff;
}
.sale {
  padding: 4px 10px;
  border-radius: 10px;
  background: #ff4f87;
  color: white;
}`,
    `.card {
  position: relative;
  width: 220px;
  height: 140px;
  border-radius: 18px;
  background: #cdbcff;
}
.sale {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 10px;
  border-radius: 10px;
  background: #ff4f87;
  color: white;
}`,
  ),
  level(
    "button",
    "Кнопка",
    "padding, border, border-radius, font-weight, background",
    `<button class="btn">Записаться</button>`,
    `.btn {
  font-size: 18px;
}`,
    `.btn {
  padding: 16px 32px;
  border: 0;
  border-radius: 14px;
  background: #7446e2;
  color: white;
  font-size: 18px;
  font-weight: 700;
}`,
  ),
  level(
    "grid",
    "Сетка",
    "display, grid-template-columns, gap",
    `<div class="grid">
  <i></i><i></i><i></i>
  <i></i><i></i><i></i>
</div>`,
    `i {
  display: block;
  height: 60px;
  border-radius: 10px;
  background: #ffb648;
}`,
    `.grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}
i {
  display: block;
  height: 60px;
  border-radius: 10px;
  background: #ffb648;
}`,
  ),
  level(
    "profile",
    "Профиль",
    "display, align-items, gap, border-radius",
    `<div class="user">
  <img src="avatar.png" alt="Алия" width="72" height="72">
  <div>
    <b>Алия</b>
    <p>Учит CSS</p>
  </div>
</div>`,
    `.user {
  padding: 18px;
  background: white;
}
p {
  margin: 4px 0 0;
}`,
    `.user {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px;
  border-radius: 20px;
  background: white;
}
img {
  border-radius: 50%;
}
p {
  margin: 4px 0 0;
  color: #7446e2;
}`,
  ),
  level(
    "shop",
    "Карточка товара",
    "всё, чему вы научились",
    `<article class="card">
  <img src="mountain.jpg" alt="Озеро" width="240" height="120">
  <h3>Тур на озеро</h3>
  <p>450 сомони</p>
</article>`,
    `.card {
  width: 240px;
  background: white;
}`,
    `.card {
  width: 240px;
  overflow: hidden;
  border-radius: 20px;
  background: white;
  box-shadow: 0 12px 30px #24194633;
  text-align: center;
}
h3 {
  margin: 16px 0 4px;
  color: #241946;
}
p {
  margin: 0 0 18px;
  color: #2aa884;
  font-weight: 700;
}`,
  ),
];
