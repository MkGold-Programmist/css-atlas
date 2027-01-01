// Собирает docs/TAJIK-CHECK.md: русский текст, перевод и место для исправления.
import { createServer } from "vite";
import { writeFileSync } from "node:fs";
const site = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
const { ui, tags } = await site.ssrLoadModule("/src/data/tg.js");
const { tags: source } = await site.ssrLoadModule("/src/data/htmlTags.js");
const { tagGuide } = await site.ssrLoadModule("/src/data/tagGuide.js");
const cell = (x) => String(x).replace(/\|/g, "\\|").replace(/</g, "&lt;");
const table = (rows) =>
  "| Русский | Тоҷикӣ | Исправление |\n| --- | --- | --- |\n" +
  rows.map(([a, b]) => `| ${cell(a)} | ${cell(b)} |  |`).join("\n") +
  "\n";
let out =
  "# Проверка таджикского перевода\n\n" +
  "Перевод черновой, его ещё не проверял носитель языка. Если фраза звучит неверно, впишите свой вариант в третью колонку.\n" +
  "Потом исправьте строку в `src/data/tg.js` и запустите `npm run tajik`, чтобы обновить этот файл.\n\n" +
  "## Меню и кнопки\n\n" +
  table(Object.entries(ui));
for (const [n, t] of Object.entries(tags)) {
  const ru = source.find((x) => x.n === n),
    g = tagGuide[n];
  out +=
    `\n## Тег ${n}\n\n` +
    table(
      [
        [ru.desc, t.desc],
        [ru.text, t.text],
        ...ru.attrs.map((a, i) => [a.split("|")[1], t.attrs[i]]),
        ru.bad && [ru.bad[2], t.why],
        [g.like, t.like],
        ...g.use.map((x, i) => [x, t.use[i]]),
        g.not && [g.not, t.not],
        ...g.ex.map((x, i) => [x[0], t.ex[i]]),
        ...g.tries.map((x, i) => [x[0], t.tries[i]]),
      ].filter(Boolean),
    );
}
writeFileSync("docs/TAJIK-CHECK.md", out);
console.log("docs/TAJIK-CHECK.md готов");
await site.close();
process.exit();
