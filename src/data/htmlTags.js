// Справочник HTML. Одна запись — один тег. Порядок задаёт таблицу элементов.
// el(имя, уровень, коротко, подробнее, пример, дополнительные поля)
// attrs: "имя=значение|пояснение" либо "имя|пояснение" для логического атрибута.
// bad: [ошибка, как правильно, почему]. demo заменяет результат для тегов из head.
export const tagGroups = {
  root: ["Каркас", "Документ, его настройки и всё, что живёт в head"],
  sections: ["Структура", "Крупные части страницы и заголовки"],
  text: ["Блоки", "Абзацы, списки, цитаты и иллюстрации"],
  inline: ["В строке", "Смысл и оформление слов внутри текста"],
  media: ["Медиа", "Картинки, звук, видео и графика"],
  table: ["Таблицы", "Строки, столбцы и заголовки данных"],
  form: ["Формы", "Поля, кнопки и всё для ввода"],
  active: ["Действия", "Раскрытие, окна и сценарии"],
  old: ["Устаревшие", "Встречаются в старом коде. В новом не используйте"],
};
let section = "";
const list = [];
const el = (name, level, desc, text, html, extra = {}) =>
  list.push({
    id: "tag~" + name,
    n: name,
    group: section,
    level,
    desc,
    text,
    html,
    attrs: [],
    rel: [],
    css: [],
    ...extra,
    ...(extra.rel ? { rel: extra.rel.split(" ") } : {}),
    ...(extra.css ? { css: extra.css.split(" ") } : {}),
  });

const windowMock = (tab, body) =>
  `<div style="border:1px solid #cbbdf0;border-radius:12px;overflow:hidden;background:#fff;max-width:440px;margin:auto"><div style="background:#e6ddfb;padding:9px 12px 0;display:flex"><div style="background:#fff;border-radius:9px 9px 0 0;padding:7px 14px;font-size:14px">${tab}</div></div><div style="padding:16px">${body}</div></div>`;

section = "root";
el(
  "html",
  0,
  "Корень всей страницы",
  "Внутри него лежат ровно два тега: head и body. Атрибут lang подсказывает браузеру и программам чтения язык страницы.",
  `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8">
    <title>Моя страница</title>
  </head>
  <body>
    <h1>Привет!</h1>
  </body>
</html>`,
  {
    demo: windowMock("Моя страница", "<h1 style='margin:0'>Привет!</h1>"),
    attrs: [
      "lang=ru|язык страницы: ru, tg, en",
      "dir=rtl|направление письма справа налево",
    ],
    rel: "head body title meta",
    css: "font-size color-scheme scroll-behavior",
    bad: [
      "<html>",
      '<html lang="ru">',
      "Без lang программа чтения с экрана может читать русский текст с английским произношением.",
    ],
  },
);
el(
  "head",
  0,
  "Служебная часть страницы",
  "Посетитель не видит содержимое head. Здесь лежат название вкладки, кодировка, стили и настройки для телефона.",
  `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Кофейня «Зерно»</title>
  <link rel="stylesheet" href="style.css">
</head>`,
  {
    demo: windowMock(
      "Кофейня «Зерно»",
      "<small>Из head видно только название вкладки. Остальное работает незаметно.</small>",
    ),
    rel: "title meta link style",
    bad: [
      "<head><h1>Заголовок</h1></head>",
      "<body><h1>Заголовок</h1></body>",
      "Видимое содержимое пишут в body. Браузер сам закроет head раньше времени.",
    ],
  },
);
el(
  "body",
  0,
  "Всё, что видит посетитель",
  "На странице один body. По умолчанию браузер даёт ему внешний отступ 8px, поэтому его часто обнуляют.",
  `<body>
  <h1>Пекарня</h1>
  <p>Открыты каждый день.</p>
</body>`,
  { rel: "html head main", css: "margin font-family background-color" },
);
el(
  "title",
  0,
  "Название вкладки и заголовок в поиске",
  "Делайте его коротким и разным для каждой страницы. По нему человек находит нужную вкладку.",
  `<title>Рецепт плова за 60 минут</title>`,
  {
    demo: windowMock(
      "Рецепт плова за 60 м…",
      "<small>Так название видно во вкладке, закладках и поиске.</small>",
    ),
    rel: "head meta h1",
    bad: [
      "<title>Главная</title>",
      "<title>Кофейня «Зерно» в Душанбе</title>",
      "По слову «Главная» нельзя понять, какой это сайт.",
    ],
  },
);
el(
  "meta",
  1,
  "Сведения о странице",
  "Один тег сообщает один факт: кодировку, описание для поиска или масштаб на телефоне.",
  `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Свежий хлеб каждое утро">`,
  {
    void: true,
    demo: `<div style="max-width:440px;margin:auto"><small>Пример выдачи поиска</small><p style="color:#4522b8;font-size:20px;margin:6px 0">Пекарня «Тандыр»</p><p style="margin:0">Свежий хлеб каждое утро</p></div>`,
    attrs: [
      "charset=utf-8|кодировка, нужна для кириллицы",
      "name=description|какой факт сообщаем",
      "content=Текст|значение этого факта",
    ],
    rel: "head title link",
    bad: [
      "<!-- meta viewport забыли -->",
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      "Без viewport телефон показывает уменьшенную версию для компьютера.",
    ],
  },
);
el(
  "link",
  0,
  "Подключает файл стилей или иконку",
  "Это не ссылка для посетителя. Тег связывает страницу с внешним файлом и живёт в head.",
  `<link rel="stylesheet" href="style.css">
<link rel="icon" href="logo.svg">`,
  {
    void: true,
    demo: `<div style="display:flex;gap:20px;justify-content:center"><div><small>Без style.css</small><br><button>Купить</button></div><div><small>С ним</small><br><button style="background:#7446e2;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-size:16px">Купить</button></div></div>`,
    attrs: [
      "rel=stylesheet|чем файл приходится странице",
      "href=style.css|путь к файлу",
      "media=print|когда применять стили",
    ],
    rel: "style a head",
    bad: [
      '<link href="style.css">',
      '<link rel="stylesheet" href="style.css">',
      "Без rel браузер не поймёт, что это стили, и ничего не применит.",
    ],
  },
);
el(
  "style",
  0,
  "CSS прямо внутри страницы",
  "Удобен для маленьких примеров. Когда страниц несколько, стили выносят в отдельный файл через link.",
  `<style>
  h2 { color: rebeccapurple; }
</style>
<h2>Я фиолетовый</h2>`,
  {
    rel: "link head",
    attrs: ["media=(width > 600px)|условие применения"],
    css: "color",
  },
);
el(
  "base",
  2,
  "Общая основа для относительных адресов",
  "Все короткие адреса на странице будут отсчитываться от href. Нужен редко и легко ломает якорные ссылки.",
  `<base href="https://example.com/shop/">
<a href="cart.html">Корзина</a>`,
  {
    void: true,
    demo: `<p style="text-align:center"><a href="#">Корзина</a><br><small>откроет https://example.com/shop/cart.html</small></p>`,
    attrs: [
      "href=https://example.com/|основа адресов",
      "target=_blank|где открывать ссылки",
    ],
    rel: "a link head",
  },
);

