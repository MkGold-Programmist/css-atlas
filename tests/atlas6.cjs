// Версия 6: карта, проекты, язык, игры, дуэль, уровни учеников, учитель, проектор.
const pw = require("playwright-core"),
  assert = require("node:assert/strict"),
  { readdirSync, readFileSync } = require("node:fs"),
  { join, resolve } = require("node:path");
const src = resolve(__dirname, "../src");
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? walk(join(dir, f.name)) : [join(dir, f.name)],
  );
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
  // Ссылку берём из кнопки «открыть»: она та же, что копируется.
  const linkOf = async (p, name) => {
    const a = p.getByRole("link", { name });
    await p.waitForFunction(
      (el) => el.getAttribute("href")?.length > 20,
      await a.elementHandle(),
    );
    return (await a.getAttribute("href")).slice(2);
  };
  try {
    const p = await open();

    // Каждая фраза в tr("…") есть в таджикском словаре, а десять тегов переведены без пропусков.
    await p.go("learn", ".sea");
    const phrases = new Set(
      walk(src).flatMap((f) =>
        [...readFileSync(f, "utf8").matchAll(/\btr\(\s*"([^"]+)",?\s*\)/g)].map(
          (m) => m[1],
        ),
      ),
    );
    assert.ok(phrases.size > 80);
    const gaps = await p.evaluate(
      async (list) => {
        const { ui, tags } = await import("/src/data/tg.js");
        const { tags: all } = await import("/src/data/htmlTags.js");
        const { tagGuide } = await import("/src/data/tagGuide.js");
        const bad = list.filter((x) => !ui[x]);
        for (const n of "h1 p a img ul li div button input form".split(" ")) {
          const t = all.find((t) => t.n === n),
            g = tagGuide[n],
            own = tags[n];
          if (
            !own?.desc ||
            !own.text ||
            !own.like ||
            (t.bad && !own.why) ||
            (g.not && !own.not) ||
            (own.attrs || []).length !== t.attrs.length ||
            ["use", "ex", "tries"].some((k) => own[k].length !== g[k].length)
          )
            bad.push("<" + n + ">");
        }
        return bad;
      },
      [...phrases],
    );
    assert.deepEqual(gaps, [], "нет перевода");

    // Карта: восемнадцать шагов, все ссылки ведут на живые страницы.
    assert.equal(await p.locator(".stop").count(), 18);
    const urls = await p.evaluate(async () =>
      (await import("/src/data/path.js")).road.map((s) => s.url.slice(2)),
    );
    for (const url of urls) {
      await p.go(url, ".page h1");
      assert.notEqual(
        await p.locator(".page h1").first().innerText(),
        "Страница не найдена",
        url,
      );
    }
    // Решили задание, и карта это видит.
    await p.go("task/html-hello", ".challenge .cm-content");
    await p.getByRole("heading", { name: "Первые слова" }).waitFor();
    await p.locator(".cm-content").fill("<h1>Привет, мир!</h1><p>Я учусь</p>");
    await p.getByText("Всё сошлось!").waitFor();
    await p.go("learn", ".stop.done");
    assert.equal(await p.locator(".stop.done").count(), 1);
    assert.equal(await p.locator(".thing.done").count(), 1);

    // Проекты: в начале не готовы, с ответом готовы, каждый пункт проверяется отдельно.
    const verdicts = await p.evaluate(async () => {
      const { projects, startFiles } = await import("/src/data/projects.js");
      const { checkProject } = await import("/src/utils/project.js");
      return projects.map((x) => {
        const base = startFiles(x);
        const full = [x.answer.css || x.css, x.answer.html || x.html, base[2]];
        return [x.id, checkProject(x, base), checkProject(x, full)].map((r) =>
          Array.isArray(r) ? r.map((c) => c.ok) : r,
        );
      });
    });
    for (const [id, start, full] of verdicts) {
      assert.ok(full.every(Boolean), id + " " + full);
      assert.ok(start.filter(Boolean).length <= 1, id + " " + start);
    }
    await p.go("project/card", ".project-list");
    await p.getByText("Напишите своё имя в h1").click();
    await p.getByText("Главный заголовок на странице один").waitFor();
    const card = await p.evaluate(
      async () =>
        (await import("/src/data/projects.js")).projectById("card").answer.html,
    );
    await p.locator(".cm-content").fill(card);
    await p.getByText("+100 XP").waitFor();
    assert.deepEqual(await p.stored("atlas-works"), ["card"]);

    // Работы открываются у гостя по ссылке, даже если у него пусто.
    await p.go("works", ".works-share");
    await p.getByLabel("Ваше имя").fill("Алия");
    await p.waitForTimeout(400);
    const works = await linkOf(p, "Посмотреть как гость");
    const guest = await open();
    await guest.go(works, ".work iframe");
    assert.equal(await guest.locator("h1").innerText(), "Алия");
    await guest
      .frameLocator(".work iframe")
      .getByText("Пеку лепёшки")
      .waitFor();
    await guest.go("works?code=сломано", ".notice");

    // Найди ошибку: верный и неверный ответ.
    await p.go("games?play=bug", ".game-start");
    const bugs = await p.evaluate(
      async () => (await import("/src/data/bugs.js")).bugs,
    );
    for (const b of bugs) {
      assert.ok(b.lines[b.bad], "строка " + b.id);
      assert.notEqual(b.lines[b.bad], b.good);
    }
    await p.getByRole("button", { name: "Начать" }).click();
    const current = async () => {
      const text = await p.locator(".hunt-code li button code").allInnerTexts();
      return bugs.find(
        (b) =>
          b.lines.every((l, i) => l.trim() === text[i]?.trim()) &&
          b.lines.length === text.length,
      );
    };
    let bug = await current();
    await p.locator(".hunt-code li button").nth(bug.bad).click();
    await p.locator(".hunt-why .good").waitFor();
    assert.equal(await p.locator(".blitz-bar strong").innerText(), "1");
    // Пока читаем объяснение, часы стоят.
    const clock = () =>
      p.locator(".blitz-bar progress").evaluate((e) => e.value);
    const t0 = await clock();
    await p.waitForTimeout(1500);
    assert.equal(await clock(), t0);
    await p.getByRole("button", { name: "Дальше" }).click();
    bug = await current();
    const before = await clock();
    await p
      .locator(".hunt-code li button")
      .nth(bug.bad ? 0 : 1)
      .click();
    await p.locator(".hunt-why .bad").waitFor();
    assert.ok((await clock()) <= before - 4);

    // Собери селектор: все уровни решаются своими плитками, а лишние плитки не подходят.
    await p.go("games?play=selector", ".selector-game");
    const levels = await p.evaluate(
      async () => (await import("/src/data/selectors.js")).selectorLevels,
    );
    for (const [i, x] of levels.entries()) {
      await p.locator("h2", { hasText: i + 1 + ". " + x.title }).waitFor();
      for (const part of x.parts) {
        const name = part === " " ? "пробел" : part.trim();
        await p
          .locator(".tiles")
          .getByRole("button", { name, exact: true })
          .click();
      }
      await p.locator(".selector-line.right").waitFor({ timeout: 3000 });
      await p.getByRole("button", { name: /Дальше|К началу/ }).click();
    }
    assert.equal((await p.stored("atlas-selectors")).length, levels.length);

    // Дуэль: вызов, ответ, общий счёт.
    const fight = async (page, wrong) => {
      await page.waitForSelector(".duel-round");
      const cards = await page.evaluate(async () =>
        (await import("/src/data/deck.js")).decks.all[1].map((c) => [
          c.face,
          c.desc,
        ]),
      );
      const q = new Set();
      for (let i = 0; i < 10; i++) {
        await page.getByText(i + 1 + " / 10", { exact: true }).waitFor();
        const faces = await page.locator(".choices code").allInnerTexts();
        q.add(faces.join());
        const words = page.locator(".flash .words");
        let at = 0;
        if (await words.count()) {
          const desc = await words.innerText();
          at = faces.findIndex((f) =>
            cards.some((c) => c[0] === f && c[1] === desc),
          );
        }
        await page
          .locator(".choices button")
          .nth(wrong ? (at + 1) % 4 : at)
          .click();
      }
      await page.waitForSelector(".duel-end");
      return [...q];
    };
    const duelLink = (page) =>
      page.evaluate(async () => {
        await new Promise((r) => setTimeout(r, 500));
        let text;
        navigator.clipboard.writeText = async (t) => {
          text = t;
        };
        [...document.querySelectorAll(".duel-end button")]
          .find((b) => /ссылк/i.test(b.textContent))
          .click();
        return text.split("#/")[1];
      });
    await p.go("games?play=duel", ".game-start form, form.game-start");
    await p.getByLabel("Ваше имя").fill("Алия");
    await p.getByRole("button", { name: "CSS", exact: true }).click();
    await p.getByRole("button", { name: "Начать" }).click();
    const mine = await fight(p, false);
    await p.getByText("Верных ответов: 10 из 10").waitFor();
    const challenge = await duelLink(p);
    await guest.go(challenge, "form.game-start");
    await guest.getByText("Алия вызывает вас на дуэль").waitFor();
    await guest.getByLabel("Ваше имя").fill("Рустам");
    await guest.getByRole("button", { name: "Принять вызов" }).click();
    assert.deepEqual(await fight(guest, true), mine, "вопросы одинаковые");
    await guest.getByText("Победа: Алия").waitFor();
    await p.go(await duelLink(guest), ".duel-end");
    assert.deepEqual(await p.locator(".duel-end ol b").allInnerTexts(), [
      "Алия",
      "Рустам",
    ]);
    await guest.go("games?duel=abc", ".notice");

    // Уровень ученика: придумали, отправили, друг решил. Опасная разметка не проходит.
    await p.go("play?mode=match&make=1", ".maker");
    await p.getByLabel("Название уровня").fill("Зелёный привет");
    await p.getByRole("button", { name: "HTML", exact: true }).click();
    await p
      .locator(".cm-content")
      .fill(
        '<div class="box">Салом!</div><script>top.hacked=1</script><img src=x onerror="top.hacked=1">',
      );
    await p.waitForTimeout(500);
    const own = await linkOf(p, "Сыграть самому");
    await guest.go(own, ".match");
    await guest
      .locator(".match-head h2", { hasText: "Зелёный привет" })
      .waitFor();
    assert.ok(
      !(await guest.locator(".match-help pre").innerText()).includes("script"),
    );
    await guest
      .locator(".cm-content")
      .fill(
        ".box{padding:20px;border-radius:20px;background:#2aa884;color:white}",
      );
    await guest.getByText("Точное совпадение!").waitFor();
    assert.equal(await guest.evaluate(() => window.hacked), undefined);
    await guest.go("play?mode=match", ".own-levels .chip");

    // Учитель: подборка, порядок, страница ученика.
    await p.go("teacher", ".teacher");
    await p
      .locator(".teacher-shelf li button", { hasText: "Первые слова" })
      .click();
    await p
      .locator(".teacher-shelf li button", { hasText: "Список покупок" })
      .click();
    await p.getByRole("button", { name: "Проекты" }).click();
    await p.locator(".teacher-shelf li button", { hasText: "Визитка" }).click();
    await p.getByLabel("Название").fill("Урок 1 & ещё");
    await p.getByLabel("Что сказать ученикам").fill("До пятницы");
    await p.getByLabel("Выше: Визитка").click();
    const set = await linkOf(p, "Открыть как ученик");
    await guest.go(set, ".task-set");
    assert.equal(await guest.locator("h1").innerText(), "Урок 1 & ещё");
    assert.deepEqual(
      await guest.locator(".task-set li strong").allInnerTexts(),
      ["Первые слова", "Визитка", "Список покупок"],
    );
    await p.go(set, ".task-set");
    await p.getByText("2 из 3").waitFor();
    await guest.go("learn", ".from-teacher");
    await guest.go("set?tasks=nope", "h1");
    await guest.getByText("Подборка пуста").waitFor();

    // Проектор: крупнее, без погоды и помощника, и ничего не вылезает.
    const show = await open({ "atlas-buddy": {}, "atlas-season": "winter" });
    await show.go("learn", ".weather");
    await show.waitForSelector(".buddy");
    await show.getByLabel("Сменить тему").click();
    await show.getByRole("button", { name: "Режим проектора" }).click();
    await show.waitForSelector(".weather", { state: "detached" });
    assert.equal(await show.locator(".buddy").count(), 0);
    assert.ok(
      (await show.evaluate(() =>
        parseFloat(getComputedStyle(document.documentElement).fontSize),
      )) > 20,
    );
    const fits = async (page, pages, what) => {
      for (const hash of pages) {
        await page.go(hash, ".page h1, .hero h1");
        await page.waitForTimeout(250);
        const over = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.ok(over <= 0, what + " " + hash + " шире экрана на " + over);
      }
    };
    const pages = [
      "",
      "learn",
      "html",
      "tag/a",
      "article/properties~display",
      "play",
      "play?mode=match",
      "project/city",
      "games",
      "games?play=selector",
      "games?play=bug",
      "teacher",
      "works",
      set,
    ];
    await fits(show, pages, "проектор");
    for (const width of [320, 390, 820]) {
      const small = await open(
        { "atlas-lang": "tg" },
        { viewport: { width, height: 800 } },
      );
      await fits(small, pages, width + "px");
      await small.context().close();
    }

    // Таджикский: переключение без перезагрузки, сохраняется, русский возвращается.
    await p.go("tag/h1", ".tag-page");
    await p.getByLabel("Сменить тему").click();
    await p.getByRole("button", { name: "Тоҷикӣ" }).first().click();
    await p.locator("nav", { hasText: "Омӯзиш" }).first().waitFor();
    await p.getByText("Сарлавҳаи асосии саҳифа").first().waitFor();
    await p.reload();
    await p.getByText("Сарлавҳаи асосии саҳифа").first().waitFor();
    await p.locator("footer").getByRole("button", { name: "Русский" }).click();
    await p.getByText("Главный заголовок страницы").first().waitFor();
    assert.equal(await p.stored("atlas-lang"), "ru");

    assert.deepEqual(errors, []);
    console.log("atlas6 ok");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
