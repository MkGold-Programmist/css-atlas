import { Zap, Check, BookOpen, CodeXml } from "lucide-react";
import { tr } from "../../utils/lang.js";
import { useApp } from "../../context/AppContext.js";
import { Badge } from "./Controls.jsx";
import { taskURL } from "../../utils/routes.js";

export function TaskLine({ t }) {
  const { done } = useApp(),
    ok = done.includes(t.id);
  return (
    <a className="taskline" href={taskURL(t)}>
      <span className={"taskicon " + (ok ? "passed" : "")}>
        {ok ? <Check /> : t.article ? <BookOpen /> : <CodeXml />}
      </span>
      <div className="grow">
        <strong>
          {t.options ? "Мини-тест · " : t.article ? "Тренировка · " : ""}
          {t.title}
        </strong>
        <small>{t.topics.slice(0, 3).join("  ·  ")}</small>
      </div>
      <Badge level={t.tier} task />
      <span className="points">
        {ok ? (
          tr("Решено")
        ) : (
          <>
            <Zap />
            {t.xp} XP
          </>
        )}
      </span>
    </a>
  );
}
