// Раздел HTML, песочница, тренажёр, темы и поиск.
const pw = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const engine = process.argv[2] || "chrome";
  const browser = await (pw[engine] || pw.chromium).launch(
    pw[engine] ? {} : { channel: engine },
  );
  try {
    const root = process.env.ATLAS_URL || "http://127.0.0.1:5173/";
    const context = await browser.newContext({
      viewport: { width: 1366, height: 850 },
      reducedMotion: "reduce",
    });
    const p = await context.newPage();
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(p.url() + " " + e.message));
    const go = async (hash, wait = ".page") => {
      await p.goto(root + "#/" + hash);
      await p.waitForSelector(wait);
    };
    const stored = (key) =>
      p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);

    // Данные: эталоны проходят проверку, примеры чистые, сокращения раскрываются.
    await go("html");
    const audit = await p.evaluate(async () => {
      const { tags, tagByName } = await import("/src/data/htmlTags.js");
      const { htmlTasks, checkHTML } = await import("/src/data/htmlTasks.js");
      const { htmlProblems, cssProblems } =
        await import("/src/utils/diagnose.js");
      const { blocks, starter } = await import("/src/data/blocks.js");
      const { birth } = await import("/src/data/birth.js");
      const { topics } = await import("/src/data/topics.js");
      const { toggleAttribute, hasAttribute, splitAttribute } =
        await import("/src/utils/tagTools.js");
      const { specificity } = await import("/src/utils/specificity.js");
      const { expand } = await import("/src/utils/emmet.js");
      const bad = [];
      const none = (list, name) =>
        list.forEach((x) => bad.push(name + ": " + x.message));
      for (const t of tags) {
        if (!t.old) none(htmlProblems(t.html), t.n);
        if (t.style) none(cssProblems(t.style), t.n);
        for (const r of t.rel) if (!tagByName(r)) bad.push(t.n + " → " + r);
        for (const raw of t.attrs) {
          const a = splitAttribute(raw);
          let html = t.html;
          const start = hasAttribute(html, t.n, a.name);
          html = toggleAttribute(html, t.n, a);
          if (hasAttribute(html, t.n, a.name) === start)
            bad.push("Атрибут " + t.n + "." + a.name);
        }
      }
      for (const t of htmlTasks) {
        if (!checkHTML(t, t.solution).every((r) => r.ok))
          bad.push("Эталон " + t.id);
        if (checkHTML(t, t.starter).every((r) => r.ok))
          bad.push("Уже решено " + t.id);
      }
      for (const b of blocks)
        none([...htmlProblems(b[3]), ...cssProblems(b[4])], b[1]);
      none(
        [...cssProblems(starter[0]), ...htmlProblems(starter[1])],
        "starter",
      );
      for (const s of birth) none(cssProblems(s.css || ""), s.name);
      for (const t of topics)
        for (const x of t.parts)
          if (x.try)
            none(
              [...htmlProblems(x.try.html), ...cssProblems(x.try.css)],
              t.id,
            );
      return {
        bad,
        count: tags.length,
        weight: [
          "#a b",
          ".a:is(#x, i)",
          ":where(#x) b",
          "li:nth-child(2n of .k)",
        ].map((s) => specificity(s).join()),
        list: expand("ul>li.i$*2{П $}"),
        unknown: expand("zzz"),
        semicolon: cssProblems(".a {\n  color: red\n  width: 20px;\n}").map(
          (x) => x.message,
        ),
        css: cssProblems(".a { colr: red; width: 20 }").map(
          (x) => x.fix?.insert,
        ),
        html: htmlProblems("<p>a<b>c</p><img src=x>").length,
      };
    });
    assert.deepEqual(audit.bad, []);
    assert.equal(audit.count, 131);
    assert.deepEqual(audit.weight, ["1,0,1", "1,1,0", "0,0,1", "0,2,1"]);
    assert.match(audit.list, /class="i2">П 2</);
    assert.equal(audit.unknown, null);
    assert.deepEqual(audit.semicolon, ["Пропущена точка с запятой"]);
    assert.deepEqual(audit.css, ["color", "px"]);
    assert.equal(audit.html, 2);

    // Каждая страница тега открывается, живой пример непустой.
    const names = await p.locator(".cell b").allTextContents();
    assert.equal(names.length, 131);
    for (const name of names) {
      await p.evaluate((n) => (location.hash = "#/tag/" + n), name);
      await p.waitForFunction(
        (n) => document.querySelector("h1")?.textContent === "<" + n + ">",
        name,
      );
    }
    await go("tag/ol", ".cm-content");
    await p.locator(".attributes button", { hasText: "reversed" }).click();
    assert.match(await p.locator(".cm-content").textContent(), /<ol reversed>/);
    await p.locator(".attributes button", { hasText: "reversed" }).click();
    assert.doesNotMatch(
      await p.locator(".cm-content").textContent(),
      /reversed/,
    );
    await p.getByText("Я знаю этот тег").click();
    assert.equal((await stored("atlas-words"))["tag~ol"][0], 3);
    await go("html", ".cell");
    assert.equal(await p.locator(".cell.known").count(), 1);
    assert.match(await p.locator(".xp").textContent(), /5 XP/);
    await p.getByLabel("Найти тег").fill("выпадающий");
    await p.waitForFunction(
      () => document.querySelector(".cell-info h2").textContent === "<select>",
    );

    // Песочница: подсказка примеряется до вставки, затем вставляется.
    await go("play", ".cm-content");
    const css = p.getByLabel("Код CSS"),
      html = p.getByLabel("Код HTML");
    await css.click();
    await p.keyboard.press("Control+End");
    await p.keyboard.type("\n.card {\nтень");
    await p.locator(".cm-completionLabel", { hasText: "box-shadow" }).waitFor();
    for (let i = 0; i < 4; i++) await p.keyboard.press("Backspace");
    await p.keyboard.type("text-align", { delay: 15 });
    await p
      .locator(".cm-completionLabel", { hasText: /^text-align$/ })
      .waitFor();
    await p.waitForTimeout(150);
    await p.keyboard.press("Enter");
    await p.getByText("Примерка:").waitFor();
    const first = await p.locator(".ide-title code").textContent();
    await p.waitForTimeout(150);
    await p.keyboard.press("ArrowDown");
    await p.waitForFunction(
      (x) => document.querySelector(".ide-title code")?.textContent !== x,
      first,
    );
    const fitted = (await p.locator(".ide-title code").textContent()).split(
      ": ",
    )[1];
    assert.ok(
      !(await stored("atlas-file-sandbox"))[0].includes(
        "text-align: " + fitted + ";\n}\n.card {\n  text-align: " + fitted,
      ),
    );
    await p.waitForTimeout(150);
    await p.keyboard.press("Enter");
    await p.waitForFunction(
      (v) =>
        JSON.parse(localStorage["atlas-file-sandbox"])[0]
          .trimEnd()
          .endsWith("text-align: " + v + ";\n}"),
      fitted,
    );
    assert.equal(await p.getByText("Примерка:").count(), 0);
    // Опечатка и быстрое исправление.
    await p.keyboard.type("\nwidht: 200px;");
    await p.getByText("Ошибок: 1").click();
    await p.getByRole("button", { name: "Исправить на width" }).last().click();
    assert.match((await stored("atlas-file-sandbox"))[0], /\n\s*width: 200px;/);
    // Ползунок меняет число под курсором.
    await css.click();
    await p.locator(".cm-line", { hasText: "max-width: 320px" }).click();
    await p.keyboard.press("End");
    await p.keyboard.press("ArrowLeft");
    await p.getByLabel("Изменить число под курсором").fill("400");
    assert.match((await stored("atlas-file-sandbox"))[0], /max-width: 400px;/);
    // Сокращение, подсказка тега, готовый блок и отмена.
    await html.click();
    await p.keyboard.press("Control+End");
    await p.keyboard.type("\nol>li*2");
    await p.waitForTimeout(250);
    await p.keyboard.press("Tab");
    await p.waitForFunction(() =>
      /<ol>\n {2}<li><\/li>\n {2}<li><\/li>\n<\/ol>/.test(
        JSON.parse(localStorage["atlas-file-sandbox"])[1],
      ),
    );
    await p.getByLabel("Готовые блоки").click();
    const before = (await stored("atlas-file-sandbox"))[1];
    await p.locator(".side-item", { hasText: "Таблица цен" }).click();
    assert.match((await stored("atlas-file-sandbox"))[1], /class="price"/);
    await p.getByRole("button", { name: /Вернуть$/ }).click();
    assert.equal((await stored("atlas-file-sandbox"))[1], before);
    await p.getByLabel("Дерево страницы").click();
    await p.locator(".tree-line", { hasText: "h2" }).hover();
    const frame = await (await p.$(".ide-stage iframe")).contentFrame();
    await frame.waitForFunction(
      () =>
        getComputedStyle(document.querySelector("h2")).outlineWidth === "3px",
    );
    // Ссылка не уводит просмотр со страницы.
    await p.getByLabel("Начать заново").click();
    await html.click();
    await p.keyboard.press("Control+A");
    await p.keyboard.insertText('<a href="https://example.com">Куда</a>');
    await frame.locator("a").click();
    await frame.getByText("Переход: https://example.com").waitFor();

    // Задание решается само, как только выполнены все пункты.
    await go("task/html-hello", ".challenge .cm-content");
    await p.getByLabel("Код HTML").click();
    await p.keyboard.insertText("<h1>Привет, мир!</h1><p>Я учусь</p>");
    await p.getByText("Всё сошлось!").waitFor();
    assert.ok((await stored("atlas-complete")).includes("html-hello"));

    // Тренажёр: карточки, печать, выбор.
    await go("trainer?deck=html", ".modes");
    await p.getByRole("button", { name: "Начать" }).click();
    for (let i = 0; i < 10; i++) {
      await p.getByText("Показать ответ").click();
      await p.getByRole("button", { name: /^Помню/ }).click();
    }
    // «10 из 10» видно и на последней карточке, поэтому ждём экран итогов.
    await p.getByText("Сменить режим").waitFor();
    await p.getByText("10 из 10").waitFor();
    assert.equal(Object.keys(await stored("atlas-words")).length, 11);
    await p.getByText("Сменить режим").click();
    await p.getByText("Напечатай сам").click();
    await p.getByRole("button", { name: "Начать" }).click();
    await p.getByLabel("Ответ").fill("нет");
    await p.keyboard.press("Enter");
    await p.getByText(/^Правильно:/).waitFor();
    await p.getByText("Закончить").click();
    await p.getByText("Угадай по примеру").click();
    await p.getByRole("button", { name: "Начать" }).click();
    assert.equal(await p.locator(".choices button").count(), 4);

    // Темы и рождение страницы.
    await go("topic/tag", ".topic-quiz");
    await p.locator(".question").nth(1).click();
    await p.getByText("Пройдено").waitFor();
    await go("birth", ".birth-stage");
    await p.getByLabel("Шаг", { exact: true }).fill("8");
    await p.getByText("Доработать самому").waitFor();

    // Поиск с любой страницы.
    await p.keyboard.press("Control+KeyK");
    await p.getByLabel("Что найти").fill("details");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => location.hash === "#/tag/details");

    // Узкие экраны без горизонтальной прокрутки.
    for (const [width, height] of [
      [360, 740],
      [390, 844],
      [768, 1024],
      [1024, 768],
    ]) {
      await p.setViewportSize({ width, height });
      for (const page of [
        "",
        "html",
        "tag/a",
        "tag/input",
        "tag/table",
        "play",
        "trainer",
        "learn",
        "topics",
        "topic/box",
        "topic/specificity",
        "topic/publish",
        "birth",
        "practice?subject=html",
        "task/html-profile",
        "awards",
        "saved",
      ]) {
        await go(page, "main > *");
        await p.waitForTimeout(120);
        const over = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.ok(over <= 0, page + " " + width + ": +" + over);
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine, "OK · html, песочница, тренажёр, темы");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