section = "sections";
el(
  "header",
  0,
  "Шапка страницы или раздела",
  "Обычно содержит логотип, меню или заголовок статьи. На странице может быть несколько header, например у каждой статьи.",
  `<header>
  <strong>Книжный двор</strong>
  <nav>
    <a href="#new">Новинки</a>
    <a href="#sale">Скидки</a>
  </nav>
</header>`,
  {
    rel: "nav footer main head",
    css: "display justify-content position",
    bad: [
      "<head>Логотип и меню</head>",
      "<header>Логотип и меню</header>",
      "head хранит настройки, header показывает шапку. Имена похожи, задачи разные.",
    ],
  },
);
el(
  "nav",
  0,
  "Блок с основными ссылками",
  "Для главного меню, оглавления или хлебных крошек. Программы чтения позволяют сразу перейти к нему.",
  `<nav aria-label="Главное меню">
  <a href="#menu">Меню</a>
  <a href="#about">О нас</a>
  <a href="#contacts">Контакты</a>
</nav>`,
  {
    attrs: ["aria-label=Главное меню|имя блока для программ чтения"],
    rel: "header ul a menu",
    css: "display gap flex-wrap",
  },
);
el(
  "main",
  0,
  "Главное содержимое страницы",
  "То, ради чего пришли: статья, список товаров, форма. Видимый main на странице один.",
  `<header>Шапка сайта</header>
<main>
  <h1>Как заварить чай</h1>
  <p>Прогрейте чайник и залейте листья водой.</p>
</main>
<footer>Контакты</footer>`,
  {
    rel: "header footer article body",
    css: "max-width margin-inline",
    bad: [
      "<main>…</main><main>…</main>",
      "<main>…</main>",
      "Один main показывает, где начинается самое важное.",
    ],
  },
);
el(
  "article",
  1,
  "Самостоятельный материал",
  "Проверка простая: имеет ли этот кусок смысл отдельно, на другом сайте? Новость, отзыв и карточка товара подходят.",
  `<article>
  <h2>В городе открылся парк</h2>
  <p>Там посадили 300 деревьев.</p>
  <time datetime="2026-05-12">12 мая</time>
</article>`,
  { rel: "section header time main", css: "padding border-radius box-shadow" },
);
el(
  "section",
  1,
  "Раздел с одной темой",
  "Почти всегда начинается с заголовка. Если заголовок придумать не получается, скорее всего нужен div.",
  `<section>
  <h2>Доставка</h2>
  <p>Привезём за час по всему городу.</p>
</section>`,
  {
    rel: "article div h2 main",
    attrs: ["aria-label=Доставка|имя раздела, если нет заголовка"],
    css: "padding-block background-color",
    bad: [
      '<section class="row">…</section>',
      '<div class="row">…</div>',
      "Для обёртки ради стилей используйте div.",
    ],
  },
);
el(
  "aside",
  1,
  "Дополнение к основному содержимому",
  "Боковая колонка, справка по теме, блок «Читайте также». Страница останется понятной и без него.",
  `<p>Байкал — самое глубокое озеро мира.</p>
<aside>
  <strong>Кстати</strong>
  <p>Его глубина 1642 метра.</p>
</aside>`,
  { rel: "main section article", css: "width border-left background-color" },
);
el(
  "footer",
  0,
  "Подвал страницы или раздела",
  "Контакты, авторство, ссылки на документы. Может быть и у отдельной статьи.",
  `<footer>
  <p>© 2026 Книжный двор</p>
  <a href="mailto:hello@example.com">Написать нам</a>
</footer>`,
  { rel: "header address small", css: "margin-top color padding" },
);
for (const [n, level, desc, text, html] of [
  [
    "h1",
    0,
    "Главный заголовок страницы",
    "Отвечает на вопрос «о чём эта страница». Обычно он один.",
    "<h1>Поход на Искандеркуль</h1>\n<p>Маршрут на два дня.</p>",
  ],
  [
    "h2",
    0,
    "Заголовок большого раздела",
    "Делит страницу на основные части. По заголовкам строится оглавление.",
    "<h1>Поход на озеро</h1>\n<h2>Что взять с собой</h2>\n<p>Палатку и тёплую куртку.</p>",
  ],
  [
    "h3",
    0,
    "Подзаголовок внутри h2",
    "Уточняет тему раздела. Выбирайте уровень по смыслу, размер задавайте в CSS.",
    "<h2>Что взять с собой</h2>\n<h3>Одежда</h3>\n<p>Куртка и запасные носки.</p>",
  ],
  [
    "h4",
    1,
    "Заголовок четвёртого уровня",
    "Нужен в длинных инструкциях и документации, внутри раздела h3.",
    "<h3>Одежда</h3>\n<h4>Для дождя</h4>\n<p>Дождевик и чехол на рюкзак.</p>",
  ],
  [
    "h5",
    1,
    "Заголовок пятого уровня",
    "Встречается редко. Глубокая вложенность часто говорит, что страницу пора разделить.",
    "<h4>Для дождя</h4>\n<h5>Дождевик</h5>\n<p>Лёгкий, до колен.</p>",
  ],
  [
    "h6",
    1,
    "Самый младший заголовок",
    "Шестой уровень последний, тега h7 не существует.",
    "<h5>Дождевик</h5>\n<h6>Как сушить</h6>\n<p>Разверните на ветке.</p>",
  ],
])
  el(n, level, desc, text, html, {
    rel: ["h1", "h2", "h3", "hgroup"].filter((x) => x !== n).join(" "),
    css: "font-size line-height margin",
    bad:
      n === "h1"
        ? [
            '<div class="title">Поход</div>',
            "<h1>Поход</h1>",
            "Поиск и программы чтения узнают заголовок по тегу. Большой шрифт им ничего не говорит.",
          ]
        : [
            "<h1>Тема</h1><h4>Раздел</h4>",
            "<h1>Тема</h1><h2>Раздел</h2>",
            "Не перескакивайте уровни ради размера шрифта.",
          ],
  });
el(
  "hgroup",
  2,
  "Заголовок вместе с подзаголовком",
  "Объединяет один заголовок h1–h6 и поясняющие абзацы рядом.",
  `<hgroup>
  <h1>Ночной рынок</h1>
  <p>Еда, музыка и мастера со всей страны</p>
</hgroup>`,
  { rel: "h1 p header", css: "text-align" },
);
el(
  "search",
  2,
  "Область поиска или фильтров",
  "Новый смысловой тег. Обозначает место, где ищут. Саму форму и поле кладут внутрь.",
  `<search>
  <form>
    <label>Найти книгу <input type="search"></label>
    <button>Искать</button>
  </form>
</search>`,
  { rel: "form input nav" },
);
el(
  "address",
  1,
  "Контакты автора или организации",
  "Почта, телефон, адрес того, кто отвечает за страницу. По умолчанию текст курсивный.",
  `<address>
  Пишите: <a href="mailto:hi@example.com">hi@example.com</a><br>
  Душанбе, проспект Рудаки
</address>`,
  { rel: "footer a", css: "font-style" },
);

