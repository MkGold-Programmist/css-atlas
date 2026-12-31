// Карточки каталога оживают, а размеры в настройках можно писать самому.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
(async () => {
  const browser = await chromium.launch({ channel: process.argv[2] || "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const base = process.env.ATLAS_URL;
    await p.goto(base + "#/");
    const shape = (name) =>
      p.locator(`[data-card="properties~${name}"] .art i`);
    const read = (name, key) =>
      shape(name).evaluate((x, k) => getComputedStyle(x)[k], key);
    for (const [name, key] of [
      ["border-radius", "borderRadius"],
      ["box-shadow", "boxShadow"],
      ["transform", "transform"],
    ]) {
      const card = p.locator("article", { has: shape(name) });
      const rest = await read(name, key);
      await card.hover();
      await p.waitForTimeout(900);
      assert.notEqual(await read(name, key), rest, name + " не ожило");
      assert.match(
        await card.locator(".art-caption").textContent(),
        new RegExp("^" + name + ": "),
      );
      await p.mouse.move(2, 2);
      await p.waitForTimeout(900);
      assert.equal(await read(name, key), rest, name + " не вернулось");
    }
    await p.locator("article", { has: shape("background") }).hover();
    await p.waitForTimeout(500);
    assert.equal(await read("background", "animationName"), "art-shimmer");

    await p.goto(base + "#/article/properties~display?preview=flex");
    const gap = p.getByLabel("Значение gap", { exact: true });
    await gap.fill("37px");
    const code = () => p.locator(".live-code").innerText();
    await p.waitForFunction(() =>
      document.querySelector(".live-code").innerText.includes("gap: 37px"),
    );
    await gap.fill("20");
    assert.match(await p.locator(".own-value small").innerText(), /единица/);
    await gap.press("Enter");
    assert.equal(await gap.inputValue(), "20px");
    assert.match(await code(), /gap: 20px/);
    await gap.press("ArrowUp");
    assert.equal(await gap.inputValue(), "21px");
    await gap.fill("абв");
    assert.equal(await gap.getAttribute("aria-invalid"), "true");
    await p.locator("h1").first().click();
    assert.equal(await gap.inputValue(), "21px");
    assert.equal(
      await p
        .getByLabel("Значение justify-content", { exact: true })
        .evaluate((x) => x.tagName),
      "SELECT",
    );
    assert.deepEqual(errors, []);
    console.log("Card motion and typed values: passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
