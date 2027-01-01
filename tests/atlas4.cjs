// Версия 4: вкладки тега, шторка, новая песочница, фоны тем и повторный заход.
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
      viewport: { width: 1400, height: 900 },
    });
    const p = await context.newPage();
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(p.url() + " " + e.message));
    const go = async (hash, wait) => {
      await p.goto(root + "#/" + hash);
      await p.waitForSelector(wait);
    };
    const stored = (key) =>
      p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);

    // Чистые функции: правка CSS и ссылка туда и обратно.
    await go("", ".hero");
    const audit = await p.evaluate(async () => {
      const s = await import("/src/utils/source.js");
      const { pack, unpack } = await import("/src/utils/share.js");
      const { compare } = await import("/src/utils/match.js");
      const { matches } = await import("/src/data/matches.js");
      const { starter, plainBase } = await import("/src/data/blocks.js");
      const css =
        "/* .a{} */\n.a {\n  padding-left: 3px;\n  padding: 4px;\n}\n@media (width > 1px) {\n  .a { color: red }\n}\n.b{gap:1px}";
      const [a, inner, b] = s.cssRules(css);
      const html =
        '<!-- <b> --><div id="x" title="<p>"><p class="a">1</p></div>';
      return {
        names: [a.selector, inner.media, b.selector],
        read: [s.readValue(css, a, "padding"), s.readValue(css, b, "gap")],
        write: s.writeValue(css, a, "padding", "9px"),
        add: s.writeValue(
          ".b{gap:1px}",
          s.cssRules(".b{gap:1px}")[0],
          "color",
          "red",
        ),
        drop: s.writeValue(
          ".b {\n  gap: 1px;\n  top: 0;\n}",
          s.cssRules(".b {\n  gap: 1px;\n  top: 0;\n}")[0],
          "gap",
          "",
        ),
        tag: html.slice(...s.tagRange(html, html.indexOf("<p class"))),
        el: s.elementAt(html, html.indexOf("<p class"))?.className,
        same:
          JSON.stringify(await unpack(await pack([...starter, plainBase]))) ===
          JSON.stringify([...starter, plainBase]),
        broken: await unpack("abc").then(
          () => false,
          () => true,
        ),
        scores: matches.map((m) => [
          m.id,
          compare(m, m.start),
          compare(m, m.answer),
        ]),
      };
    });
    assert.deepEqual(audit.names, [".a", "@media (width > 1px)", ".b"]);
    assert.deepEqual(audit.read, ["4px", "1px"]);
    assert.match(audit.write, /padding-left: 3px;\n {2}padding: 9px;/);
    assert.match(audit.add, /gap:1px;\n {2}color: red;/);
    assert.equal(audit.drop.includes("gap"), false);
    assert.match(audit.drop, /top: 0/);
    assert.equal(audit.tag, '<p class="a">');
    assert.equal(audit.el, "a");
    assert.ok(audit.same && audit.broken);
    for (const [id, start, answer] of audit.scores)
      assert.deepEqual([id, start, answer], [id, 0, 100]);

    // У каждой темы свой фон.
    const seen = new Set();
    for (const name of ["Сумерки", "Рассвет", "Aqua", "Строгость"]) {
      await p.getByLabel("Сменить тему").click();
      await p.locator(".theme-menu button", { hasText: name }).click();
      await p.waitForTimeout(750);
      seen.add(
        await p
          .locator(".hero.dusk")
          .evaluate(
            (x) => /themes\/(\w+)/.exec(getComputedStyle(x).backgroundImage)[1],
          ),
      );
    }
    assert.deepEqual([...seen], ["dusk", "morning", "sea", "office"]);

    // Тег: вкладки, починка, письмо по памяти.
    await go("tag/img", ".tab-list");
    await p.getByRole("tab", { name: "Понять" }).click();
    await p.getByRole("button", { name: "Починить" }).click();
    assert.match(await p.locator(".fix-body pre").innerText(), /alt=/);
    await p.getByRole("tab", { name: /Закрепить/ }).click();
    await p.getByLabel("Код с тегом img").fill('<img src="cat.jpg" alt="Кот">');
    await p.getByText("Получилось!").waitFor();

    // Свойство: шторка и плитки значений.
    await go("article/properties~justify-content", ".explore");
    await p.getByRole("button", { name: "Шторка" }).click();
    await p.getByLabel(/^Граница между/).fill("30");
    assert.equal(
      await p
        .locator(".curtain")
        .evaluate((x) => x.style.getPropertyValue("--edge")),
      "30%",
    );
    assert.ok((await p.locator(".value-book .value-art").count()) > 5);

    // Песочница: от результата к коду, настройка, история, ссылка, проекты.
    await context
      .grantPermissions(["clipboard-read", "clipboard-write"])
      .catch(() => {});
    await go("play", ".cm-content");
    await p.getByLabel("Найти код элемента").click();
    const frame = await (await p.$(".ide-stage iframe")).contentFrame();
    await frame.locator("h2[data-atlas-at]").click();
    await p.locator(".tune-name", { hasText: "h2" }).waitFor();
    await p.getByLabel("Найти код элемента").click();
    await frame.locator("button[data-atlas-at]").click();
    await p.locator(".tune-rule", { hasText: ".card button" }).waitFor();
    await p.getByLabel("Размер текста", { exact: true }).fill("30");
    await frame.waitForFunction(
      () =>
        getComputedStyle(document.querySelector(".card button")).fontSize ===
        "30px",
    );
    assert.equal(await p.getByLabel("Фон", { exact: true }).inputValue(), "#7446e2");
    await p.getByLabel("Найти код элемента").click();
    await frame
      .locator("article[data-atlas-at]")
      .click({ position: { x: 6, y: 90 } });
    await p.locator(".tune-rule", { hasText: /^\.card$/ }).waitFor();
    await p.getByLabel("Скругление", { exact: true }).fill("50");
    await p.waitForFunction(() =>
      /border-radius: 50px/.test(
        JSON.parse(localStorage["atlas-file-sandbox"])[0],
      ),
    );
    await p.waitForTimeout(900);
    await p.getByLabel("История", { exact: true }).click();
    await p.getByLabel("Шаг истории").fill("0");
    await frame.waitForFunction(
      () =>
        getComputedStyle(document.querySelector(".card"))
          .borderTopLeftRadius === "24px",
    );
    await p.getByRole("button", { name: "Вернуться к этому шагу" }).click();
    await p.waitForFunction(() =>
      /border-radius: 24px/.test(
        JSON.parse(localStorage["atlas-file-sandbox"])[0],
      ),
    );
    const url = await p.evaluate(async () => {
      const { pack } = await import("/src/utils/share.js");
      return pack([".z{color:red}", "<p class=z>Из ссылки</p>", ""]);
    });
    await go("play?code=" + url, ".ide");
    await p.waitForFunction(() => location.hash.includes("draft=shared-"));
    await p.getByText("Это копия страницы из ссылки").waitFor();
    await p.getByLabel("Мои проекты").click();
    await p.getByText("Сохранить эту страницу").click();
    assert.equal((await stored("atlas-projects")).length, 1);
    await p.getByText("Новый проект").click();
    await p.waitForFunction(() => location.hash.includes("draft=project-"));
    assert.equal((await stored("atlas-projects")).length, 2);
    await go("play?code=abc", ".notice");
    await p.getByText("Ссылка повреждена").waitFor();

    // Повтори картинку: ответ не засчитывается, решение засчитывается.
    await go("play?mode=match&level=circle", ".match");
    await p.getByRole("button", { name: "Показать ответ" }).click();
    await p.getByText("100%").waitFor();
    assert.ok(!(await stored("atlas-match"))?.circle);
    await p.getByLabel("Начать уровень заново").click();
    await p.getByLabel("Код CSS").click();
    await p.keyboard.press("Control+A");
    await p.keyboard.insertText(
      ".ball { width: 160px; height: 160px; border-radius: 80px; background: #ff7aa8 }",
    );
    await p.waitForTimeout(300);
    assert.ok((await stored("atlas-match")).circle === 100);

    // Узкий экран: ничего не вылезает вбок ни в одной теме.
    for (const theme of ["dusk", "dawn", "aqua", "strict"]) {
      await p.evaluate(
        (t) => localStorage.setItem("atlas-theme", JSON.stringify(t)),
        theme,
      );
      await p.reload();
      for (const width of [320, 390, 820]) {
        await p.setViewportSize({ width, height: 800 });
        for (const page of [
          "",
          "tag/a",
          "article/properties~justify-content",
          "play",
          "play?mode=match",
        ]) {
          await go(page, "main > *");
          await p.waitForTimeout(350);
          const over = await p.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          );
          assert.ok(over <= 0, [theme, page, width, over].join(" "));
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine, "OK · версия 4");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
