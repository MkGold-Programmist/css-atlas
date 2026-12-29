// Run against the Vite development server with Playwright Core installed.
const pw = require("playwright-core"),
  assert = require("node:assert/strict");
async function run(engine) {
  const b = await (pw[engine] || pw.chromium).launch(
    pw[engine] ? {} : { channel: engine },
  );
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 870 } });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.ATLAS_URL || "http://127.0.0.1:5173/");
    const label = (t) => p.getByLabel(t, { exact: true }),
      click = (t) => p.getByText(t, { exact: true }).first().click();
    const go = async (path) => {
      await p.evaluate((url) => (location.hash = url), path);
      await p.waitForTimeout(200);
    };
    const frame = p.frameLocator('iframe[title="Пример значения"]');
    const style = async (prop, expected) => {
      await p.waitForFunction(
        ([k, v]) => {
          const doc = document.querySelector(
              'iframe[title="Пример значения"]',
            )?.contentDocument,
            el = doc?.querySelector(".box");
          return (
            el && doc.defaultView.getComputedStyle(el).getPropertyValue(k) === v
          );
        },
        [prop, expected],
      );
    };
    const search = async (str) => {
      await label("Поиск").fill(str);
      await label("Поиск").press("Enter");
      await p.waitForSelector(".rule-panel");
    };
    for (const name of ["Рассвет", "Строгость", "Сумерки", "Aqua"]) {
      await label("Сменить тему").click();
      await click(name);
    }
    await p.reload();
    await p.waitForSelector("html[data-theme=aqua]");
    await search("flex-wrap");
    await style("display", "flex");
    await style("flex-wrap", "wrap");
    const wrap = p.locator(".rule-switch[aria-label=flex-wrap]");
    await wrap.click();
    await style("flex-wrap", "nowrap");
    await label("Значение flex-wrap").selectOption("wrap-reverse");
    await style("flex-wrap", "wrap-reverse");
    await label("Значение justify-content").selectOption("space-evenly");
    await style("justify-content", "space-evenly");
    await label("Значение align-items").selectOption("flex-start");
    await p.waitForFunction(() => {
      const doc = document.querySelector("iframe").contentDocument;
      const [a, b] = doc.querySelectorAll(".tile");
      return (
        doc
          .querySelectorAll("style")[1]
          .textContent.includes("align-items: flex-start") &&
        Math.abs(
          a.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom,
        ) < 1
      );
    });
    await label("Значение flex-direction").selectOption("column");
    await style("flex-direction", "column");
    await click("Элемент B");
    await label("Значение order").selectOption("-1");
    await p.waitForTimeout(100);
    assert.equal(
      await frame
        .locator(".tile")
        .nth(1)
        .evaluate((el) => getComputedStyle(el).order),
      "-1",
    );
    await p.locator(".mode-bar").getByText("grid", { exact: true }).click();
    await style("display", "grid");
    assert(
      !(await p.locator(".live-code pre").textContent()).includes("flex-wrap"),
    );
    await p.locator(".mode-bar").getByText("flex", { exact: true }).click();
    await style("flex-wrap", "wrap-reverse");
    await click("В редактор");
    await p.waitForSelector('[aria-label="Код CSS"]');
    assert.match(
      await p.getByLabel("Код CSS").textContent(),
      /wrap-reverse/,
    );
    await p.goBack();
    await style("flex-wrap", "wrap-reverse");
    await go("#/");
    await search("grid-template-columns");
    await style("display", "grid");
    await go("#/");
    await search("color");
    await label("Палитра").selectOption("Лагуна");
    await label("#008e91").click();
    await style("color", "rgb(0, 142, 145)");
    await label("Цвет HEX").fill("#ef0033");
    await style("color", "rgb(239, 0, 51)");
    await go("#/");
    await click("Задание дня");
    await p.waitForSelector(".cm-content");
    const solution = await p.locator("details pre").last().textContent();
    const input = p.locator(".cm-content").first();
    await input.click();
    await input.press("Control+a");
    await p.keyboard.insertText(solution);
    await p.waitForTimeout(150);
    await click("Проверить код");
    await p.waitForSelector(".feedback.success");
    const xp = await p.locator(".xp").textContent();
    await click("Проверить код");
    assert.equal(await p.locator(".xp").textContent(), xp);
    assert.equal(xp.trim(), "30 XP");
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 810 });
      for (const path of [
        "#/",
        "#/article/properties~display?preview=flex&focus=flex-wrap",
        "#/article/properties~display?preview=grid",
        "#/article/properties~color",
        "#/article/properties~background",
        "#/article/properties~border-radius",
      ]) {
        await go(path);
        if (
          await p.evaluate(
            () =>
              document.body.scrollWidth > innerWidth + 1 ||
              !document.querySelector("h1"),
          )
        )
          errors.push([width, path]);
      }
    }
    console.log(engine, b.version(), xp, errors);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
run(process.argv[2] || "chrome").catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
