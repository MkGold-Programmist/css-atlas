const { spawn } = require("node:child_process");
const { resolve } = require("node:path");
const { cpus } = require("node:os");
(async () => {
  const server = await (
    await import("vite")
  ).createServer({ server: { host: "127.0.0.1", port: 5199 } });
  try {
    await server.listen();
    const ATLAS_URL = server.resolvedUrls.local[0];
    // Наборы не зависят друг от друга, поэтому идут одновременно: по одному на ядро процессора.
    const waiting =
      "html quests lab workshop special cards study atlas4 atlas5 atlas6 atlas7".split(" ");
    const failed = [];
    const run = (suite) =>
      new Promise((done) => {
        const worker = spawn(
          process.execPath,
          [resolve(__dirname, suite + ".cjs"), process.argv[2] || "chrome"],
          { stdio: "inherit", env: { ...process.env, ATLAS_URL } },
        );
        const end = (bad) => {
          if (bad) failed.push(suite + " failed");
          done();
        };
        worker.on("error", () => end(true));
        worker.on("exit", (code) => end(code !== 0));
      });
    const lane = async () => {
      while (waiting.length) await run(waiting.shift());
    };
    const lanes = Math.min(5, Math.max(2, cpus().length));
    await Promise.all(Array.from({ length: lanes }, lane));
    if (failed.length) throw Error(failed.join());
  } finally {
    await server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
