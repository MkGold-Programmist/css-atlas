import { TaskLine } from "../components/common/TaskLine.jsx";
import { byName } from "../data/catalog.js";
import { tasks } from "../data/tasks.js";
import { courses } from "../data/courses.js";
import { articleURL } from "../utils/routes.js";

export function Learn() {
  return (
    <div className="page">
      <h1>
        Обучение <em>CSS</em>
      </h1>
      <p className="lead">
        Восемь тем от первых стилей до адаптивной вёрстки. В каждой теме есть
        статьи и практическая задача.
      </p>
      <div className="lessons">
        {courses.map(([title, desc, names, id]) => (
          <section className="panel lesson" key={id}>
            <h3>{title}</h3>
            <p>{desc}</p>
            <div className="row">
              {names.split(" ").map((n) => (
                <a className="chip" key={n} href={articleURL(byName(n))}>
                  {n}
                </a>
              ))}
            </div>
            <TaskLine t={tasks.find((t) => t.id === id)} />
          </section>
        ))}
      </div>
    </div>
  );
}
