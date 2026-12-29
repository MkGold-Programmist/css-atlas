import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { copyFileSync } from "node:fs";
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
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
      },
    },
  ],
});
