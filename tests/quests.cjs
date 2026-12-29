const pw = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const engine = process.argv[2] || "chrome";
  const browser = await (pw[engine] || pw.chromium).launch(
    pw[engine] ? {} : { channel: engine },
  );
  try {
    const p = await browser.newPage({
        reducedMotion: "reduce",
        viewport: { width: 390, height: 844 },
      }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(8000);
    const root = process.env.ATLAS_URL || "http://127.0.0.1:5173/";
    await p.goto(root);
    await p.waitForSelector("h1");
    const [values, rare, types, total, issues, sample, invalid] =
      await p.evaluate(async () => {
        const { db } = await import("/src/data/catalog.js"),
          { optionsFor } = await import("/src/utils/lessonOptions.js"),
          { valueGames } = await import("/src/utils/valueGames.js"),
          { buildLesson } = await import("/src/utils/lesson.js");
        let ids = new Set(),
          problems = [],
          values = 0,
          types = {},
          rare = 0,
          dup = [];
        for (const a of db.filter((a) => a.type === "properties"))
          for (const v of optionsFor(a).all) {
            try {
              let l = buildLesson(a, v),
                s = valueGames(l);
              if (s.length !== 4) problems.push([a.n, v, "steps"]);
              values++;
              if (!l.supported) rare++;
              for (let t of s) {
                types[t.type] = (types[t.type] || 0) + 1;
                if (
                  !t.prompt ||
                  !t.why ||
                  t.answer == null ||
                  ids.has(t.id) ||
                  (t.options &&
                    (!t.options.includes(t.answer) ||
                      t.options.length !== new Set(t.options).size ||
                      t.options.length < 2 ||
                      t.options.some((x) => !x)))
                )
                  problems.push([a.n, v, t.type, t.options]);
                ids.add(t.id);
                if (
                  t.type === "assemble" &&
                  t.pieces.slice(2, -1).join(" ") !== v
                )
                  dup.push([a.n, v]);
              }
            } catch (e) {
              problems.push([a.n, v, e.message]);
            }
          }
        return [
          values,
          rare,
          types,
          ids.size,
          problems.length,
          problems.slice(0, 6),
          dup.slice(0, 6),
        ];
      });
    assert.equal(issues, 0, JSON.stringify(sample));
    assert.equal(total, values * 4);
    assert.deepEqual(invalid, []);
    console.log(engine, { values, rare, types, total });
    const dialog = p.locator("dialog.quest");
    for (const [name, value] of [
      ["fill-rule", "evenodd"],
      ["-ms-scrollbar-face-color", "coral"],
      ["line-clamp", "2"],
      ["all", "unset"],
      ["border-radius", "12px 36px"],
      ["display", "flex"],
      ["stroke-dasharray", null],
      ["-moz-appearance", null],
    ]) {
      const config = await p.evaluate(
        async ([n, v]) => {
          const { byName } = await import("/src/data/catalog.js"),
            { optionsFor } = await import("/src/utils/lessonOptions.js"),
            { buildLesson } = await import("/src/utils/lesson.js"),
            { valueGames } = await import("/src/utils/valueGames.js");
          const a = byName(n),
            vs = optionsFor(a).all,
            target = vs.includes(v) ? v : vs[0],
            l = buildLesson(a, target);
          return {
            target,
            supported: l.supported,
            steps: [0, 1, 2, 3].map((i) => valueGames(l, i)[i]),
          };
        },
        [name, value],
      );
      await p.goto(
        root +
          "#/article/properties~" +
          name +
          "?preview=" +
          encodeURIComponent(config.target),
      );
      await p.waitForFunction(
        (n) => document.querySelector("h1")?.textContent === n,
        name,
      );
      await p.locator(".lab-game").click();
      await dialog.waitFor();
      for (const [index, step] of config.steps.entries()) {
        if (index) await dialog.getByText("Дальше", { exact: true }).click();
        await dialog.getByText(step.prompt, { exact: true }).first().waitFor();
        assert.ok(
          await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
          name + " " + step.type,
        );
        if (!index && !config.supported)
          await dialog.locator(".quest-model").waitFor();
        if (step.options)
          await dialog
            .locator(".arc-answers button")
            .getByText(step.answer, { exact: true })
            .first()
            .click();
        else {
          if (step.pieces)
            for (const x of step.pieces)
              await dialog
                .locator(".quest-tabs")
                .last()
                .locator("button:enabled")
                .getByText(x, { exact: true })
                .first()
                .click();
          else await dialog.locator(".quest-number").fill(String(step.answer));
          await dialog.getByText("Проверить", { exact: true }).click();
        }
        assert.match(
          await dialog.locator(".arc-answer").innerText(),
          /Верно!/,
          name + " " + index,
        );
      }
      await p.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await p.locator(".quest-actions summary").click();
      await p.locator(".quest-compare button").last().click();
      await p.locator(".quest-compare .quest-figure").waitFor();
    }
    assert.deepEqual(errors, []);
    console.log(engine, "Value games passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
