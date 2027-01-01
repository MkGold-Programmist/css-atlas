// Версия 7: витрина, робот, рентген, телефон.
const pw = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const engine = process.argv[2] || "chrome";
  const browser = await (pw[engine] || pw.chromium).launch(
    pw[engine] ? {} : { channel: engine },
  );
  const root = process.env.ATLAS_URL || "http://127.0.0.1:5173/";
  const errors = [];
  const open = async (store = {}, options = {}) => {
    const context = await browser.newContext({
      viewport: { width: 1300, height: 900 },
      ...options,
    });
    const p = await context.newPage();
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push(p.url().slice(0, 90) + " " + e));
    await p.addInitScript(
      (data) => {
        if (window !== top || localStorage.ready) return;
        localStorage.ready = 1;
        for (const k in data) localStorage[k] = JSON.stringify(data[k]);
      },
      { "atlas-buddy": { hidden: true }, "atlas-season": "off", ...store },
    );
    p.go = async (hash, wait) => {
      await p.goto(root + "#/" + hash);
      await p.waitForSelector(wait);
    };
    p.stored = (k) =>
      p.evaluate((k) => JSON.parse(localStorage[k] ?? "null"), k);
    return p;
  };
  const quiet = {
    met: true,
    day: Math.floor(Date.now() / 864e5) + 9,
    seen: {},
  };
  try {
    const p = await open();
    await p.go("showcase", ".show-card");
    // Каждый файл витрины цел: код без внешних адресов и скриптов, ручки меняют настоящие значения.
    const report = await p.evaluate(async () => {
      const m = await import("/src/data/showcase.js");
      const bad = [];
      for (const x of m.showcase) {
        const text = x.css + x.html;
        if (
          /<script|javascript:|@import|https?:\/\/(?!www\.w3\.org)/.test(text)
        )
          bad.push(x.id + ": чужой адрес или скрипт");
        if (!x.text || !x.cat || !x.html) bad.push(x.id + ": нет описания");
        if (m.ingredients(x).length < 5) bad.push(x.id + ": пустой CSS");
        for (const k of x.tune) {
          if (k.color && !/^#[\da-f]{6}$/i.test(k.start))
            bad.push(x.id + " " + k.name + " " + k.start);
          if (!k.color && !(k.start >= k.min && k.start <= k.max))
            bad.push(x.id + " " + k.name + " вне границ");
          const next = k.color ? "#123456" : k.max;
          if (
            !m
              .tuned(x, { [k.name]: next })
              .includes(k.name + ": " + next + (k.unit || "") + ";")
          )
            bad.push(x.id + " " + k.name + " не меняется");
        }
      }
      return [m.showcase.length, bad];
    });
    assert.ok(report[0] >= 45);
    assert.deepEqual(report[1], []);
    assert.equal(await p.locator(".show-card").count(), report[0]);
    // Работают только те примеры, что рядом с экраном.
    await p.waitForSelector(".live.ready");
    const alive = () => p.locator(".live iframe").count();
    assert.ok((await alive()) < 16, "слишком много живых рамок");
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(700);
    assert.ok((await alive()) < 16);
    // Раздел и поиск попадают в адрес.
    await p.getByRole("button", { name: /^Меню/ }).click();
    await p.waitForFunction(
      () => document.querySelectorAll(".show-card").length < 8,
    );
    assert.ok(decodeURIComponent(p.url()).includes("cat=Меню"));
    await p.getByLabel("Найти элемент").fill("такого нет");
    await p.getByText("Такого пока нет").waitFor();

    // Страница элемента: настройка меняет и пример, и код.
    await p.go("showcase/beam", ".show-item .live.ready");
    await p.locator('.knobs input[type="color"]').fill("#00ff88");
    await p.waitForFunction(() =>
      document.querySelector(".show-code pre").textContent.includes("#00ff88"),
    );
    assert.ok(
      (await p.locator(".show-item iframe").getAttribute("srcdoc")).includes(
        "--glow: #00ff88;",
      ),
    );
    await p.getByRole("button", { name: "Как было" }).click();
    await p.getByRole("button", { name: "Случайные цвета" }).click();
    assert.ok(
      !(await p.locator(".show-code pre").innerText()).includes("#ffb224"),
    );
    await p.getByLabel("На весь экран").click();
    assert.equal(
      await p.locator(".show-view").evaluate((e) => e.offsetHeight),
      900,
    );
    await p.keyboard.press("Escape");
    await p.waitForSelector(".show-view:not(.full)");
    await p.getByRole("button", { name: "В песочницу" }).click();
    await p.waitForSelector(".ide .cm-content");
    await p.locator(".cm-content", { hasText: "beam" }).first().waitFor();

    // «Вживую» на страницах свойства и тега.
    for (const hash of [
      "article/properties~display",
      "article/properties~animation",
      "tag/input",
      "tag/button",
    ]) {
      await p.go(hash, ".related .show-card");
      assert.equal(await p.locator(".related .show-card").count(), 3, hash);
    }

    // Робот летит по экскурсии и показывает рукой.
    const r = await open({ "atlas-buddy": quiet });
    await r.go("showcase", ".buddy-face .robot");
    const ask = async (text) => {
      await r.getByLabel("Позвать помощника").click();
      await r.locator(".buddy-panel").getByText(text).click();
    };
    const place = () =>
      r.locator(".tour-robot").evaluate((e) => {
        const b = e.getBoundingClientRect();
        return [b.left, b.top];
      });
    const home = await r.locator(".buddy-face").boundingBox();
    const start = [home.x, home.y];
    await ask("Показать, что на этой странице");
    await r.waitForSelector(".tour-robot .robot.point");
    await r.waitForTimeout(1500);
    const there = await place();
    assert.ok(
      Math.hypot(there[0] - start[0], there[1] - start[1]) > 120,
      "робот стоит на месте",
    );
    await r.keyboard.press("Escape");
    // Рентген: ссылка под слоем не срабатывает, видно тег и свойства.
    await ask("Рентген");
    await r.waitForSelector(".xray-card");
    const link = await r.locator("header .brand").boundingBox();
    await r.mouse.click(link.x + 60, link.y + 10);
    await r.locator(".xray-card h2 code", { hasText: "<a>" }).waitFor();
    await r.locator(".xray-card dt", { hasText: "display" }).waitFor();
    assert.ok(r.url().includes("showcase"));
    await r.getByRole("button", { name: "Что снаружи" }).click();
    await r.locator(".xray-card h2 code", { hasText: "<div>" }).waitFor();
    await r.keyboard.press("Escape");
    await r.waitForSelector(".xray", { state: "detached" });
    // Взяли и бросили влево: долетел, запомнил угол, панель при этом не открылась.
    await r.waitForSelector(".buddy:not(.busy) .buddy-face");
    const face = await r.locator(".buddy-face").boundingBox();
    await r.mouse.move(face.x + 50, face.y + 60);
    await r.mouse.down();
    await r.mouse.move(600, 400, { steps: 6 });
    await r.mouse.move(200, 500, { steps: 6 });
    await r.waitForTimeout(300);
    await r.mouse.up();
    await r.waitForSelector(".buddy.left");
    await r.waitForFunction(
      () => document.querySelector(".buddy-face").style.translate === "",
    );
    assert.equal(await r.locator(".buddy-panel").count(), 0);
    assert.equal((await r.stored("atlas-buddy")).left, true);
    assert.ok((await r.locator(".buddy-face").boundingBox()).x < 60);

    // Телефон: все разделы в листе снизу.
    const m = await open(
      { "atlas-buddy": quiet },
      { viewport: { width: 390, height: 800 }, hasTouch: true },
    );
    await m.go("", "header nav");
    await m.getByRole("button", { name: "Ещё", exact: true }).click();
    const links = await m
      .locator(".more-grid a")
      .evaluateAll((list) => list.map((a) => a.getAttribute("href")));
    assert.ok(links.length >= 11);
    await m.keyboard.press("Escape");
    await m.waitForSelector(".more-sheet", { state: "detached" });
    for (const href of links) {
      await m.go(href.slice(2), ".page h1, .hero h1");
      assert.notEqual(
        await m.locator("h1").first().innerText(),
        "Страница не найдена",
        href,
      );
    }
    // Шапка прячется при прокрутке вниз и возвращается при прокрутке вверх.
    await m.go("html", ".html-page");
    const top = () =>
      m
        .locator("#root > header")
        .evaluate((e) => e.getBoundingClientRect().top);
    await m.evaluate(() => scrollTo(0, 900));
    await m.waitForTimeout(600);
    assert.ok((await top()) < -40, "шапка не ушла");
    await m.evaluate(() => scrollTo(0, 800));
    await m.waitForTimeout(600);
    assert.equal(await top(), 0);
    // Меню оформления помещается на экран.
    await m.getByLabel("Сменить тему").click();
    await m.waitForTimeout(500);
    const menu = await m.locator(".theme-menu").boundingBox();
    assert.ok(menu.x === 0 && menu.width === 390 && menu.y > 0);
    await m.keyboard.press("Escape");

    // Песочница на телефоне: один файл, знаки, просмотр на весь экран.
    await m.go("play", ".ide.phone .cm-content");
    assert.equal(await m.locator(".ide .cm-content").count(), 1);
    await m.getByRole("button", { name: "style.css" }).click();
    await m.getByLabel("Код CSS").fill(".a");
    await m.getByLabel("Код CSS").press("End");
    for (const key of ["{", "}"])
      await m
        .locator(".code-keys")
        .getByRole("button", { name: key, exact: true })
        .click();
    await m.waitForFunction(() =>
      document.querySelector(".ide .cm-content").textContent.includes(".a{}"),
    );
    const size = (sel) => m.locator(sel).evaluate((e) => e.offsetHeight);
    const before = await size(".ide-stage");
    await m.locator(".ide").getByRole("button", { name: "Результат" }).click();
    assert.ok((await size(".ide-stage")) > before * 1.5);
    await m.getByLabel("Показать без CSS").waitFor();
    await m.getByRole("button", { name: "index.html" }).click();
    await m.getByLabel("Код HTML").waitFor();
    await m.getByLabel("Готовые блоки").click();
    await m.locator(".ide-side .side-item").first().waitFor();
    await m.locator(".ide-side").getByLabel("Закрыть").click();
    assert.equal(await m.locator(".ide-side").count(), 0);

    // Ничего не вылезает за край.
    for (const width of [320, 360, 390, 820, 1024]) {
      const small = await open(
        { "atlas-buddy": quiet },
        { viewport: { width, height: 780 } },
      );
      for (const hash of [
        "",
        "showcase",
        "showcase/page-cafe",
        "showcase/holo",
        "play",
        "tag/input",
        "article/properties~display",
      ]) {
        await small.go(hash, ".page h1, .hero h1");
        await small.waitForTimeout(250);
        const over = await small.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.ok(over <= 0, width + "px " + hash + " шире экрана на " + over);
      }
      await small.context().close();
    }
    // Просьба уменьшить движение: робот на месте, но не анимируется.
    const still = await open(
      { "atlas-buddy": quiet },
      { reducedMotion: "reduce" },
    );
    await still.go("goals", ".buddy-face .robot");
    const pose = () =>
      still
        .locator('.buddy-face [data-part="whole"]')
        .getAttribute("transform");
    const first = await pose();
    await still.waitForTimeout(500);
    assert.ok(first);
    assert.equal(await pose(), first);

    assert.deepEqual(errors, []);
    console.log("atlas7 ok");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
