const pw = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const engine = process.argv[2] || "chrome";
  const browser = await (pw[engine] || pw.chromium).launch(
    pw[engine] ? {} : { channel: engine },
  );
  try {
    const p = await browser.newPage({
      viewport: { width: 1366, height: 850 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    const root = process.env.ATLAS_URL || "http://127.0.0.1:5173/";
    const go = async (path) => {
      await p.goto(root + "#/article/properties~" + path);
      await p.waitForSelector(".experiment");
      await p.waitForTimeout(150);
    };
    const label = (s) => p.getByLabel(s, { exact: true }),
      click = (s) => p.getByText(s, { exact: true }).first().click();
    await go("display?preview=flex");
    await p.evaluate(() => {
      localStorage.setItem("atlas-goal", JSON.stringify("old"));
      localStorage.setItem("atlas-complete", JSON.stringify(["ink", null]));
      localStorage.setItem("atlas-days", "{}");
    });
    await p.reload();
    await p.waitForSelector(".experiment");
    assert.deepEqual(
      await p.evaluate(() =>
        JSON.parse(localStorage.getItem("atlas-complete")),
      ),
      ["ink"],
    );
    const justify = label("Значение justify-content");
    await justify.selectOption("space-evenly");
    await label("Отменить").click();
    assert.equal(await justify.inputValue(), "space-between");
    await label("Повторить правку").click();
    assert.equal(await justify.inputValue(), "space-evenly");
    await click("Разметка");
    await p
      .frameLocator('iframe[title="Пример значения"]')
      .locator(".tile")
      .nth(1)
      .click();
    await label("Значение order").selectOption("-1");
    await label("Сохранить пример").click();
    await label("Название примера").fill("Тест A");
    await p.locator(".lab-tools form button").click();
    await p.locator(".experiment-foot a").first().click();
    assert.match(await p.locator(".lab-mine pre").innerText(), /space-evenly/);
    await click("Эталон урока");
    await p.waitForSelector(".lesson-lab");
    await click("Мой пример");
    await p.locator("a.btn.primary").first().click();
    await click("К разбору значения");
    await click("Настройки и значения");
    assert.equal(await label("Значение order").inputValue(), "-1");
    await click("Контейнер");
    assert.equal(await justify.inputValue(), "space-evenly");
    await click("Закрепить A");
    await justify.selectOption("center");
    await p.locator(".lab-ab button").first().click();
    await p.waitForFunction(
      () =>
        getComputedStyle(
          document
            .querySelector("iframe")
            .contentDocument.querySelector(".box"),
        ).justifyContent === "space-evenly",
    );
    await click("Убрать A");
    await p.goto(root + "#/saved");
    await click("Тест A");
    assert.equal(await label("Значение order").inputValue(), "-1");
    await label("Сценарий").selectOption("0");
    await p.frameLocator("iframe").getByText("Главная").waitFor();
    const copy = await browser.newPage();
    await copy.goto(await p.evaluate(() => location.href));
    await copy
      .frameLocator("iframe")
      .getByText("Главная")
      .waitFor({ timeout: 6000 });
    await copy.close();
    await label("Ширина просмотра").selectOption("768");
    assert.equal(
      await p.locator(".lab-stage iframe").evaluate((el) => el.clientWidth),
      768,
    );
    await label("Режим изучения").selectOption("simple");
    assert.ok((await p.locator(".rule").count()) <= 5);
    await label("Режим изучения").selectOption("pro");
    await go("border-radius");
    const slider = p.locator(".adjust input").first();
    await slider.press("ArrowRight");
    await p.locator(".value-list [aria-pressed=true]").click();
    assert.equal(await slider.inputValue(), "25");
    await go("position?preview=absolute");
    await label("Найти значение").fill("sti");
    await p.waitForURL(/preview=sticky/);
    await p.reload();
    await p.waitForSelector(".experiment");
    assert.match(
      await p.locator(".experiment code").first().innerText(),
      /sticky/,
    );
    await go("display?preview=flex");
    await p.locator(".lab-game").click();
    await click("Другие мини-игры");
    assert.match(await p.locator("dialog").innerText(), /промежуток 60 px/);
    await click("Увеличится");
    await click("Повторить");
    const answers = [1, 0, 2, 0, 1, 2, 0, 1, 1, [0, 1], 2, 24, 1, 2];
    for (const [i, n] of answers.entries()) {
      if (i === 11) {
        await label("Скругление").press("Home");
        for (let k = 0; k < 24; k++)
          await label("Скругление").press("ArrowRight");
        await click("Сравнить");
      } else {
        if (i === 12) await click("Запомнил, показать изменение");
        for (const index of [n].flat())
          await p.locator(".arc-answers button").nth(index).click();
        if (i === 9) await click("Проверить пару");
      }
      assert.match(
        await p.locator(".arc-answer").innerText(),
        /Верно!/,
        String(i),
      );
      if (i < 13) await click("Следующий раунд");
    }
    await p.keyboard.press("Escape");
    await p.goto(root + "#/awards");
    await p.waitForSelector(".lab-library");
    assert.match(await p.locator(".lab-library").innerText(), /14 освоено/);
    await go("color");
    await p.locator(".lab-game").click();
    await p.waitForSelector("iframe[title='Угадайте значение']");
    const original = await p.evaluate(() =>
      new URLSearchParams(location.hash.split("?")[1]).get("preview"),
    );
    const options = p.locator(".arc-answers button");
    const wrong = (await options.allTextContents()).findIndex(
      (t) => t !== original,
    );
    await options.nth(wrong).click();
    await p.waitForSelector(".arc-answer");
    await p.keyboard.press("Escape");
    await p.goto(root + "#/awards");
    await p
      .locator('.lab-library a[href*="game=value"][href*="color"]')
      .click();
    await p
      .locator(".arc-answers button")
      .getByText(original, { exact: true })
      .click();
    assert.match(await p.locator(".arc-answer").innerText(), /Верно!/);
    await p.keyboard.press("Escape");
    for (const width of [320, 390, 768, 1366]) {
      await p.setViewportSize({ width, height: 844 });
      for (const path of [
        "display?preview=grid",
        "text-overflow?preview=ellipsis",
        "position?preview=sticky",
        "object-fit?preview=cover",
        "box-sizing?preview=border-box",
        "display?preview=flex",
      ]) {
        await go(path);
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          path + " " + width,
        );
      }
      await p.locator(".lab-game").click();
      assert.ok(
        await p
          .locator("dialog")
          .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
      );
      await p.keyboard.press("Escape");
    }
    assert.deepEqual(errors, []);
    console.log(engine, "OK · lab, 14 rounds, 4 sizes");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
