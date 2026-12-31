// Обучение: справочник тегов, задания, песочница, объёмные карточки, карта навыков.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.argv[2] || "chrome",
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const p = await context.newPage();
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const go = async (route, ready) => {
    await p.goto(process.env.ATLAS_URL + "#/" + route);
    await p.locator(ready).first().waitFor();
  };
  const clip = () => p.evaluate(() => navigator.clipboard.readText());
  try {
    // Дополнительный пример попадает в тот же редактор, задание засчитывается само.
    await go("tag/ol", ".cm-content");
    assert.equal(await p.locator(".cm-content").count(), 1);
    await p.getByRole("button", { name: "Обратный отсчёт" }).click();
    await p.locator(".cm-content", { hasText: "reversed" }).waitFor();
    assert.equal(await p.locator(".tries .done").count(), 0);
    await p.getByRole("button", { name: "Основной" }).click();
    await p.locator(".cm-content", { hasText: "Вскипятите" }).waitFor();
    await p.locator(".cm-content").click();
    await p.keyboard.press("Control+Home");
    await p.keyboard.insertText('<ol start="5"><li>Пять</li></ol>');
    await p.locator(".tries .done", { hasText: "start" }).waitFor();
    await p.getByRole("button", { name: "Скопировать весь код" }).click();
    await p.waitForFunction(async () =>
      (await navigator.clipboard.readText()).includes('start="5"'),
    );
    assert.match(await clip(), /<!doctype html>/i);

    // Песочница отдаёт страницу целиком.
    await go("play", ".ide-status");
    await p
      .locator(".ide-status")
      .getByRole("button", { name: "Скопировать весь код" })
      .click();
    await p.waitForFunction(async () =>
      (await navigator.clipboard.readText()).includes("--accent"),
    );
    assert.match(await clip(), /<!doctype html>[\s\S]*Привет, я Алия/i);

    // Забытое слово возвращается в конце подхода, счёт идёт по первой попытке.
    await go("trainer?deck=html", ".modes");
    await p.locator(".modes button", { hasText: "Карточки" }).click();
    await p.getByRole("button", { name: "Начать" }).click();
    await p.getByText("Показать ответ").click();
    const lost = await p.locator(".side-back .mono").textContent();
    await p.getByRole("button", { name: /^Не помню/ }).click();
    await p.getByText("2 из 11").waitFor();
    // Смахивание вправо означает «помню».
    await p.getByText("Показать ответ").click();
    await p.waitForTimeout(700);
    const box = await p.locator(".flip").boundingBox();
    const y = box.y + 60;
    await p.mouse.move(box.x + 300, y);
    await p.mouse.down();
    await p.mouse.move(box.x + 520, y, { steps: 6 });
    await p.mouse.up();
    await p.getByText("3 из 11").waitFor();
    for (let i = 3; i <= 11; i++) {
      await p.getByText(i + " из 11").waitFor();
      await p.getByText("Показать ответ").click();
      if (i === 11)
        assert.equal(await p.locator(".side-back .mono").textContent(), lost);
      await p.getByRole("button", { name: /^Помню/ }).click();
    }
    await p.getByText("9 из 10").waitFor();

    // Все карточки: переворот и отбор.
    await p.getByText("Сменить режим").click();
    const tile = p.locator(".tile").first();
    await tile.click();
    assert.equal(await tile.getAttribute("aria-expanded"), "true");
    await p.locator(".shelf .chip", { hasText: "Учу" }).click();
    assert.equal(await p.locator(".tile").count(), 10);

    // Карта навыков и план.
    await go("learn", ".skill-road");
    assert.equal(await p.locator(".today li").count(), 3);
    await p.locator(".skill-road button", { hasText: "Grid" }).click();
    await p.locator(".skill-about h3", { hasText: "Grid" }).waitFor();
    assert.equal(await p.locator(".skill-steps a").count(), 3);
    assert.deepEqual(errors, []);
    console.log("Study: tags, copy, flip cards, skill map passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
