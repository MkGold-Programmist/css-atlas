const examples = Object.fromEntries(
  `border-radius|Скругляет углы элемента|28px
box-shadow|Добавляет тень вокруг элемента или внутри него|10px 10px 0 #9669fa, 20px 20px 0 #55339d
background|Задаёт цвет, изображение и расположение фона|linear-gradient(120deg, #ffb16e, #ff70a7, #956bff)
color|Меняет цвет текста и связанных с ним элементов|#baff50
display|Определяет способ раскладки элемента и его потомков|flex
transform|Поворачивает, сдвигает или масштабирует элемент|rotate(-14deg)
font-size|Задаёт размер шрифта|36px
padding|Задаёт отступы внутри границ блока|18px 32px
margin|Задаёт внешние отступы блока|12px 28px
grid-template-columns|Определяет число и ширину колонок сетки|1fr 2fr 1fr
filter|Применяет графические эффекты к элементу|blur(4px)
opacity|Управляет прозрачностью элемента вместе с содержимым|0.5
border|Задаёт толщину, стиль и цвет рамки|4px dashed #baff50
animation|Связывает элемент с ключевыми кадрами и задаёт время анимации|wave 1.6s ease-in-out infinite alternate
clip-path|Обрезает элемент по контуру фигуры|polygon(50% 0,100% 100%,0 100%)
width|Задаёт ширину элемента|75%
height|Задаёт высоту элемента|96px
gap|Задаёт промежутки между строками и колонками|18px
flex-direction|Выбирает направление главной оси Flexbox|column
justify-content|Распределяет свободное место вдоль основной оси раскладки|space-between
align-items|Выравнивает элементы на поперечной оси|center
text-shadow|Добавляет тень к тексту|3px 4px #9367ff
background-color|Задаёт цвет фона|#b199ff
background-image|Устанавливает фоновое изображение или градиент|radial-gradient(circle, #ffe2a6, #ff799d, #9674ff)
position|Выбирает способ позиционирования элемента|relative
z-index|Задаёт порядок наложения в контексте наложения|2
overflow|Определяет поведение содержимого за границами блока|auto
box-sizing|Определяет, входят ли рамки и отступы в заданный размер|border-box
font-family|Задаёт список шрифтов в порядке предпочтения|Georgia, serif
font-weight|Определяет насыщенность шрифта|900
font-style|Выбирает обычное, наклонное или курсивное начертание|italic
line-height|Устанавливает высоту строки|1.8
letter-spacing|Изменяет расстояние между символами|4px
text-align|Выравнивает текст внутри строки|right
text-transform|Меняет регистр букв|uppercase
text-decoration|Оформляет линии под текстом, над ним или сквозь него|underline wavy #aa85ff
cursor|Выбирает вид указателя при наведении|crosshair
transition|Настраивает плавную смену значений при наведении или другом изменении состояния|transform .4s ease
aspect-ratio|Задаёт отношение ширины к высоте|1 / 1
backdrop-filter|Применяет фильтр к области за полупрозрачным блоком|blur(8px)
grid|Задаёт явные и автоматические дорожки сетки|60px / 1fr 2fr 1fr
flex|Настраивает рост, сжатие и базовый размер flex-элемента|2 1 40px
flex-wrap|Разрешает перенос flex-элементов на новую строку|wrap
object-fit|Вписывает изображение или видео в рамки элемента|cover
rotate|Поворачивает элемент вокруг заданной оси|25deg
scale|Меняет масштаб по одной или нескольким осям|1.25
translate|Сдвигает элемент без изменения потока документа|24px -10px
outline|Рисует контур без изменения размеров блока|3px solid #c8b6ff
user-select|Управляет возможностью выделять текст|all
mix-blend-mode|Задаёт смешивание цветов с нижними слоями|difference
writing-mode|Меняет направление строк и расположение текста|vertical-rl
mask-image|Управляет видимостью через изображение-маску|linear-gradient(to right, black, transparent)
container-type|Определяет, какие размеры контейнера доступны для запросов|inline-size
scroll-snap-type|Задаёт ось и строгость привязки при прокрутке|x mandatory
accent-color|Меняет акцентный цвет элементов формы|#baff50
place-items|Задаёт выравнивание элементов сразу по двум осям|center
visibility|Показывает или скрывает элемент с сохранением места в раскладке|hidden
order|Меняет визуальный порядок flex- или grid-элемента|-1
perspective|Задаёт расстояние до наблюдателя при 3D-преобразовании|240px
isolation|Создаёт отдельный контекст наложения|isolate
resize|Разрешает пользователю менять размер блока|both
white-space|Настраивает обработку пробелов и переносы строк|pre-wrap
--*|Хранит пользовательское значение для функции var()|#c1ff59
calc()|Вычисляет значение с разными единицами измерения|width: calc(100% - 80px)
clamp()|Ограничивает гибкое значение снизу и сверху|font-size: clamp(18px, 6vw, 48px)
var()|Подставляет значение переменной или запасное значение|color: var(--ink, #bdff50)
linear-gradient()|Создаёт плавный переход цветов вдоль прямой|background: linear-gradient(45deg, coral, violet)
color-mix()|Смешивает два цвета в выбранном цветовом пространстве|background: color-mix(in oklab, lime 30%, skyblue)
minmax()|Устанавливает диапазон размеров дорожки сетки|grid-template-columns: minmax(60px, 1fr) 1fr
:hover|Выбирает элемент под указателем|:hover
:has()|Выбирает элемент по связанным с ним элементам|:has(span)
::before|Создаёт псевдоэлемент перед содержимым|::before
::after|Создаёт псевдоэлемент после содержимого|::after
@media|Применяет правила при выполнении условия для экрана или среды|@media (min-width: 300px)
@supports|Проверяет поддержку браузером заданной конструкции|@supports (display: grid)
@layer|Определяет слой каскада для управления приоритетами|@layer theme
@container|Применяет стили в зависимости от параметров контейнера|@container (width > 200px)
@scope|Ограничивает область действия селекторов|@scope (body)
@keyframes|Описывает этапы анимации|wave`
    .split("\n")
    .map((s) => {
      let [n, ...a] = s.split("|");
      return [n, a];
    }),
);
const values = {
  "background-size": "25% 100%",
  "background-repeat": "no-repeat",
  "background-position": "center",
  "background-clip": "content-box",
  "grid-template-rows": "40px 60px",
  "grid-auto-flow": "column",
  "grid-template-areas": '"a a" "b c"',
  "flex-grow": "2",
  "flex-shrink": "0",
  "flex-basis": "60px",
  "text-overflow": "ellipsis",
  "scroll-behavior": "smooth",
  "list-style": "square",
  content: '"CSS"',
  "object-position": "right",
  "pointer-events": "none",
  "container-name": "card",
  contain: "layout",
  "will-change": "transform",
  "perspective-origin": "left top",
  "transform-origin": "left bottom",
  "transform-style": "preserve-3d",
  "word-spacing": "10px",
  "word-break": "break-all",
  "outline-offset": "8px",
  float: "right",
  clear: "both",
  "column-count": "2",
  stroke: "violet",
  fill: "lime",
  "stroke-width": "4px",
  "scrollbar-color": "violet black",
  "scrollbar-width": "thin",
  "text-wrap": "balance",
  "animation-name": "wave",
  "animation-iteration-count": "infinite",
  "animation-direction": "alternate",
  "animation-play-state": "paused",
  "animation-fill-mode": "both",
  "animation-timeline": "auto",
  "transition-property": "transform",
  "border-collapse": "collapse",
  "border-spacing": "12px",
  "border-image": "linear-gradient(red, blue) 1",
};
export { examples, values };
