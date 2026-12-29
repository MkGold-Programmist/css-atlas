import { htmlProblems } from "../utils/diagnose.js";
// Задания по разметке. Каждая проверка: [что видит ученик, функция(документ, исходный код)].
const has =
  (sel, n = 1) =>
  (d) =>
    d.querySelectorAll(sel).length >= n;
const exactly = (sel, n) => (d) => d.querySelectorAll(sel).length === n;
const filled = (sel) => (d) =>
  [...d.querySelectorAll(sel)].some((e) => e.textContent.trim());
const says = (sel, text) => (d) =>
  [...d.querySelectorAll(sel)].some((e) =>
    e.textContent.trim().toLowerCase().includes(text.toLowerCase()),
  );
const clean = [
  "В разметке нет ошибок",
  (d, code) =>
    !!code.trim() && !htmlProblems(code).some((p) => p.severity === "error"),
];
const labelled = (d) => {
  const fields = [
    ...d.querySelectorAll(
      "input:not([type=hidden]):not([type=submit]),textarea,select",
    ),
  ];
  return (
    fields.length > 0 &&
    fields.every(
      (f) =>
        f.closest("label") ||
        (f.id && d.querySelector('label[for="' + CSS.escape(f.id) + '"]')),
    )
  );
};
const task = (
  id,
  tier,
  title,
  brief,
  hint,
  topics,
  starter,
  solution,
  checks,
  css = "",
) => ({
  id: "html-" + id,
  kind: "html",
  tier,
  title,
  brief,
  hint,
  topics: topics.split(" "),
  starter,
  solution,
  checks: [...checks, clean],
  css,
  xp: (tier + 1) * 20,
});
export const htmlTasks = [
  task(
    "hello",
    0,
    "Первые слова",
    "Сделайте главный заголовок «Привет, мир!» и абзац с любым текстом о себе.",
    "Главный заголовок пишут в h1, абзац в p.",
    "h1 p",
    "",
    "<h1>Привет, мир!</h1>\n<p>Меня зовут Алия, я учу HTML.</p>",
    [
      [
        "Есть заголовок h1 со словами «Привет, мир!»",
        says("h1", "привет, мир"),
      ],
      ["Есть абзац p с текстом", filled("p")],
    ],
  ),
  task(
    "shopping",
    0,
    "Список покупок",
    "Составьте список с маркерами из трёх покупок: хлеб, молоко, чай.",
    "Снаружи ul, внутри три li.",
    "ul li",
    "",
    "<ul>\n  <li>Хлеб</li>\n  <li>Молоко</li>\n  <li>Чай</li>\n</ul>",
    [
      ["Есть список ul", has("ul")],
      ["Внутри три пункта li", exactly("ul > li", 3)],
      [
        "Есть хлеб, молоко и чай",
        (d) => ["хлеб", "молоко", "чай"].every((x) => says("li", x)(d)),
      ],
    ],
  ),
  task(
    "recipe",
    0,
    "Рецепт по шагам",
    "Запишите три шага приготовления чая. Порядок важен, пусть номера поставит браузер.",
    "Нумерованный список создаёт ol.",
    "ol li",
    "<h2>Как заварить чай</h2>\n",
    "<h2>Как заварить чай</h2>\n<ol>\n  <li>Вскипятите воду</li>\n  <li>Засыпьте чай</li>\n  <li>Подождите 4 минуты</li>\n</ol>",
    [
      ["Список нумерованный", has("ol")],
      ["Три шага или больше", has("ol > li", 3)],
      [
        "Номера не напечатаны вручную",
        (d) =>
          has("ol > li")(d) &&
          ![...d.querySelectorAll("ol > li")].some((e) =>
            /^\d/.test(e.textContent.trim()),
          ),
      ],
    ],
  ),
  task(
    "link",
    0,
    "Дверь на другой сайт",
    "Превратите слово «энциклопедию» в ссылку на https://ru.wikipedia.org, которая откроется в новой вкладке.",
    "Нужны два атрибута: href и target.",
    "a",
    "<p>Откройте энциклопедию и найдите статью о Памире.</p>",
    '<p>Откройте <a href="https://ru.wikipedia.org" target="_blank">энциклопедию</a> и найдите статью о Памире.</p>',
    [
      ["Слово «энциклопедию» стало ссылкой", says("a", "энциклопедию")],
      [
        "Ссылка ведёт на ru.wikipedia.org",
        has('a[href^="https://ru.wikipedia.org"]'),
      ],
      ["Откроется в новой вкладке", has('a[target="_blank"]')],
    ],
  ),
  task(
    "photo",
    0,
    "Фото с подписью",
    "Поставьте картинку cat.jpg с описанием в alt и подпись «Мой кот» под ней.",
    "Картинку и подпись объединяет figure, сама подпись пишется в figcaption.",
    "img figure figcaption",
    "",
    '<figure>\n  <img src="cat.jpg" alt="Рыжий кот" width="240">\n  <figcaption>Мой кот</figcaption>\n</figure>',
    [
      ["Картинка cat.jpg на месте", has('img[src="cat.jpg"]')],
      ["В alt есть описание", (d) => !!d.querySelector("img")?.alt.trim()],
      ["Картинка лежит внутри figure", has("figure img")],
      ["Подпись «Мой кот» в figcaption", says("figure figcaption", "мой кот")],
    ],
  ),
  task(
    "broken-list",
    0,
    "Почините список",
    "В коде три ошибки: незакрытый тег, опечатка и лишний закрывающий тег. Найдите их.",
    "Смотрите на красное подчёркивание. Наведите на него, и появится объяснение.",
    "ul li strong",
    "<ul>\n  <li>Вода</lli>\n  <li><strong>Фонарик</li>\n  <li>Карта</li>\n</ul>\n</div>",
    "<ul>\n  <li>Вода</li>\n  <li><strong>Фонарик</strong></li>\n  <li>Карта</li>\n</ul>",
    [
      ["Три пункта остались на месте", exactly("ul > li", 3)],
      ["Фонарик выделен через strong", says("strong", "фонарик")],
      [
        "Выделен только фонарик",
        (d) => has("strong")(d) && !says("strong", "карта")(d),
      ],
    ],
  ),
  task(
    "emphasis",
    0,
    "Важное и новое",
    "Слово «срочно» сделайте важным, а «зелёный» подсветите маркером.",
    "Важность показывает strong, подсветку создаёт mark.",
    "strong mark",
    "<p>Нужен срочно зелёный чай.</p>",
    "<p>Нужен <strong>срочно</strong> <mark>зелёный</mark> чай.</p>",
    [
      ["«Срочно» внутри strong", says("strong", "срочно")],
      ["«Зелёный» внутри mark", says("mark", "зелёный")],
    ],
  ),
  task(
    "outline",
    1,
    "Ровная лестница заголовков",
    "Автор выбирал заголовки по размеру букв. Расставьте уровни по смыслу: книга, глава, часть главы.",
    "После h1 идёт h2, после него h3. Уровни не перескакивают.",
    "h1 h2 h3",
    "<h3>Путешествие на Памир</h3>\n<h1>День первый</h1>\n<h5>Дорога</h5>\n<h5>Ночёвка</h5>",
    "<h1>Путешествие на Памир</h1>\n<h2>День первый</h2>\n<h3>Дорога</h3>\n<h3>Ночёвка</h3>",
    [
      ["Название книги в h1", says("h1", "памир")],
      ["«День первый» в h2", says("h2", "день первый")],
      [
        "«Дорога» и «Ночёвка» в h3",
        (d) => says("h3", "дорога")(d) && says("h3", "ночёвка")(d),
      ],
      ["На странице один h1", exactly("h1", 1)],
    ],
  ),
  task(
    "page",
    1,
    "Каркас страницы",
    "Разложите страницу по местам: шапка с меню из двух ссылок, главное содержимое с заголовком, подвал.",
    "Понадобятся header, nav, main и footer.",
    "header nav main footer",
    "",
    '<header>\n  <nav>\n    <a href="#menu">Меню</a>\n    <a href="#map">Где мы</a>\n  </nav>\n</header>\n<main>\n  <h1>Чайхана «Рохат»</h1>\n  <p>Плов каждый день.</p>\n</main>\n<footer>Душанбе, 2026</footer>',
    [
      ["В шапке есть меню nav", has("header nav")],
      ["В меню две ссылки", has("nav a[href]", 2)],
      [
        "Один main с заголовком h1",
        (d) => exactly("main", 1)(d) && filled("main h1")(d),
      ],
      ["Есть footer с текстом", filled("footer")],
    ],
    "header{background:#eadfff;padding:12px;border-radius:12px}nav{display:flex;gap:16px}footer{border-top:1px solid #cbbdf0;padding-top:12px}",
  ),
  task(
    "no-divs",
    1,
    "Долой безликие div",
    "Перепишите разметку осмысленными тегами. Внешний вид почти не изменится, а смысл появится.",
    "Статья — article, заголовок — h2, дата — time, кнопка — button.",
    "article time button h2",
    '<div class="post">\n  <div class="title">Открылась библиотека</div>\n  <div class="date">3 июня 2026</div>\n  <div>Читальный зал работает до восьми.</div>\n  <div class="button">Записаться</div>\n</div>',
    '<article>\n  <h2>Открылась библиотека</h2>\n  <time datetime="2026-06-03">3 июня 2026</time>\n  <p>Читальный зал работает до восьми.</p>\n  <button type="button">Записаться</button>\n</article>',
    [
      ["Всё лежит в article", has("article")],
      ["Название в заголовке", says("article :is(h1,h2,h3)", "библиотека")],
      [
        'Дата в time с datetime="2026-06-03"',
        has('article time[datetime="2026-06-03"]'),
      ],
      ["Текст в абзаце p", says("article p", "читальный зал")],
      ["«Записаться» — настоящая кнопка", says("article button", "записаться")],
      ["Не осталось div", (d) => has("article")(d) && !d.querySelector("div")],
    ],
  ),
  task(
    "form",
    1,
    "Форма знакомства",
    "Соберите форму: имя, почта и кнопка «Отправить». У каждого поля подпись и name, почта обязательна.",
    'Поле можно вложить прямо в label. Почте нужен type="email" и required.',
    "form label input button",
    "<form>\n  \n</form>",
    '<form>\n  <label>Имя <input name="name"></label>\n  <label>Почта <input type="email" name="email" required></label>\n  <button>Отправить</button>\n</form>',
    [
      ["Два поля с name внутри form", has("form input[name]", 2)],
      ["Есть поле для почты", has('form input[type="email"]')],
      ["Почта обязательна", has('input[type="email"][required]')],
      ["У каждого поля есть label", labelled],
      ["Кнопка «Отправить»", says("form button", "отправить")],
    ],
    "form{display:grid;gap:12px;justify-items:start}",
  ),
  task(
    "schedule",
    1,
    "Расписание",
    "Сделайте таблицу: подпись «Расписание», строка заголовков «День» и «Урок», ниже две строки с данными.",
    "Подпись таблицы создаёт caption, заголовки столбцов — th.",
    "table caption tr th td",
    "<table>\n  \n</table>",
    "<table>\n  <caption>Расписание</caption>\n  <tr><th>День</th><th>Урок</th></tr>\n  <tr><td>Пн</td><td>HTML</td></tr>\n  <tr><td>Вт</td><td>CSS</td></tr>\n</table>",
    [
      ["Подпись «Расписание»", says("table caption", "расписание")],
      [
        "Заголовки «День» и «Урок» в th",
        (d) => says("th", "день")(d) && says("th", "урок")(d),
      ],
      [
        "Две строки с данными",
        (d) =>
          [...d.querySelectorAll("tr")].filter(
            (r) => r.querySelectorAll("td").length >= 2,
          ).length >= 2,
      ],
    ],
    "table{border-collapse:collapse}th,td{border:1px solid #b7a4e6;padding:8px 14px}",
  ),
  task(
    "radio",
    1,
    "Только один ответ",
    "Сейчас можно выбрать оба размера сразу. Сделайте так, чтобы выбирался один, и отметьте «Средний» заранее.",
    "Радиокнопки с одинаковым name образуют группу. Отметку ставит checked.",
    "input label fieldset",
    '<fieldset>\n  <legend>Размер</legend>\n  <label><input type="radio" name="small"> Маленький</label>\n  <label><input type="radio" name="medium"> Средний</label>\n</fieldset>',
    '<fieldset>\n  <legend>Размер</legend>\n  <label><input type="radio" name="size"> Маленький</label>\n  <label><input type="radio" name="size" checked> Средний</label>\n</fieldset>',
    [
      ["Две радиокнопки", exactly('input[type="radio"]', 2)],
      [
        "Имя у них общее",
        (d) => {
          const r = [...d.querySelectorAll('input[type="radio"]')];
          return (
            r.length > 1 && !!r[0].name && r.every((x) => x.name === r[0].name)
          );
        },
      ],
      [
        "Заранее отмечен «Средний»",
        (d) =>
          [...d.querySelectorAll("input[checked]")].length === 1 &&
          says("label:has(input[checked])", "средний")(d),
      ],
    ],
  ),
  task(
    "faq",
    1,
    "Ответы без скриптов",
    "Сделайте два раскрывающихся вопроса. Пусть открытым остаётся только один из них.",
    "Одинаковый атрибут name у details связывает их в группу.",
    "details summary",
    "",
    '<details name="faq">\n  <summary>Есть доставка?</summary>\n  <p>Да, за час.</p>\n</details>\n<details name="faq">\n  <summary>Можно вернуть?</summary>\n  <p>В течение 14 дней.</p>\n</details>',
    [
      ["Два блока details", has("details", 2)],
      [
        "У каждого есть summary с вопросом",
        (d) => {
          const l = [...d.querySelectorAll("details")];
          return (
            l.length > 1 &&
            l.every((x) =>
              x.querySelector(":scope > summary")?.textContent.trim(),
            )
          );
        },
      ],
      [
        "Внутри есть ответы",
        (d) => {
          const l = [...d.querySelectorAll("details")];
          return (
            l.length > 1 &&
            l.every(
              (x) =>
                x.textContent.trim().length >
                (x.querySelector("summary")?.textContent.trim().length ?? 0),
            )
          );
        },
      ],
      [
        "Открывается только один",
        (d) => {
          const l = [...d.querySelectorAll("details")];
          return (
            l.length > 1 &&
            !!l[0].getAttribute("name") &&
            l.every((x) => x.getAttribute("name") === l[0].getAttribute("name"))
          );
        },
      ],
    ],
  ),
  task(
    "media",
    2,
    "Картинка под экран",
    "На узком экране покажите cat.jpg, на широком mountain.jpg. Граница 500px. Не забудьте запасной img.",
    "Внутри picture сначала source с media и srcset, последним img.",
    "picture source img",
    "",
    '<picture>\n  <source media="(width < 500px)" srcset="cat.jpg">\n  <img src="mountain.jpg" alt="Озеро в горах" width="260">\n</picture>',
    [
      ["Есть picture с источником", has("picture > source[media][srcset]")],
      [
        "Условие упоминает 500px",
        (d) =>
          /\b(499|500)(\.\d+)?px/.test(d.querySelector("source")?.media || ""),
      ],
      [
        "Для узкого экрана cat.jpg",
        (d) => {
          const s = [...d.querySelectorAll("source")].find(
            (x) => x.getAttribute("srcset") === "cat.jpg",
          );
          return s
            ? /<|max-width/.test(s.media)
            : has('img[src="cat.jpg"]')(d) &&
                has('source[srcset="mountain.jpg"]')(d);
        },
      ],
      [
        "Запасной img последний и с alt",
        (d) => {
          const last = d.querySelector("picture")?.lastElementChild;
          return last?.localName === "img" && !!last.alt.trim();
        },
      ],
    ],
  ),
  task(
    "dialog",
    2,
    "Окно без JavaScript",
    "Кнопка «Открыть» должна показать модальное окно, а кнопка внутри — закрыть его. Ни строчки скрипта.",
    "Кнопке нужны commandfor с id окна и command: show-modal или close.",
    "dialog button",
    '<button>Открыть</button>\n<dialog id="window">\n  <p>Получилось!</p>\n</dialog>',
    '<button commandfor="window" command="show-modal">Открыть</button>\n<dialog id="window">\n  <p>Получилось!</p>\n  <button commandfor="window" command="close">Закрыть</button>\n</dialog>',
    [
      [
        "Кнопка снаружи открывает окно",
        (d) => {
          const w = d.querySelector("dialog[id]");
          return (
            !!w &&
            [...d.querySelectorAll('button[command="show-modal"]')].some(
              (b) => !w.contains(b) && b.getAttribute("commandfor") === w.id,
            )
          );
        },
      ],
      [
        "Кнопка внутри закрывает",
        (d) => {
          const w = d.querySelector("dialog[id]");
          return (
            (!!w &&
              [...w.querySelectorAll('button[command="close"]')].some(
                (b) => b.getAttribute("commandfor") === w.id,
              )) ||
            has('dialog form[method="dialog"] button')(d)
          );
        },
      ],
      [
        "Окно закрыто при загрузке",
        (d) => has("dialog")(d) && !d.querySelector("dialog[open]"),
      ],
    ],
  ),
  task(
    "spans",
    2,
    "Клетки-великаны",
    "В таблице 2×2 верхняя ячейка «Итог недели» должна занять оба столбца.",
    "Количество столбцов задаёт colspan. Лишнюю ячейку уберите.",
    "td tr table",
    "<table>\n  <tr><td>Итог недели</td><td></td></tr>\n  <tr><td>5 уроков</td><td>3 задачи</td></tr>\n</table>",
    '<table>\n  <tr><td colspan="2">Итог недели</td></tr>\n  <tr><td>5 уроков</td><td>3 задачи</td></tr>\n</table>',
    [
      [
        "«Итог недели» занимает два столбца",
        says('[colspan="2"]', "итог недели"),
      ],
      [
        "В первой строке одна ячейка",
        (d) => d.querySelector("tr")?.children.length === 1,
      ],
      [
        "Во второй строке две ячейки",
        (d) => d.querySelectorAll("tr")[1]?.children.length === 2,
      ],
    ],
    "table{border-collapse:collapse}td{border:1px solid #b7a4e6;padding:12px 20px}",
  ),
  task(
    "access",
    2,
    "Страница для всех",
    "Исправьте то, что мешает людям с программой чтения: картинка, поле и кнопка без понятных имён.",
    "Картинке нужен alt, полю label, кнопке с крестиком aria-label.",
    "img label button input",
    '<img src="mountain.jpg" width="200">\n<input type="email" placeholder="Почта">\n<button type="button">✕</button>',
    '<img src="mountain.jpg" alt="Озеро в горах" width="200">\n<label>Почта <input type="email"></label>\n<button type="button" aria-label="Закрыть">✕</button>',
    [
      ["У картинки есть описание", (d) => !!d.querySelector("img")?.alt.trim()],
      ["У поля есть подпись", labelled],
      [
        "У кнопки есть имя",
        (d) =>
          !!d.querySelector("button")?.getAttribute("aria-label")?.trim() ||
          /[а-яa-z]{3}/i.test(d.querySelector("button")?.textContent || ""),
      ],
    ],
  ),
  task(
    "broken-page",
    2,
    "Большой ремонт",
    "Коллега торопился. Приведите страницу в порядок: шесть недочётов.",
    "Начните с подчёркнутых мест, затем замените устаревшие теги. Центр и цвет зададут стили.",
    "main h1 p img ul",
    '<main>\n  <hh1>Меню дня</h1>\n  <center>Готовим с утра</center>\n  <img src="mountain.jpg" width="200">\n  <ul>\n    <p>Плов</p>\n    <li>Шурпа\n  </ul>\n  <font color="red">Без выходных</font>\n',
    '<main>\n  <h1>Меню дня</h1>\n  <p>Готовим с утра</p>\n  <img src="mountain.jpg" alt="Вид из окна" width="200">\n  <ul>\n    <li>Плов</li>\n    <li>Шурпа</li>\n  </ul>\n  <p>Без выходных</p>\n</main>',
    [
      ["Заголовок «Меню дня» в h1", says("h1", "меню дня")],
      [
        "Нет устаревших тегов",
        (d) => has("main")(d) && !d.querySelector("center,font"),
      ],
      [
        "Текст «Готовим с утра» и «Без выходных» сохранён",
        (d) =>
          /готовим с утра/i.test(d.body.textContent) &&
          /без выходных/i.test(d.body.textContent),
      ],
      ["У картинки есть alt", (d) => !!d.querySelector("img")?.alt.trim()],
      [
        "В списке только li",
        (d) => has("ul > li", 2)(d) && !d.querySelector("ul > :not(li)"),
      ],
      ["main закрыт", (d, code) => /<\/main>/i.test(code)],
    ],
  ),
  task(
    "profile",
    3,
    "Страница целиком",
    "Соберите страницу-визитку по памяти: шапка с меню, статья с фото и списком умений, форма связи, подвал с почтой.",
    "Почта в подвале — это ссылка mailto: внутри address.",
    "header nav main article figure form footer address",
    "",
    '<header>\n  <nav>\n    <a href="#skills">Умения</a>\n    <a href="#contact">Связь</a>\n  </nav>\n</header>\n<main>\n  <h1>Алия Каримова</h1>\n  <article>\n    <figure>\n      <img src="avatar.png" alt="Портрет Алии" width="120">\n      <figcaption>Это я</figcaption>\n    </figure>\n    <h2 id="skills">Умения</h2>\n    <ul>\n      <li>HTML</li>\n      <li>CSS</li>\n      <li>Терпение</li>\n    </ul>\n  </article>\n  <form id="contact">\n    <label>Ваше имя <input name="name" required></label>\n    <label>Сообщение <textarea name="text"></textarea></label>\n    <button>Отправить</button>\n  </form>\n</main>\n<footer>\n  <address><a href="mailto:aliya@example.com">aliya@example.com</a></address>\n</footer>',
    [
      [
        "Меню в шапке ведёт к разделам",
        (d) =>
          [...d.querySelectorAll('header nav a[href^="#"]')].filter(
            (a) => a.hash.length > 1 && d.getElementById(a.hash.slice(1)),
          ).length >= 2,
      ],
      ["Один h1 внутри main", exactly("main h1", 1)],
      [
        "В статье фото с описанием",
        (d) => !!d.querySelector("article img")?.alt.trim(),
      ],
      ["Список минимум из трёх умений", has("article :is(ul,ol) > li", 3)],
      [
        "У полей формы есть подписи",
        (d) => has("form button")(d) && labelled(d),
      ],
      ["Почта в footer address", has('footer address a[href^="mailto:"]')],
    ],
  ),
];
export function checkHTML(task, code) {
  const doc = new DOMParser().parseFromString(code, "text/html");
  return task.checks.map(([label, test]) => {
    let ok = false;
    try {
      ok = !!test(doc, code);
    } catch {}
    return { label, ok };
  });
}