section = "text";
el(
  "p",
  0,
  "Абзац текста",
  "Самый частый тег. Браузер сам добавляет отступ сверху и снизу.",
  `<p>Первый абзац рассказывает о главном.</p>
<p>Второй продолжает мысль.</p>`,
  {
    rel: "br div h2 span",
    css: "line-height margin max-width",
    bad: [
      "<p>Текст<div>Блок</div></p>",
      "<p>Текст</p><div>Блок</div>",
      "Внутрь p нельзя вложить блок. Браузер закроет абзац перед div.",
    ],
  },
);
el(
  "div",
  0,
  "Нейтральная коробка",
  "Ничего не означает, просто объединяет элементы, чтобы задать им общие стили.",
  `<div class="card">
  <h3>Чай с мятой</h3>
  <p>12 сомони</p>
</div>`,
  {
    style: `.card {
  padding: 16px 20px;
  border-radius: 16px;
  background: #eadfff;
}`,
    attrs: [
      "class=card|имя для стилей",
      "id=menu|уникальное имя на странице",
      "hidden|прячет элемент",
    ],
    rel: "span section article",
    css: "display padding width",
    bad: [
      '<div onclick="…">Купить</div>',
      "<button>Купить</button>",
      "По div не попасть клавишей Tab. Кнопка умеет это сама.",
    ],
  },
);
el(
  "br",
  0,
  "Перенос строки",
  "Нужен там, где перенос — часть смысла: адрес, стихи.",
  `<p>г. Худжанд<br>ул. Ленина, 5<br>кв. 12</p>`,
  {
    void: true,
    rel: "p wbr hr",
    bad: [
      "Текст<br><br><br>Текст",
      "<p>Текст</p><p>Текст</p>",
      "Расстояние задают отступами в CSS.",
    ],
  },
);
el(
  "hr",
  0,
  "Смена темы, обычно линия",
  "Отделяет одну сцену или мысль от другой.",
  `<p>Так закончился первый день.</p>
<hr>
<p>Утром мы вышли к перевалу.</p>`,
  { void: true, rel: "p br section", css: "border height margin" },
);
el(
  "ul",
  0,
  "Список с маркерами",
  "Для перечня, где порядок не важен. Прямо внутри могут быть только li.",
  `<ul>
  <li>Мука</li>
  <li>Вода</li>
  <li>Соль</li>
</ul>`,
  {
    rel: "li ol menu nav",
    css: "list-style padding-left gap",
    bad: [
      "<ul><p>Мука</p></ul>",
      "<ul><li>Мука</li></ul>",
      "Прямые дети ul — это li. Остальное кладут внутрь li.",
    ],
  },
);
el(
  "ol",
  0,
  "Нумерованный список",
  "Для шагов, рейтинга и всего, где важен порядок. Числа ставит браузер.",
  `<ol>
  <li>Вскипятите воду</li>
  <li>Засыпьте чай</li>
  <li>Подождите 4 минуты</li>
</ol>`,
  {
    attrs: [
      "start=5|с какого числа начать",
      "reversed|считать в обратную сторону",
      "type=I|вид номера: 1, a, A, i, I",
    ],
    rel: "li ul",
    css: "list-style padding-left",
  },
);
el(
  "li",
  0,
  "Пункт списка",
  "Живёт внутри ul, ol или menu. Внутрь можно положить абзац, картинку и даже другой список.",
  `<ul>
  <li>Фрукты
    <ul>
      <li>Гранат</li>
      <li>Абрикос</li>
    </ul>
  </li>
  <li>Овощи</li>
</ul>`,
  {
    rel: "ul ol menu",
    attrs: ["value=10|свой номер пункта внутри ol"],
    css: "list-style margin",
  },
);
el(
  "menu",
  2,
  "Список команд",
  "Ведёт себя как ul, но по смыслу это набор кнопок или действий.",
  `<menu>
  <li><button>Копировать</button></li>
  <li><button>Вставить</button></li>
</menu>`,
  { rel: "ul li button nav" },
);
el(
  "dl",
  1,
  "Список пар «термин — описание»",
  "Словарь, характеристики товара, вопросы и ответы.",
  `<dl>
  <dt>HTML</dt>
  <dd>Каркас страницы</dd>
  <dt>CSS</dt>
  <dd>Внешний вид</dd>
</dl>`,
  { rel: "dt dd ul", css: "display grid-template-columns" },
);
el(
  "dt",
  1,
  "Термин в списке описаний",
  "Стоит перед одним или несколькими dd.",
  `<dl>
  <dt>Вес</dt>
  <dd>1,2 кг</dd>
</dl>`,
  { rel: "dl dd", css: "font-weight" },
);
el(
  "dd",
  1,
  "Описание термина",
  "Браузер сдвигает его вправо. Отступ убирают через margin.",
  `<dl>
  <dt>Цвета</dt>
  <dd>Белый</dd>
  <dd>Синий</dd>
</dl>`,
  { rel: "dl dt", css: "margin" },
);
el(
  "blockquote",
  1,
  "Большая цитата отдельным блоком",
  "Только для чужих слов. Источник пишут рядом, адрес можно указать в cite.",
  `<blockquote>
  Повторение — мать учения.
</blockquote>
<p>Русская пословица</p>`,
  {
    attrs: ["cite=https://example.com|адрес источника, на экране не виден"],
    rel: "q cite figure",
    css: "border-left padding font-style",
  },
);
el(
  "pre",
  1,
  "Текст как набран",
  "Сохраняет пробелы и переносы, шрифт с буквами одной ширины. Для кода и рисунков символами.",
  `<pre>
 /\\_/\\
( o.o )
 > ^ <
</pre>`,
  { rel: "code samp", css: "white-space overflow tab-size" },
);
el(
  "figure",
  1,
  "Иллюстрация с подписью",
  "Картинка, схема, код или цитата, на которую ссылается текст.",
  `<figure>
  <img src="mountain.jpg" alt="Горное озеро на закате" width="260">
  <figcaption>Озеро в Фанских горах</figcaption>
</figure>`,
  { rel: "figcaption img blockquote", css: "margin" },
);
el(
  "figcaption",
  1,
  "Подпись к иллюстрации",
  "Ставится первым или последним внутри figure.",
  `<figure>
  <img src="cat.jpg" alt="Рыжий кот" width="180">
  <figcaption>Рис. 1. Кот проверяет код</figcaption>
</figure>`,
  { rel: "figure img caption", css: "font-size color text-align" },
);

