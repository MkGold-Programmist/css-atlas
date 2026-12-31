import { ArrowRight, BookOpen, Brain, CodeXml } from "lucide-react";
import { useApp } from "../../context/AppContext.js";
import { topics, topicURL } from "../../data/topics.js";
import { taskURL } from "../../utils/routes.js";

const word = (n) =>
  n % 10 === 1 && n % 100 !== 11
    ? "слово"
    : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20)
      ? "слова"
      : "слов";
// Три следующих шага: вспомнить, прочитать, сделать.
export function Today() {
  const { done, words, journey } = useApp();
  const topic = topics.find((t) => !done.includes("topic-" + t.id));
  const list = [
    [
      Brain,
      "Вспомнить",
      words.due
        ? "Повторите " + words.due + " " + word(words.due)
        : "Возьмите десять новых слов",
      words.due ? "Иначе они начнут забываться" : "Около трёх минут",
      "#/trainer",
    ],
    topic
      ? [BookOpen, "Прочитать", topic.title, topic.short, topicURL(topic)]
      : [
          BookOpen,
          "Прочитать",
          "Все темы пройдены",
          "Можно открыть любую ещё раз",
          "#/topics",
        ],
    journey.next
      ? [
          CodeXml,
          "Сделать",
          journey.next.title,
          journey.next.brief,
          taskURL(journey.next),
        ]
      : [
          CodeXml,
          "Сделать",
          "Маршрут пройден",
          "Выберите задачу из практики",
          "#/practice",
        ],
  ];
  return (
    <ol className="today" aria-label="Три шага на сегодня">
      {list.map(([Icon, kind, title, note, href], i) => (
        <li key={kind} style={{ "--i": i }}>
          <a href={href}>
            <span className="today-icon">
              <Icon />
            </span>
            <small>
              {i + 1}. {kind}
            </small>
            <strong>{title}</strong>
            <span>{note}</span>
            <ArrowRight className="today-go" />
          </a>
        </li>
      ))}
    </ol>
  );
}
