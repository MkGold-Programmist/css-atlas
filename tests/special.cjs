// Start Vite first. Run with Playwright Core and the corresponding browsers installed.
const { chromium, firefox, webkit } = require("playwright-core");
const assert = require("node:assert/strict");
async function check(engine) {
  const b = await ({ firefox, webkit }[engine] || chromium).launch(
    engine === "chrome" || engine === "msedge" ? { channel: engine } : {},
  );
  const failures = [];
  try {
    const p = await b.newPage({
      reducedMotion: "reduce",
      viewport: { width: 390, height: 900 },
    });
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => failures.push(e.message));
    await p.goto(process.env.ATLAS_URL || "http://127.0.0.1:5173/");
    await p.waitForSelector(".grid");
    const entries = await p.evaluate(async () => {
      const { db } = await import("/src/data/catalog.js"),
        { specialLessons } = await import("/src/data/specialLessons.js"),
        { articleURL } = await import("/src/utils/routes.js"),
        { sample } = await import("/src/utils/samples.js");
      return db
        .filter(
          (a) =>
            a.type !== "properties" && (specialLessons[a.n] || !sample(a)[1]),
        )
        .map((a) => [a.n, articleURL(a), !!specialLessons[a.n]]);
    });
    assert.equal(entries.length, 97);
    const shot = async () =>
      p
        .locator(".special-scene")
        .screenshot({ animations: "disabled", timeout: 3500 });
    for (const [name, url, special] of entries) {
      try {
        assert(special);
        await p.evaluate((url) => (location.hash = url), url);
        await p.waitForFunction(
          (n) =>
            document.querySelector("h1")?.textContent === n &&
            document.querySelector(".special-scene")?.firstElementChild,
          name,
        );
        const buttons = p.locator(".spec-switch button");
        assert.equal(await buttons.count(), 2);
        assert((await p.locator(".special-source pre").innerText()).length > 6);
        const first = await shot();
        await buttons.last().click();
        assert.equal(await buttons.last().getAttribute("aria-pressed"), "true");
        const last = await shot();
        const effect = await p
          .locator(".special-scene")
          .evaluate((scene, name) => {
            const card = scene.querySelector("atlas-card");
            if (card) {
              const root = card.shadowRoot;
              const part =
                {
                  "::slotted()": card.querySelector("strong"),
                  "::part()": root.querySelector("b"),
                  ":has-slotted": root.querySelector("slot"),
                }[name] || card;
              return (
                getComputedStyle(part).backgroundColor ===
                (name === ":host-context()"
                  ? "rgb(53, 36, 89)"
                  : "rgb(221, 160, 221)")
              );
            }
            if (name === "::highlight()" && window.Highlight && CSS.highlights)
              return CSS.highlights.get("find")?.size === 1;
            if (name === "Hz" || name === "kHz")
              return scene.querySelector("polyline").points.length === 301;
            if (name === ":blank") return !scene.innerText.includes("Анна");
            if (name === ":target-current")
              return (
                getComputedStyle(scene.querySelectorAll("span")[1]).color ===
                "rgb(128, 0, 128)"
              );
            if (name === "::-ms-clear" || name === "::-ms-reveal")
              return (
                getComputedStyle(scene.querySelector("b")).visibility ===
                "hidden"
              );
            if (name === ":first")
              return (
                getComputedStyle(scene.querySelector(".spec-pages>div"))
                  .paddingTop === "36px"
              );
            return true;
          }, name);
        if (!effect) failures.push(name + " unexpected effect");
        if (first.equals(last)) failures.push(name + " identical");
        if (await p.evaluate(() => document.body.scrollWidth > innerWidth + 1))
          failures.push(name + " overflow");
        await buttons.first().click();
        assert.equal(
          await buttons.first().getAttribute("aria-pressed"),
          "true",
        );
        if (name === ":modal" && (await p.locator(".spec-dialog").count())) {
          await p.getByText("Открыть настоящее окно").click();
          assert(await p.locator("dialog:modal").count());
          await p.locator(".spec-dialog button").click();
        }
      } catch (e) {
        failures.push(name + " " + e.message.slice(0, 110));
        if (failures.length > 12) break;
      }
    }
    console.log(engine, b.version(), entries.length, failures);
    assert.equal(failures.length, 0);
  } finally {
    await b.close();
  }
}
(async () => {
  for (const engine of process.argv.length > 2
    ? process.argv.slice(2)
    : ["chrome", "msedge", "firefox", "webkit"])
    await check(engine);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