section = "inline";
el(
  "a",
  0,
  "Ссылка",
  "Ведёт на другую страницу, к месту на этой странице, на почту или телефон.",
  `<p>Почитайте <a href="https://example.com">историю чая</a>
или <a href="tel:+992000000000">позвоните нам</a>.</p>`,
  {
    attrs: [
      "href=https://example.com|куда ведёт",
      "target=_blank|открыть в новой вкладке",
      "download|скачать файл",
      "title=Подсказка|текст при наведении",
    ],
    rel: "button nav link",
    css: "color text-decoration display",
    bad: [
      '<a href="…">Нажмите здесь</a>',
      '<a href="…">Расписание автобусов</a>',
      "По тексту ссылки должно быть понятно, что откроется.",
    ],
  },
);
el(
  "strong",
  0,
  "Важные слова",
  "Говорит «это важно» и делает текст жирным.",
  `<p><strong>Внимание!</strong> Вода горячая.</p>`,
  {
    rel: "b em mark",
    css: "font-weight",
    bad: [
      "<strong>весь длинный абзац</strong>",
      "<strong>одно</strong> важное слово",
      "Если выделено всё, не выделено ничего.",
    ],
  },
);
el(
  "em",
  0,
  "Смысловое ударение",
  "Меняет интонацию фразы. Браузер показывает курсивом.",
  `<p>Я просил <em>зелёный</em> чай.</p>`,
  { rel: "i strong", css: "font-style" },
);
el(
  "b",
  1,
  "Привлекает внимание без важности",
  "Ключевые слова, названия в обзоре. Если речь о важности, берите strong.",
  `<p>В составе <b>курага</b>, <b>орехи</b> и мёд.</p>`,
  { rel: "strong mark", css: "font-weight" },
);
el(
  "i",
  1,
  "Слово другого рода",
  "Термин, иностранная фраза, мысль героя. Для ударения есть em.",
  `<p>Растение <i lang="la">Tulipa</i> цветёт весной.</p>`,
  { rel: "em dfn cite", attrs: ["lang=la|язык фрагмента"], css: "font-style" },
);
el(
  "u",
  2,
  "Пометка подчёркиванием",
  "Например, слово с ошибкой. Обычный текст так не выделяют, его примут за ссылку.",
  `<p>Ученик написал <u>превет</u>.</p>`,
  { rel: "s ins", css: "text-decoration" },
);
el(
  "s",
  1,
  "Больше не актуально",
  "Старая цена, проданный товар. Для правок в документе есть del.",
  `<p><s>120 сомони</s> <strong>90 сомони</strong></p>`,
  { rel: "del u", css: "text-decoration color" },
);
el(
  "small",
  0,
  "Примечание мелким шрифтом",
  "Юридические оговорки, авторские права, пояснения.",
  `<p>Доставка бесплатно <small>при заказе от 100 сомони</small></p>`,
  { rel: "footer p", css: "font-size opacity" },
);
el(
  "mark",
  0,
  "Подсветка маркером",
  "Показывает место, на которое стоит посмотреть сейчас, например найденное слово.",
  `<p>Поиск «чай»: зелёный <mark>чай</mark> с жасмином.</p>`,
  { rel: "strong b", css: "background-color color" },
);
el(
  "span",
  0,
  "Нейтральная обёртка в строке",
  "Как div, только внутри текста. Нужен, чтобы оформить часть фразы.",
  `<p>Статус: <span class="ok">готово</span></p>`,
  {
    style: `.ok {
  padding: 2px 10px;
  border-radius: 20px;
  background: #c9f5e4;
  color: #045c46;
}`,
    attrs: ["class=ok|имя для стилей"],
    rel: "div strong",
    css: "color display padding",
  },
);
el(
  "code",
  0,
  "Фрагмент кода в тексте",
  "Команда, имя файла или свойства. Для нескольких строк добавьте pre.",
  `<p>Свойство <code>color</code> меняет цвет текста.</p>`,
  { rel: "pre kbd samp var", css: "font-family background-color" },
);
el(
  "kbd",
  1,
  "Клавиша или ввод пользователя",
  "Подсказывает, что нажать.",
  `<p>Сохранить: <kbd>Ctrl</kbd> + <kbd>S</kbd></p>`,
  {
    style: `kbd {
  border: 1px solid #a690de;
  border-bottom-width: 3px;
  border-radius: 6px;
  padding: 2px 8px;
}`,
    rel: "code samp",
    css: "border border-radius",
  },
);
el(
  "samp",
  2,
  "Ответ программы",
  "Вывод на экран: сообщение терминала или ошибка.",
  `<p>Компьютер ответил: <samp>Файл не найден</samp></p>`,
  { rel: "kbd code pre", css: "font-family" },
);
el(
  "var",
  2,
  "Переменная в формуле или коде",
  "Показывается курсивом.",
  `<p>Площадь: <var>a</var> × <var>b</var></p>`,
  { rel: "code sup math", css: "font-style" },
);
el(
  "sub",
  1,
  "Нижний индекс",
  "Химические формулы, номера.",
  `<p>Вода — это H<sub>2</sub>O</p>`,
  { rel: "sup var", css: "vertical-align font-size" },
);
el(
  "sup",
  1,
  "Верхний индекс",
  "Степени и номера сносок.",
  `<p>5<sup>2</sup> = 25, площадь 40 м<sup>2</sup></p>`,
  { rel: "sub var", css: "vertical-align line-height" },
);
el(
  "q",
  1,
  "Короткая цитата в строке",
  "Кавычки браузер ставит сам, с учётом языка.",
  `<p lang="ru">Он сказал: <q>Скоро буду</q>.</p>`,
  {
    attrs: ["cite=https://example.com|адрес источника"],
    rel: "blockquote cite",
    css: "quotes",
    bad: ["<q>«Привет»</q>", "<q>Привет</q>", "Иначе кавычек станет две пары."],
  },
);
el(
  "cite",
  1,
  "Название произведения",
  "Книга, фильм, песня, статья. Не имя автора.",
  `<p>Мы читали <cite>Маленького принца</cite>.</p>`,
  { rel: "q blockquote i", css: "font-style" },
);
el(
  "abbr",
  1,
  "Сокращение с расшифровкой",
  "Наведите указатель на пунктир. На телефоне подсказка не появится, поэтому важное пишите текстом.",
  `<p>Мы учим <abbr title="Каскадные таблицы стилей">CSS</abbr>.</p>`,
  {
    attrs: ["title=Расшифровка|полный вариант"],
    rel: "dfn",
    css: "text-decoration cursor",
  },
);
el(
  "dfn",
  2,
  "Термин в месте определения",
  "Отмечает слово, которое здесь впервые объясняют.",
  `<p><dfn>Тег</dfn> — это команда в угловых скобках.</p>`,
  { rel: "abbr dl", css: "font-style" },
);
el(
  "time",
  1,
  "Дата или время",
  "Человек видит удобный текст, программа читает точное значение из datetime.",
  `<p>Урок начнётся <time datetime="2026-09-01T10:00">1 сентября в 10:00</time>.</p>`,
  { attrs: ["datetime=2026-09-01|точная дата"], rel: "data article" },
);
el(
  "data",
  2,
  "Текст с машинным значением",
  "На экране название, в коде — артикул или число.",
  `<p>Товар: <data value="SKU-3401">Чайник</data></p>`,
  { attrs: ["value=SKU-3401|значение для программы"], rel: "time output" },
);
el(
  "del",
  1,
  "Удалённый текст",
  "Правка в документе. Обычно рядом стоит ins с новым вариантом.",
  `<p>Встреча в <del>15:00</del> <ins>16:00</ins></p>`,
  {
    attrs: ["datetime=2026-05-01|когда удалили"],
    rel: "ins s",
    css: "text-decoration",
  },
);
el(
  "ins",
  1,
  "Добавленный текст",
  "Показывает новую часть документа подчёркиванием.",
  `<p>Возьмите воду <ins>и солнечные очки</ins>.</p>`,
  {
    attrs: ["datetime=2026-05-01|когда добавили"],
    rel: "del u",
    css: "text-decoration",
  },
);
el(
  "wbr",
  2,
  "Место, где можно перенести слово",
  "Перенос появится только в тесной строке.",
  `<div class="narrow">Метео<wbr>рологический<wbr>прогноз</div>`,
  {
    void: true,
    style: `.narrow {
  width: 150px;
  border: 2px dashed #a690de;
  font-size: 22px;
}`,
    rel: "br",
    css: "overflow-wrap hyphens",
  },
);
el(
  "bdi",
  2,
  "Изолирует направление текста",
  "Нужен для имён на арабском или иврите внутри русского текста, чтобы не перепутались знаки.",
  `<ul>
  <li><bdi>إيان</bdi>: 3 балла</li>
  <li><bdi>Анна</bdi>: 5 баллов</li>
</ul>`,
  { rel: "bdo", css: "unicode-bidi direction" },
);
el(
  "bdo",
  2,
  "Задаёт направление принудительно",
  "Буквы встанут справа налево.",
  `<p><bdo dir="rtl">Привет, мир</bdo></p>`,
  {
    attrs: ["dir=rtl|rtl — справа налево, ltr — слева направо"],
    rel: "bdi",
    css: "direction unicode-bidi",
  },
);
el(
  "ruby",
  2,
  "Подсказка над символами",
  "Произношение над иероглифами.",
  `<p style="font-size:34px"><ruby>猫<rt>neko</rt></ruby> — кошка</p>`,
  { rel: "rt rp" },
);
el(
  "rt",
  2,
  "Текст подсказки внутри ruby",
  "Показывается мелко над основным текстом.",
  `<p style="font-size:34px"><ruby>山<rt>yama</rt></ruby></p>`,
  { rel: "ruby rp" },
);
el(
  "rp",
  2,
  "Скобки для старых браузеров",
  "Современный браузер прячет rp. Старый покажет скобки вокруг подсказки.",
  `<p style="font-size:34px"><ruby>水<rp>(</rp><rt>mizu</rt><rp>)</rp></ruby></p>`,
  { rel: "ruby rt" },
);

