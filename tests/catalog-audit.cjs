// Run with the Vite development server. Reload between groups to release the detached verification frames.
const pw = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const engine = process.argv[2] || "chrome";
  const b = await (pw[engine] || pw.chromium).launch(
    pw[engine] ? {} : { channel: engine },
  );
  try {
    const p = await b.newPage();
    await p.goto(process.env.ATLAS_URL || "http://127.0.0.1:5173/");
    const length = await p.evaluate(
      async () =>
        (await import("/src/data/catalog.js")).db.filter(
          (a) => a.type === "properties",
        ).length,
    );
    assert(length > 0);
    let total = [0, 0, 0, 0];
    p.on("crash", () => {
      console.log("renderer stopped");
      process.exit(1);
    });
    for (let n = 0; n < length; n += 25) {
      if (n % 100 === 0) await p.reload();
      let stats = await p.evaluate(async (n) => {
        const { db } = await import("/src/data/catalog.js"),
          { optionsFor } = await import("/src/utils/lessonOptions.js"),
          { buildLesson, training } = await import("/src/utils/lesson.js"),
          { verify } = await import("/src/utils/check.js"),
          { tasks } = await import("/src/data/tasks.js"),
          { settingsFor, startRules } = await import("/src/utils/workshop.js"),
          { restore, snapshot, renderExperiment } =
            await import("/src/utils/experiment.js");
        let issues = [],
          count = 0,
          solutions = 0,
          quiz = 0;
        function check(t) {
          if (t.options) {
            quiz++;
            return;
          }
          solutions++;
          const r = verify(t, t.solution);
          if (!r.every((x) => x.ok)) issues.push([t.id, r.find((x) => !x.ok)]);
        }
        if (!n) for (const task of tasks) check(task);
        for (let a of db
          .filter((a) => a.type === "properties")
          .slice(n, n + 25)) {
          for (let v of optionsFor(a).all) {
            try {
              let l = buildLesson(a, v);
              let t = training(l);
              check(t);
              if (t.continuation) check(t.continuation);
              if (!l.supported) continue;
              count++;
              let list = settingsFor(l),
                rules = startRules(l, list),
                raw = new URLSearchParams(
                  snapshot(a, v, { rules }).split("?")[1],
                ).get("lab"),
                r = restore(a, v, raw);
              if (
                !r ||
                list.some(
                  (e) => rules[e.key] && r.rules[e.key] !== rules[e.key],
                )
              )
                issues.push([a.n, v]);
              renderExperiment(l, list, r, r.rules, 3);
            } catch (e) {
              issues.push([a.n, v, e.message]);
            }
          }
        }
        return [count, solutions, quiz, issues.length, issues.slice(0, 10)];
      }, n);
      for (let i = 0; i < 4; i++) total[i] += stats[i];
      if (n % 100 === 0 || stats[3])
        console.log(n, total, JSON.stringify(stats[4]).slice(0, 600));
    }
    console.log({
      examples: total[0],
      solutions: total[1],
      quizzes: total[2],
      issues: total[3],
    });
    assert.equal(total[3], 0);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
