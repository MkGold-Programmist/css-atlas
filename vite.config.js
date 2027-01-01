import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import {
  copyFileSync,
  readdirSync,
  rmSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Библиотеки меняются редко: отдельный файл остаётся в кеше после обновлений сайта.
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id))
            return "react";
          if (
            /\/src\/data\/(collection|combinations|tasks|specialLessons)\.js$/.test(
              id,
            )
          )
            return "practice-data";
          if (id.includes("/src/data/reference.js")) return "reference";
          if (
            /\/src\/data\/(rareHelp|edgeHelp|observations|contextHelp|keywordHelp|specialValues|valueEffects|lessonHelp)\.js$/.test(
              id,
            )
          )
            return "value-help";
          // Общие части каталога не должны тянуть за собой длинные объяснения значений.
          if (
            /\/src\/data\/(catalog|examples|descriptions|legacy|rareProperties|lessonValues|grammar|companions|browse|guide|explanations)\.js$/.test(
              id,
            ) ||
            /\/src\/utils\/(lessonOptions|routes)\.js$/.test(id)
          )
            return "catalog";
          if (
            id.includes("/node_modules/@lezer/") ||
            id.includes("/node_modules/@codemirror/state/") ||
            id.includes("/node_modules/@codemirror/view/")
          )
            return "editor-core";
        },
      },
    },
  },
  plugins: [
    react(),
    {
      name: "legacy-links",
      apply: "build",
      closeBundle() {
        for (const name of ["article", "saved", "learn", "play"])
          copyFileSync("dist/index.html", "dist/" + name + ".html");
        // Все части сайта попадают в кеш сразу, поэтому без интернета открывается любая страница.
        const files = [
          ...readdirSync("dist/assets").map((f) => "./assets/" + f),
          ...readdirSync("dist")
            .filter((f) => f.endsWith(".woff2"))
            .map((f) => "./" + f),
        ];
        // Прежние фоны сайту не нужны. Если они ещё лежат в public, в сборку их не берём.
        for (const old of ["dusk.png", "dusk.webp", "stack.webp", "dawn.svg", "tide.svg"])
          rmSync("dist/" + old, { force: true });
        // Любая правка файла из public тоже меняет номер версии.
        const hash = createHash("sha1").update(files.join());
        for (const f of readdirSync("dist", { withFileTypes: true }))
          if (f.isFile()) hash.update(readFileSync("dist/" + f.name));
        const version = hash
          .digest("hex")
          .slice(0, 8);
        writeFileSync(
          "dist/sw.js",
          readFileSync("dist/sw.js", "utf8")
            .replace(
              "const FILES = [];",
              "const FILES = " + JSON.stringify(files) + ";",
            )
            .replace("atlas-dev", "atlas-" + version),
        );
      },
    },
  ],
});