section = "media";
el(
  "img",
  0,
  "Картинка",
  "Пара обязательных вещей: src с адресом и alt с описанием. Ширина и высота не дают странице прыгать при загрузке.",
  `<img src="cat.jpg" alt="Рыжий кот смотрит в камеру" width="240" height="160">`,
  {
    void: true,
    attrs: [
      "src=cat.jpg|адрес файла",
      "alt=Описание картинки|текст вместо картинки",
      "width=240|ширина без px",
      "height=160|высота без px",
      "loading=lazy|загружать, когда докрутят",
    ],
    rel: "picture figure svg",
    css: "object-fit max-width border-radius",
    bad: [
      '<img src="cat.jpg">',
      '<img src="cat.jpg" alt="Рыжий кот">',
      "Если файл не загрузился или человек не видит экран, останется только alt.",
    ],
  },
);
el(
  "picture",
  1,
  "Разные картинки для разных экранов",
  "Браузер берёт первый подходящий source. Внутри обязательно нужен img. Сузьте окно результата, и картинка сменится.",
  `<picture>
  <source media="(width < 420px)" srcset="cat.jpg">
  <img src="mountain.jpg" alt="Меняется от ширины" width="260">
</picture>`,
  { rel: "source img" },
);
el(
  "source",
  1,
  "Вариант файла для picture, video и audio",
  "Браузер проверяет варианты по порядку и берёт первый подходящий.",
  `<video controls width="280" poster="mountain.jpg">
  <source src="movie.webm" type="video/webm">
  <source src="movie.mp4" type="video/mp4">
</video>`,
  {
    void: true,
    attrs: [
      "type=video/webm|формат файла",
      "media=(width > 600px)|условие для picture",
    ],
    rel: "picture video audio",
  },
);
el(
  "video",
  1,
  "Видео на странице",
  "Добавьте controls, чтобы зритель мог включить и остановить ролик.",
  `<video src="movie.webm" poster="mountain.jpg" controls width="300"></video>`,
  {
    attrs: [
      "controls|кнопки управления",
      "poster=mountain.jpg|кадр до запуска",
      "muted|без звука",
      "loop|повторять по кругу",
      "autoplay|запустить самому, обычно только с muted",
    ],
    rel: "audio source track",
    css: "max-width aspect-ratio",
  },
);
el(
  "audio",
  1,
  "Звук",
  "Без controls проигрыватель не виден.",
  `<audio src="sound.mp3" controls></audio>`,
  {
    attrs: [
      "controls|показать проигрыватель",
      "loop|повторять",
      "muted|без звука",
    ],
    rel: "video source",
  },
);
el(
  "track",
  2,
  "Субтитры к видео",
  "Файл .vtt с текстом и временем. Помогает тем, кто не слышит или смотрит без звука.",
  `<video src="movie.webm" controls width="300">
  <track kind="captions" src="ru.vtt" srclang="ru" label="Русский" default>
</video>`,
  {
    void: true,
    attrs: [
      "kind=captions|вид текста",
      "srclang=ru|язык",
      "label=Русский|имя в меню",
      "default|включить сразу",
    ],
    rel: "video audio",
  },
);
el(
  "svg",
  1,
  "Векторный рисунок",
  "Состоит из фигур, поэтому чёткий при любом размере. Цвета можно менять через CSS.",
  `<svg width="160" height="120" viewBox="0 0 160 120">
  <circle cx="80" cy="60" r="44" fill="#ffc861" />
  <path d="M60 68 Q80 90 100 68" fill="none" stroke="#5b2fc9" stroke-width="6" />
</svg>`,
  {
    attrs: [
      "viewBox=0 0 160 120|внутренняя система координат",
      "width=160|ширина на странице",
    ],
    rel: "img canvas",
    css: "fill stroke",
  },
);
el(
  "canvas",
  2,
  "Холст для рисования скриптом",
  "Сам по себе пуст. Рисует JavaScript: игры, графики, фильтры.",
  `<canvas id="art" width="240" height="120"></canvas>
<script>
  const pen = document.querySelector("#art").getContext("2d");
  pen.fillStyle = "#8a5cf6";
  pen.fillRect(20, 20, 200, 80);
</script>`,
  {
    demo: `<div style="width:240px;height:120px;border:1px dashed #a690de;margin:auto;display:grid;place-items:center"><div style="width:200px;height:80px;background:#8a5cf6"></div></div>`,
    attrs: ["width=240|ширина холста", "height=120|высота холста"],
    rel: "svg script",
  },
);
el(
  "iframe",
  2,
  "Другая страница внутри вашей",
  "Карты, видео с YouTube, виджеты. Атрибут title объясняет, что внутри.",
  `<iframe src="https://example.com/map" title="Карта проезда" width="320" height="180"></iframe>`,
  {
    demo: `<div style="width:320px;height:180px;border:2px inset #aaa;margin:auto;display:grid;place-items:center;background:#e3f4ec">Чужая страница: карта</div>`,
    attrs: [
      "src=https://example.com|адрес страницы",
      "title=Карта проезда|что внутри",
      "loading=lazy|загружать при прокрутке",
      "sandbox|запретить лишнее",
    ],
    rel: "embed object video",
    css: "border aspect-ratio",
  },
);
el(
  "object",
  2,
  "Внешний файл с запасным содержимым",
  "Например, PDF. Если показать не получилось, браузер выведет то, что внутри тега.",
  `<object data="menu.pdf" type="application/pdf" width="300" height="150">
  <a href="menu.pdf">Скачать меню</a>
</object>`,
  {
    demo: `<div style="width:300px;height:150px;border:1px solid #bbb;margin:auto;display:grid;place-items:center;background:#f4f4f4">menu.pdf</div>`,
    attrs: ["data=menu.pdf|адрес файла", "type=application/pdf|формат"],
    rel: "embed iframe",
  },
);
el(
  "embed",
  2,
  "Встраивает внешний файл",
  "Похож на object, но без запасного содержимого. Используется редко.",
  `<embed src="menu.pdf" type="application/pdf" width="300" height="150">`,
  {
    void: true,
    demo: `<div style="width:300px;height:150px;border:1px solid #bbb;margin:auto;display:grid;place-items:center;background:#f4f4f4">menu.pdf</div>`,
    attrs: ["src=menu.pdf|адрес файла", "type=application/pdf|формат"],
    rel: "object iframe",
  },
);
el(
  "map",
  2,
  "Карта ссылок на картинке",
  "Связывается с img через usemap. На телефоне координаты не подстраиваются под размер.",
  `<img src="mountain.jpg" usemap="#places" alt="Озеро и гора" width="260" height="173">
<map name="places">
  <area shape="circle" coords="195,48,30" href="#sun" alt="Солнце">
  <area shape="rect" coords="0,115,260,173" href="#lake" alt="Озеро">
</map>`,
  { attrs: ["name=places|имя для usemap"], rel: "area img svg" },
);
el(
  "area",
  2,
  "Область-ссылка внутри map",
  "Форма и координаты задают, куда можно нажать. Нажмите на солнце.",
  `<img src="mountain.jpg" usemap="#sky" alt="Закат" width="260" height="173">
<map name="sky">
  <area shape="circle" coords="195,48,30" href="#sun" alt="Солнце">
</map>`,
  {
    void: true,
    attrs: [
      "shape=circle|circle, rect или poly",
      "coords=195,48,30|координаты области",
      "href=#sun|куда ведёт",
      "alt=Солнце|описание",
    ],
    rel: "map img a",
  },
);
el(
  "math",
  2,
  "Математическая формула",
  "Язык MathML: дроби, корни, степени.",
  `<math style="font-size:32px">
  <mi>x</mi><mo>=</mo>
  <mfrac><mn>1</mn><mn>2</mn></mfrac>
  <mo>+</mo><msqrt><mn>9</mn></msqrt>
</math>`,
  { rel: "sup var" },
);

