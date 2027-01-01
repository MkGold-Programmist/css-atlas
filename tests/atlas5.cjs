// Версия 5: сезоны, помощник, «Хочу сделать», атрибуты, быстрый просмотр.
const pw = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const engine = process.argv[2] || "chrome";
  const browser = await (pw[engine] || pw.chromium).launch(
    pw[engine] ? {} : { channel: engine },
  );
  const root = process.env.ATLAS_URL || "http://127.0.0.1:5173/";
  const errors = [];
  const open = async (options = {}, date) => {
    const context = await browser.newContext({
      viewport: { width: 1400, height: 900 },
      ...options,
    });
    const p = await context.newPage();
    p.setDefaultTimeout(8000);
    p.on("pageerror", (e) => errors.push(p.url() + " " + e.message));
    if (date) await p.clock.setFixedTime(new Date(date));
    return p;
  };
  try {
    // Сезон и праздник берутся из календаря.
    for (const [date, season, holiday] of [
      ["2027-01-01T12:00:00", "winter", "newyear"],
      ["2027-02-10T12:00:00", "winter", ""],
      ["2027-03-21T12:00:00", "spring", "navruz"],
      ["2027-07-15T12:00:00", "summer", ""],
      ["2027-10-15T12:00:00", "autumn", ""],
    ]) {
      const p = await open({}, date);
      await p.goto(root);
      await p.waitForSelector(`.weather[data-season="${season}"]`);
      assert.equal(
        await p.locator(".garland").count(),
        +(holiday === "newyear"),
        date,
      );
      // Что-то действительно нарисовано.
      await p.waitForFunction(() => {
        const c = document.querySelector(".weather");
        const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
        for (let i = 3; i < d.length; i += 4) if (d[i]) return true;
      });
      await p.context().close();
    }
    const p = await open({}, "2027-02-10T12:00:00");
    const go = async (hash, wait) => {
      await p.goto(root + "#/" + hash);
      await p.waitForSelector(wait);
    };
    const stored = (key) =>
      p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    await go("", ".buddy-face");
    await p.getByText("Привет! Я Атлик").waitFor();
    // Ручной выбор, выключение, возврат.
    await p.getByLabel("Сменить тему").click();
    await p.getByLabel("Осень", { exact: true }).click();
    await p.waitForSelector('.weather[data-season="autumn"]');
    await p.getByLabel("Без погоды").click();
    await p.waitForFunction(() => !document.querySelector(".weather"));
    await p.getByLabel("По календарю").click();
    await p.waitForSelector('.weather[data-season="winter"]');
    await p.locator(".buddy-switch").click();
    await p.waitForFunction(() => !document.querySelector(".buddy"));
    await p.locator(".buddy-switch").click();
    await p.waitForSelector(".buddy");
    await p.keyboard.press("Escape");

    // Помощник: поиск своими словами, экскурсия, радость.
    await p.getByLabel("Позвать помощника").click();
    await p.getByLabel("Что вы хотите сделать?").fill("круглую картинку");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => location.hash.includes("goals?id=avatar"));
    await p
      .locator("#answer-title", { hasText: "Круглая фотография" })
      .waitFor();
    for (const page of [
      "",
      "html",
      "tag/a",
      "article/properties~justify-content",
      "play",
      "goals",
      "attributes",
      "practice",
    ]) {
      await go(page, "main > *");
      await p.waitForTimeout(500);
      await p.getByLabel("Позвать помощника").click();
      await p.getByText("Показать, что на этой странице").click();
      await p.waitForSelector(".tour-card");
      const total = +/из (\d+)/.exec(
        await p.locator(".tour-card small").innerText(),
      )[1];
      if (page !== "practice") assert.ok(total > 1, page + " " + total);
      for (let i = 1; i < total; i++)
        await p.getByRole("button", { name: "Дальше", exact: true }).click();
      await p.getByRole("button", { name: "Понятно" }).click();
      await p.getByText("Вот и всё!").waitFor();
    }
    await go("tag/p", ".tag-title");
    await p.getByText("Я знаю этот тег").click();
    await p.getByText("Отлично, запомнили!").waitFor();

    // Каждая задача ведёт на существующие страницы.
    await go("goals", ".goal-list");
    const ids = await p.evaluate(async () =>
      (await import("/src/data/goals.js")).goals.map((g) => g.id),
    );
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) {
      await go("goals?id=" + id, ".why");
      const bare = await p
        .locator(".why li")
        .evaluateAll((all) =>
          all.filter((x) => !x.querySelector("a")).map((x) => x.innerText),
        );
      assert.deepEqual(bare, [], id);
    }
    const found = await p.evaluate(async () => {
      const { goalsFor, search } = await import("/src/utils/find.js");
      return [
        ...[
          "поставить по центру",
          "круглая фотография",
          "кнопка",
          "убрать подчёркивание у ссылки",
          "текст с градиентом",
          "крутится загрузка",
        ].map((q) => goalsFor(q)[0]?.id),
        goalsFor("хочу сделать").length,
        search("loading").some((x) => x.kind === "Атрибут"),
      ];
    });
    assert.deepEqual(found, [
      "center",
      "avatar",
      "button",
      "link",
      "gradient-text",
      "loader",
      0,
      true,
    ]);

    // Проверка значений атрибутов.
    const said = await p.evaluate(async () => {
      const { verdict, setAttribute, readAttribute, allAttributes, kindOf } =
        await import("/src/utils/attributes.js");
      const ok = (tag, name, v, value = "x") =>
        verdict(tag, { name, value }, v)[0];
      const html = '<p>1</p><a href="a" title=x>t</a>';
      const own = [];
      for (const a of allAttributes())
        for (const u of a.uses)
          if (!verdict(u.tag.n, u, u.value ?? "")[0])
            own.push([u.tag.n, a.name, u.value]);
      return {
        list: [
          ok("img", "loading", "lazy"),
          ok("img", "loading", "lazzy"),
          ok("img", "width", "240"),
          ok("img", "width", "240px"),
          ok("a", "href", "www.site.tj"),
          ok("a", "href", "https://site.tj"),
          ok("html", "lang", "tg"),
          ok("html", "lang", "zz-zz-z"),
          ok("div", "id", "a b"),
          ok("div", "hidden", "false", null),
          ok("div", "style", "color: red"),
          ok("div", "style", "red"),
          ok("time", "datetime", "2027-03-21"),
          ok("time", "datetime", "21 марта"),
          ok("source", "media", "(width > 1px)"),
        ],
        set: setAttribute(html, "a", "title", 'a"b'),
        read: readAttribute(
          setAttribute(html, "a", "title", 'a"b'),
          "a",
          "title",
        ),
        add: setAttribute("<img src=a>", "img", "alt", "Кот"),
        own,
      };
    });
    assert.deepEqual(said.list, [
      true,
      false,
      true,
      false,
      false,
      true,
      true,
      false,
      false,
      false,
      true,
      false,
      true,
      false,
      true,
    ]);
    assert.equal(said.set, '<p>1</p><a href="a" title="a&quot;b">t</a>');
    assert.equal(said.read, 'a"b');
    assert.equal(said.add, '<img src=a alt="Кот">');
    assert.deepEqual(
      said.own,
      [],
      "значения из справочника должны проходить свою же проверку",
    );

    // Атрибут на странице тега меняет живой пример.
    await go("tag/ol", ".attributes");
    await p
      .locator(".attribute", { hasText: "start" })
      .locator("button")
      .first()
      .click();
    await p.getByLabel("Своё значение start").fill("42");
    const frame = await (await p.$(".tag-lab iframe")).contentFrame();
    await frame.waitForFunction(
      () => document.querySelector("ol").start === 42,
    );
    await p.getByLabel("Своё значение start").fill("раз");
    await p.locator(".attr-field.wrong").waitFor();
    await go("attributes?name=target", ".attr-lab");
    await p.getByRole("button", { name: "_top" }).click();
    await p.locator(".attr-lab pre", { hasText: 'target="_top"' }).waitFor();

    // Быстрый просмотр и сравнение.
    await go("", ".grid article");
    await p.locator(".grid article").first().hover();
    await p.locator(".peek-open").first().click();
    const name = await p.locator(".peek h2").innerText();
    await p.getByLabel("Следующее свойство").click();
    await p.waitForFunction(
      (n) => document.querySelector(".peek h2").innerText !== n,
      name,
    );
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.querySelector(".peek"));
    await go("article/properties~justify-content", ".value-book");
    for (const v of ["center", "space-between"])
      await p.getByLabel("Сравнить: " + v, { exact: true }).click();
    assert.equal(await p.locator(".compare-grid iframe").count(), 2);
    await p.getByRole("button", { name: "Убрать всё" }).click();

    // Ошибка в песочнице: помощник подсказывает сам.
    await go("play", ".cm-content");
    await p.evaluate(() =>
      localStorage.setItem(
        "atlas-file-oops",
        JSON.stringify([".a{colr:red}", "<p>1</p>", ""]),
      ),
    );
    await go("play?draft=oops", ".cm-content");
    await p.getByText("Кажется, здесь ошибка").waitFor({ timeout: 25000 });

    // Просьба уменьшить движение: погоды нет, помощник на месте.
    const still = await open({ reducedMotion: "reduce" });
    await still.goto(root);
    await still.waitForSelector(".buddy-face");
    assert.equal(
      await still.evaluate(() => {
        const c = document.querySelector(".weather");
        return c
          .getContext("2d")
          .getImageData(0, 0, c.width, c.height)
          .data.some(Boolean);
      }),
      false,
    );
    // Узкий экран.
    for (const width of [320, 390, 820])
      for (const page of [
        "",
        "goals",
        "goals?id=center",
        "attributes?name=width",
        "tag/input",
        "play",
      ]) {
        await p.setViewportSize({ width, height: 800 });
        await go(page, "main > *");
        await p.waitForTimeout(350);
        const over = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.ok(over <= 0, [page, width, over].join(" "));
      }
    assert.ok((await stored("atlas-buddy")).met);
    assert.deepEqual(errors, []);
    console.log(engine, "OK · версия 5");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
