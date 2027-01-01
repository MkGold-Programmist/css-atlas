const { spawn } = require("node:child_process");
const { resolve } = require("node:path");
(async () => {
  const server = await (
    await import("vite")
  ).createServer({ server: { host: "127.0.0.1", port: 5199 } });
  try {
    await server.listen();
    const ATLAS_URL = server.resolvedUrls.local[0];
    // Наборы не зависят друг от друга, поэтому идут одновременно.
    const results = await Promise.allSettled(
      ["html", "quests", "lab", "workshop", "special", "cards", "study", "atlas4"].map(
        (suite) =>
          new Promise((done, fail) => {
            const worker = spawn(
              process.execPath,
              [resolve(__dirname, suite + ".cjs"), process.argv[2] || "chrome"],
              { stdio: "inherit", env: { ...process.env, ATLAS_URL } },
            );
            worker.on("error", fail);
            worker.on("exit", (code) =>
              code === 0 ? done() : fail(Error(suite + " failed")),
            );
          }),
      ),
    );
    const failed = results.filter((r) => r.status === "rejected");
    if (failed.length) throw Error(failed.map((r) => r.reason.message).join());
  } finally {
    await server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