section = "table";
const table = `<table>
  <caption>Расписание</caption>
  <thead>
    <tr><th>День</th><th>Урок</th></tr>
  </thead>
  <tbody>
    <tr><td>Пн</td><td>HTML</td></tr>
    <tr><td>Вт</td><td>CSS</td></tr>
  </tbody>
</table>`;
const tableStyle = `table {
  border-collapse: collapse;
}
th, td {
  border: 1px solid #b7a4e6;
  padding: 8px 16px;
}
th {
  background: #eadfff;
}`;
el(
  "table",
  0,
  "Таблица с данными",
  "Расписание, цены, результаты. Раскладку страницы таблицами не делают, для неё есть Grid.",
  table,
  {
    style: tableStyle,
    rel: "tr th td caption",
    css: "border-collapse border-spacing width",
    bad: [
      "<table> вместо колонок сайта",
      "display: grid в CSS",
      "Таблица ради колонок неудобна на телефоне и путает программы чтения.",
    ],
  },
);
el("caption", 1, "Название таблицы", "Первый элемент внутри table.", table, {
  style: tableStyle,
  rel: "table figcaption",
  css: "caption-side",
});
el(
  "thead",
  1,
  "Строки шапки",
  "Группирует верхние строки с заголовками столбцов.",
  table,
  {
    style: tableStyle,
    rel: "tbody tfoot th",
    css: "background-color position",
  },
);
el(
  "tbody",
  1,
  "Основные строки",
  "Если его не написать, браузер добавит сам. Проверьте в инструментах разработчика.",
  table,
  { style: tableStyle, rel: "thead tfoot tr" },
);
el(
  "tfoot",
  1,
  "Итоговые строки",
  "Сумма, среднее, примечание.",
  `<table>
  <tbody>
    <tr><td>Хлеб</td><td>5</td></tr>
    <tr><td>Молоко</td><td>9</td></tr>
  </tbody>
  <tfoot>
    <tr><th>Итого</th><td>14</td></tr>
  </tfoot>
</table>`,
  { style: tableStyle, rel: "tbody thead" },
);
el(
  "tr",
  0,
  "Строка таблицы",
  "Содержит ячейки th и td.",
  `<table>
  <tr><td>Первая строка</td><td>1</td></tr>
  <tr><td>Вторая строка</td><td>2</td></tr>
</table>`,
  { style: tableStyle, rel: "td th table", css: "background-color" },
);
el(
  "th",
  0,
  "Ячейка-заголовок",
  "Подписывает столбец или строку. Текст жирный и по центру.",
  `<table>
  <tr><th scope="col">Город</th><th scope="col">°C</th></tr>
  <tr><th scope="row">Душанбе</th><td>+28</td></tr>
</table>`,
  {
    style: tableStyle,
    attrs: [
      "scope=col|col — для столбца, row — для строки",
      "colspan=2|занять несколько столбцов",
    ],
    rel: "td tr thead",
    css: "text-align",
  },
);
el(
  "td",
  0,
  "Ячейка с данными",
  "Обычная клетка. Может занимать несколько столбцов или строк.",
  `<table>
  <tr><td colspan="2">Две клетки в одной</td></tr>
  <tr><td>Левая</td><td>Правая</td></tr>
</table>`,
  {
    style: tableStyle,
    attrs: ["colspan=2|объединить столбцы", "rowspan=2|объединить строки"],
    rel: "th tr",
    css: "padding vertical-align",
  },
);
const cols = `<table>
  <colgroup>
    <col>
    <col class="best">
  </colgroup>
  <tr><th>Базовый</th><th>Полный</th></tr>
  <tr><td>10</td><td>25</td></tr>
</table>`;
el(
  "colgroup",
  2,
  "Группа столбцов",
  "Стоит сразу после caption. Позволяет оформить столбец целиком.",
  cols,
  {
    style:
      tableStyle.replace("#eadfff", "transparent") +
      "\n.best {\n  background: #ffe6a8;\n}",
    attrs: ["span=2|сколько столбцов охватить"],
    rel: "col table",
  },
);
el(
  "col",
  2,
  "Один столбец в colgroup",
  "Действуют только ширина, фон, рамка и видимость.",
  cols,
  {
    void: true,
    style:
      tableStyle.replace("#eadfff", "transparent") +
      "\n.best {\n  background: #ffe6a8;\n}",
    attrs: ["span=2|сколько столбцов охватить"],
    rel: "colgroup table",
    css: "width background-color visibility",
  },
);

