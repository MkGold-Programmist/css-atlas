import { resolveAssets } from "./assets.js";

const indent = (text, by) =>
  text
    .trim()
    .split("\n")
    .map((line) => (line.trim() ? " ".repeat(by) + line : ""))
    .join("\n");
// Собирает один готовый файл: CSS внутри <style>, разметка внутри <body>.
export function fullPage(css, html) {
  const style = css.trim()
    ? "  <style>\n" + indent(css, 4) + "\n  </style>\n"
    : "";
  if (/<html[\s>]/i.test(html))
    return /<\/head>/i.test(html)
      ? html.replace(/[ \t]*<\/head>/i, () => style + "</head>")
      : style + html;
  // Внутри pre и textarea пробелы видны, поэтому такую разметку не сдвигаем.
  const body = /<(pre|textarea|xmp)[\s>]/i.test(html)
    ? html.trim()
    : indent(html, 2);
  return (
    '<!doctype html>\n<html lang="ru">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Моя страница</title>\n' +
    style +
    "</head>\n<body>\n" +
    body +
    "\n</body>\n</html>\n"
  );
}
export function download(css, html) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([resolveAssets(fullPage(css, html))], { type: "text/html" }),
  );
  link.download = "my-page.html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export const usesAssets = (css, html) =>
  resolveAssets(html) !== html || resolveAssets(css) !== css;
