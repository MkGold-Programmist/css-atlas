import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import {
  copyFileSync,
  readdirSync,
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
            /\/src\/data\/(rareHelp|rareProperties|edgeHelp|legacy|observations|contextHelp|keywordHelp|specialValues|valueEffects|lessonHelp)\.js$/.test(
              id,
            )
          )
            return "value-help";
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
        const files = readdirSync("dist/assets").map((f) => "./assets/" + f);
        const version = createHash("sha1")
          .update(files.join())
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
