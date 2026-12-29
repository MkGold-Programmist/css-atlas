const { spawn } = require("node:child_process");
const { resolve } = require("node:path");
(async () => {
  const server = await (
    await import("vite")
  ).createServer({ server: { host: "127.0.0.1", port: 5199 } });
  try {
    await server.listen();
    const ATLAS_URL = server.resolvedUrls.local[0];
    for (const suite of ["html", "quests", "lab", "workshop", "special"]) {
      await new Promise((done, fail) => {
        const worker = spawn(
          process.execPath,
          [resolve(__dirname, suite + ".cjs"), process.argv[2] || "chrome"],
          { stdio: "inherit", env: { ...process.env, ATLAS_URL } },
        );
        worker.on("error", fail);
        worker.on("exit", (code) =>
          code === 0 ? done() : fail(Error(suite + " failed")),
        );
      });
    }
  } finally {
    await server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