section = "form";
el(
  "form",
  0,
  "Форма для отправки данных",
  "Собирает значения всех полей с name. Попробуйте нажать кнопку с пустым полем.",
  `<form>
  <label>Имя <input name="name" required></label>
  <button>Отправить</button>
</form>`,
  {
    attrs: [
      "action=/order|адрес, куда уйдут данные",
      "method=post|post прячет данные из адреса",
      "novalidate|не проверять поля",
      "autocomplete=on|автозаполнение",
    ],
    rel: "input label button fieldset",
    css: "display gap",
    bad: [
      '<input type="text">',
      '<input type="text" name="city">',
      "Поле без name не попадёт в отправленные данные.",
    ],
  },
);
el(
  "label",
  0,
  "Подпись к полю",
  "Нажатие на подпись ставит курсор в поле. Связать можно вложением или парой for и id.",
  `<label for="mail">Почта</label>
<input id="mail" type="email">`,
  {
    attrs: ["for=mail|id нужного поля"],
    rel: "input fieldset",
    css: "display font-weight",
    bad: [
      '<input placeholder="Почта">',
      "<label>Почта <input></label>",
      "Placeholder исчезает, как только начинают печатать.",
    ],
  },
);
el(
  "input",
  0,
  "Поле ввода: 22 вида",
  "Атрибут type превращает его в текст, галочку, дату, цвет или ползунок. Переключите виды ниже.",
  `<input type="text" placeholder="Ваше имя">`,
  {
    void: true,
    types: true,
    attrs: [
      "placeholder=Ваше имя|пример внутри поля",
      "value=Алия|начальное значение",
      "required|обязательно заполнить",
      "disabled|выключено",
      "readonly|только чтение",
      "maxlength=10|не больше символов",
    ],
    rel: "label form textarea select",
    css: "border padding accent-color",
  },
);
el(
  "textarea",
  0,
  "Многострочное поле",
  "Для комментариев и писем. Начальный текст пишут между тегами.",
  `<label>Отзыв
  <textarea rows="4" cols="30" placeholder="Что понравилось?"></textarea>
</label>`,
  {
    attrs: [
      "rows=4|высота в строках",
      "placeholder=Что понравилось?|пример внутри",
      "maxlength=200|предел символов",
      "required|обязательно",
    ],
    rel: "input label",
    css: "resize width field-sizing",
    bad: [
      '<textarea value="Текст">',
      "<textarea>Текст</textarea>",
      "У textarea нет атрибута value в разметке.",
    ],
  },
);
el(
  "button",
  0,
  "Кнопка",
  'Внутри form кнопка по умолчанию отправляет форму. Для других действий укажите type="button".',
  `<button type="button">Добавить в корзину</button>`,
  {
    attrs: [
      "type=button|button, submit или reset",
      "disabled|нельзя нажать",
      "autofocus|курсор сразу здесь",
    ],
    rel: "a input form",
    css: "cursor background border-radius padding",
    bad: [
      '<a href="#">Удалить</a>',
      '<button type="button">Удалить</button>',
      "Ссылка переводит, кнопка действует.",
    ],
  },
);
el(
  "select",
  0,
  "Выпадающий список",
  "Один вариант из нескольких. Если вариантов два-три, удобнее радиокнопки.",
  `<label>Город
  <select name="city">
    <option>Душанбе</option>
    <option>Худжанд</option>
    <option>Бохтар</option>
  </select>
</label>`,
  {
    attrs: [
      "multiple|можно выбрать несколько",
      "size=3|сколько строк видно",
      "required|обязательно выбрать",
      "disabled|выключен",
    ],
    rel: "option optgroup datalist input",
    css: "appearance padding",
  },
);
el(
  "option",
  0,
  "Один вариант списка",
  "Живёт внутри select, optgroup или datalist.",
  `<select>
  <option value="s">Маленький</option>
  <option value="m" selected>Средний</option>
  <option value="l">Большой</option>
</select>`,
  {
    attrs: [
      "value=s|что уйдёт на сервер",
      "selected|выбран сразу",
      "disabled|недоступен",
    ],
    rel: "select optgroup datalist",
  },
);
el(
  "optgroup",
  1,
  "Группа вариантов с названием",
  "Делит длинный список на части.",
  `<select>
  <optgroup label="Горячее">
    <option>Чай</option>
    <option>Кофе</option>
  </optgroup>
  <optgroup label="Холодное">
    <option>Лимонад</option>
  </optgroup>
</select>`,
  {
    attrs: ["label=Горячее|название группы", "disabled|выключить группу"],
    rel: "select option",
  },
);
el(
  "datalist",
  1,
  "Подсказки для поля",
  "Человек может выбрать готовое или написать своё. Поле связано через list.",
  `<label>Язык <input list="langs"></label>
<datalist id="langs">
  <option value="Таджикский"></option>
  <option value="Русский"></option>
  <option value="Английский"></option>
</datalist>`,
  { attrs: ["id=langs|имя для атрибута list"], rel: "input option select" },
);
el(
  "fieldset",
  1,
  "Группа связанных полей",
  "Рамка вокруг полей. Атрибут disabled выключает сразу всё внутри.",
  `<fieldset>
  <legend>Чем оплатите?</legend>
  <label><input type="radio" name="pay" checked> Картой</label>
  <label><input type="radio" name="pay"> Наличными</label>
</fieldset>`,
  {
    attrs: ["disabled|выключить все поля внутри"],
    rel: "legend input form",
    css: "border padding",
  },
);
el(
  "legend",
  1,
  "Заголовок группы полей",
  "Первый элемент внутри fieldset. Встаёт прямо на рамку.",
  `<fieldset>
  <legend>Адрес доставки</legend>
  <input aria-label="Улица" placeholder="Улица">
</fieldset>`,
  { rel: "fieldset label" },
);
el(
  "output",
  2,
  "Результат вычисления",
  "Место, куда скрипт выводит ответ. Программа чтения озвучит изменения.",
  `<form>
  <input type="number" value="2" aria-label="Первое"> +
  <input type="number" value="3" aria-label="Второе"> =
  <output>5</output>
</form>`,
  { attrs: ["for=a b|из каких полей считается"], rel: "input form data" },
);
el(
  "progress",
  1,
  "Ход выполнения",
  "Загрузка файла, пройденные уроки. Без value полоса покажет, что процесс идёт.",
  `<label>Загрузка <progress value="60" max="100">60%</progress></label>`,
  {
    attrs: ["value=60|сколько готово", "max=100|сколько всего"],
    rel: "meter",
    css: "accent-color width appearance",
  },
);
el(
  "meter",
  1,
  "Измерение на шкале",
  "Заряд, заполненность диска, оценка. Цвет меняется, когда значение плохое.",
  `<p>Заряд <meter value="15" min="0" max="100" low="20" high="80" optimum="100">15%</meter></p>`,
  {
    attrs: [
      "value=15|текущее значение",
      "low=20|ниже — мало",
      "high=80|выше — много",
      "optimum=100|какое значение хорошее",
    ],
    rel: "progress",
  },
);

section = "active";
el(
  "details",
  0,
  "Раскрывающийся блок без скриптов",
  "Вопросы и ответы, дополнительные сведения. Одинаковый name у нескольких блоков оставляет открытым только один.",
  `<details>
  <summary>Есть ли доставка?</summary>
  <p>Да, привезём за час.</p>
</details>
<details>
  <summary>Можно оплатить картой?</summary>
  <p>Можно.</p>
</details>`,
  {
    attrs: [
      "open|раскрыт сразу",
      "name=faq|общая группа для нескольких блоков",
    ],
    rel: "summary dialog",
    css: "padding border",
  },
);
el(
  "summary",
  0,
  "Видимый заголовок details",
  "Нажатие раскрывает блок. Первый элемент внутри details.",
  `<details open>
  <summary>Показать рецепт</summary>
  <p>Смешайте муку и воду.</p>
</details>`,
  { rel: "details", css: "cursor list-style" },
);
el(
  "dialog",
  1,
  "Диалоговое окно",
  "Открывается командой с кнопки. В модальном окне работает клавиша Esc, фон затемняется сам.",
  `<button commandfor="hello" command="show-modal">Открыть окно</button>
<dialog id="hello">
  <p>Привет! Я настоящее окно.</p>
  <button commandfor="hello" command="close">Закрыть</button>
</dialog>`,
  {
    attrs: [
      "open|показать сразу, без затемнения",
      "closedby=any|закрывать щелчком мимо окна",
    ],
    rel: "details button form",
    css: "border-radius ::backdrop padding",
  },
);
el(
  "script",
  1,
  "Подключает JavaScript",
  "Добавляет странице поведение. С defer файл не задержит показ страницы.",
  `<button id="hi">Нажми</button>
<script>
  hi.onclick = () => (hi.textContent = "Ура!");
</script>`,
  {
    demo: `<p style="text-align:center">До нажатия: <button>Нажми</button> → после: <button>Ура!</button></p>`,
    attrs: [
      "src=app.js|адрес файла",
      "defer|выполнить после разбора страницы",
      "type=module|современный модуль",
    ],
    rel: "noscript template canvas",
    bad: [
      '<script src="app.js"> в head',
      '<script src="app.js" defer>',
      "Без defer скрипт в head запустится раньше, чем появятся элементы.",
    ],
  },
);
el(
  "noscript",
  2,
  "Запасной текст без JavaScript",
  "Виден, только если скрипты выключены.",
  `<noscript>
  Включите JavaScript, чтобы увидеть карту.
</noscript>`,
  {
    demo: `<p style="text-align:center;padding:14px;background:#fff0cf;border-radius:10px">Включите JavaScript, чтобы увидеть карту.</p>`,
    rel: "script",
  },
);
el(
  "template",
  2,
  "Заготовка разметки",
  "Содержимое не показывается. Скрипт копирует его, когда нужно, например для каждой новой карточки.",
  `<p>Ниже лежит шаблон, но его не видно.</p>
<template>
  <article><h3>Имя товара</h3></article>
</template>`,
  { rel: "script slot" },
);
el(
  "slot",
  2,
  "Место для вставки в веб-компоненте",
  "Компонент показывает здесь содержимое, которое ему передали. Без него видно запасной текст.",
  `<slot name="title">Запасной заголовок</slot>`,
  { attrs: ["name=title|имя места"], rel: "template" },
);

section = "old";
const old = (name, desc, instead, html, extra = {}) =>
  el(name, 2, desc, "Удалён из стандарта. " + instead, html, {
    old: true,
    ...extra,
  });
