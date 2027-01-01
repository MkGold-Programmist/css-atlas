import { tr } from "../../utils/lang.js";
import { useState } from "react";
import { Check, CircleDashed } from "lucide-react";
import { htmlProblems } from "../../utils/markup.js";
import { splitAttribute } from "../../utils/tagTools.js";
import { Mini } from "../editor/Mini.jsx";

// Ученик пишет тег сам. Пункты отмечаются, пока он печатает.
export function Recall({ t }) {
  const [code, write] = useState("");
  const opening = new RegExp("<" + t.n + "(?=[\\s>/])([^>]*)>", "i").exec(code);
  const attr = t.attrs[0] && splitAttribute(t.attrs[0]);
  const error =
    code.trim() && htmlProblems(code).find((p) => p.severity === "error");
  const steps = [
    ["Откройте тег " + t.n, !!opening],
    !t.void &&
      !t.noclose && [
        "Положите что-нибудь внутрь и закройте",
        new RegExp(
          "<" + t.n + "[^>]*>[\\s\\S]*\\S[\\s\\S]*</" + t.n + "\\s*>",
          "i",
        ).test(code),
      ],
    attr && [
      "Добавьте атрибут: " + attr.help[0].toLowerCase() + attr.help.slice(1),
      !!opening &&
        new RegExp(
          "\\s" + attr.name.replace(/[^\w-]/g, "") + "(?=[\\s=/]|$)",
          "i",
        ).test(opening[1]),
    ],
    ["Проверьте, что ошибок нет", !!opening && !error],
  ].filter(Boolean);
  const done = steps.every(([, ok]) => ok);
  return (
    <section className={"recall panel" + (done ? " done" : "")}>
      <h2>{tr("Напишите по памяти")}</h2>
      <div className="recall-body">
        <textarea
          aria-label={"Код с тегом " + t.n}
          placeholder={tr("Пишите здесь, без подсказок")}
          spellCheck={false}
          autoCapitalize="off"
          rows={5}
          value={code}
          onChange={(e) => write(e.target.value)}
        />
        <ul>
          {steps.map(([text, ok]) => (
            <li key={text} className={ok ? "ok" : ""}>
              {ok ? <Check aria-label={tr("Готово")} /> : <CircleDashed />}
              {text}
            </li>
          ))}
        </ul>
      </div>
      <p role="status">
        {done
          ? tr("Получилось! Теперь это ваш тег.")
          : error && opening
            ? error.message + "."
            : ""}
      </p>
      {done && <Mini html={code} style={t.style} title="Ваш код" />}
    </section>
  );
}
