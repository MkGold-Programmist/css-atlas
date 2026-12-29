export const stageStyle = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  font-family: system-ui, sans-serif;
  color: #d3caee;
  background: radial-gradient(circle, #b0abfc30 1px, transparent 1px) center/18px 18px, radial-gradient(ellipse at 45% 0, #302950, #171629 85%);
}`;

export function defaults(recipe) {
  return Object.fromEntries([
    ["tone", recipe.color],
    ...(recipe.en
      ? Object.entries({
          direction: "normal",
          ease: "ease-in-out",
          repeat: "infinite",
          trigger: "",
        })
      : []),
    ...Object.entries(recipe.controls).map(([id, c]) => [id, c.initial]),
  ]);
}

export function renderRecipe(recipe, values = defaults(recipe)) {
  const tokens = { tone: values.tone };
  for (const [id, control] of Object.entries(recipe.controls)) {
    tokens[id] = values[id] + control.unit;
  }
  const variables = Object.entries(tokens)
    .map(([id, v]) => "  --" + id + ": " + v + ";")
    .join("\n");
  return {
    html: recipe.html.replace(/{{(\w+)}}/g, (_, id) => tokens[id]),
    css: recipe.css
      .replace(/{{(\w+)}}/g, (_, id) => values[id])
      .replace("{", "{\n" + variables + "\n"),
  };
}
export function downloadExample({ html, css }, name, scene = stageStyle) {
  const source =
    '<!doctype html>\n<html lang="ru">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>CSS Atlas · ' +
    name +
    "</title>\n<style>\n" +
    scene +
    "\n" +
    css +
    "\n</style>\n<body>\n" +
    html +
    "\n</body>\n</html>";
  const url = URL.createObjectURL(
    new Blob([source], { type: "text/html;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "atlas-" + name + ".html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