old(
  "center",
  "Выравнивал всё по центру",
  "Используйте text-align или Flexbox.",
  "<center>Текст по центру</center>",
  { css: "text-align place-items", rel: "div" },
);
old(
  "font",
  "Задавал цвет и размер букв",
  "Используйте color, font-size и font-family.",
  '<font color="crimson" size="5">Красный текст</font>',
  { css: "color font-size font-family", rel: "span" },
);
old(
  "marquee",
  "Бегущая строка",
  "Если движение действительно нужно, есть animation. Посмотрите, как выглядел интернет в 1999 году.",
  "<marquee>Добро пожаловать на мой сайт!</marquee>",
  { css: "animation transform", rel: "div" },
);
old(
  "big",
  "Делал текст крупнее",
  "Используйте font-size.",
  "<p>Обычный и <big>крупный</big></p>",
  { css: "font-size", rel: "small span" },
);
old(
  "strike",
  "Зачёркивал текст",
  "Возьмите s для неактуального или del для правок.",
  "<p><strike>Старая цена</strike></p>",
  { css: "text-decoration", rel: "s del" },
);
old(
  "tt",
  "Шрифт пишущей машинки",
  "Возьмите code, kbd или samp по смыслу.",
  "<p><tt>Как телеграмма</tt></p>",
  { css: "font-family", rel: "code kbd samp" },
);
old(
  "acronym",
  "Аббревиатура",
  "Его полностью заменил abbr.",
  '<p><acronym title="Организация Объединённых Наций">ООН</acronym></p>',
  { rel: "abbr" },
);
old(
  "dir",
  "Список файлов",
  "Используйте ul.",
  "<dir><li>Фото</li><li>Музыка</li></dir>",
  { rel: "ul" },
);
old(
  "nobr",
  "Запрещал перенос строки",
  "Используйте white-space: nowrap.",
  "<p><nobr>Эта строка не переносится</nobr></p>",
  { css: "white-space", rel: "wbr span" },
);
old(
  "frameset",
  "Делил окно на несколько страниц",
  "Раскладку делают через Grid, чужую страницу вставляют через iframe.",
  '<frameset cols="30%,70%">\n  <frame src="menu.html">\n  <frame src="page.html">\n</frameset>',
  {
    rel: "iframe frame",
    css: "grid-template-columns",
    demo: `<div style="display:grid;grid-template-columns:3fr 7fr;border:3px ridge #bbb;height:130px"><div style="border-right:4px ridge #bbb;padding:10px">menu.html</div><div style="padding:10px">page.html</div></div>`,
  },
);
old(
  "frame",
  "Одно окно внутри frameset",
  "Используйте iframe.",
  '<frame src="menu.html">',
  {
    void: true,
    rel: "iframe frameset",
    demo: `<div style="border:3px ridge #bbb;height:100px;padding:10px">menu.html</div>`,
  },
);
old(
  "noframes",
  "Текст для браузеров без фреймов",
  "Больше не нужен, фреймы ушли.",
  "<noframes>Ваш браузер не умеет фреймы</noframes>",
  { rel: "frameset noscript", demo: "<p>Ваш браузер не умеет фреймы</p>" },
);
old(
  "basefont",
  "Шрифт для всей страницы",
  "Задайте font-family для body.",
  '<basefont color="green" size="4">',
  {
    void: true,
    css: "font-family font-size",
    rel: "font body",
    demo: "<p>Современные браузеры не замечают этот тег.</p>",
  },
);
old(
  "applet",
  "Программа на Java",
  "Современные браузеры его не поддерживают. Интерактив делают на JavaScript.",
  '<applet code="Clock.class"></applet>',
  {
    rel: "script canvas",
    demo: "<p>Современные браузеры ничего здесь не покажут.</p>",
  },
);
old(
  "param",
  "Настройка для object",
  "Параметры теперь передают в адресе.",
  '<object data="clock.swf">\n  <param name="color" value="red">\n</object>',
  { void: true, rel: "object", demo: "<p>Когда-то так настраивали Flash.</p>" },
);
old(
  "xmp",
  "Показывал разметку как текст",
  "Возьмите pre и code, а скобку пишите как &lt;.",
  "<xmp><b>Теги видны</b></xmp>",
  { rel: "pre code" },
);
old(
  "plaintext",
  "Превращал остаток страницы в текст",
  "Закрыть его невозможно, поэтому используйте pre.",
  "<plaintext>Дальше все теги <b>не работают</b>",
  { rel: "pre", noclose: true },
);

export const tags = list;
export const tagByName = (() => {
  const all = new Map(list.map((t) => [t.n, t]));
  return (n) => all.get(n);
})();
export const currentTags = list.filter((t) => !t.old);
export const tagURL = (t) => "#/tag/" + encodeURIComponent(t.n ?? t);

export const inputTypes = [
  ["text", "Обычная строка", 'placeholder="Ваше имя"'],
  ["email", "Почта. Проверит знак @", 'placeholder="name@example.com"'],
  ["password", "Пароль, буквы скрыты", 'value="secret"'],
  ["tel", "Телефон. На мобильном откроет цифры", 'placeholder="+992"'],
  ["number", "Число со стрелками", 'min="0" max="10" value="3"'],
  ["search", "Поиск с крестиком", 'value="чай"'],
  ["url", "Адрес сайта", 'placeholder="https://"'],
  ["checkbox", "Галочка: да или нет", "checked"],
  ["radio", "Один вариант из группы", 'name="size" checked'],
  ["range", "Ползунок", 'min="0" max="100" value="40"'],
  ["color", "Выбор цвета", 'value="#8a5cf6"'],
  ["date", "Дата", ""],
  ["time", "Время", 'value="10:30"'],
  ["datetime-local", "Дата и время вместе", ""],
  ["month", "Месяц и год. Работает не везде", ""],
  ["week", "Неделя. Работает не везде", ""],
  ["file", "Загрузка файла", 'accept="image/*"'],
  ["button", "Кнопка без действия", 'value="Нажми"'],
  ["submit", "Отправка формы", 'value="Отправить"'],
  ["reset", "Сброс полей формы", 'value="Очистить"'],
  [
    "image",
    "Картинка вместо кнопки отправки",
    'src="logo.svg" alt="Отправить" width="70"',
  ],
  ["hidden", "Невидимое поле для служебных данных", 'name="id" value="42"'],
];
export const globalAttributes = [
  "class=card|имя для стилей, можно несколько",
  "id=menu|уникальное имя на странице",
  "style=color: crimson|стили прямо в теге",
  "title=Подсказка|текст при наведении",
  "hidden|прячет элемент",
  "lang=tg|язык содержимого",
  "dir=rtl|направление письма",
  "tabindex=0|место в очереди клавиши Tab",
  "contenteditable|текст можно править прямо на странице",
  "draggable=true|можно перетаскивать",
  "data-price=90|свои данные для скриптов",
  "aria-label=Закрыть|имя для программ чтения",
  "popover|всплывающий слой без скриптов",
  "inert|блок нельзя нажать и выделить",
  "translate=no|не переводить автоматически",
];
export const entities = [
  ["&lt;", "<", "меньше"],
  ["&gt;", ">", "больше"],
  ["&amp;", "&", "амперсанд"],
  ["&quot;", '"', "кавычка"],
  ["&nbsp;", "␣", "неразрывный пробел"],
  ["&copy;", "©", "авторское право"],
  ["&mdash;", "—", "длинное тире"],
  ["&laquo;", "«", "открыть кавычки"],
  ["&raquo;", "»", "закрыть кавычки"],
  ["&hellip;", "…", "многоточие"],
  ["&times;", "×", "умножить"],
  ["&rarr;", "→", "стрелка"],
  ["&euro;", "€", "евро"],
  ["&deg;", "°", "градус"],
];
