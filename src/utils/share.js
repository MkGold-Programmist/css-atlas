// Страница, работы, дуэль и уровень помещаются прямо в ссылку: данные сжимаются и записываются буквами.
// Сервер не нужен.
const limit = 300000;
const pump = (bytes, stream) =>
  new Response(new Blob([bytes]).stream().pipeThrough(stream));
export async function pack(data) {
  const bytes = new Uint8Array(
    await pump(
      new TextEncoder().encode(JSON.stringify(data)),
      new CompressionStream("deflate-raw"),
    ).arrayBuffer(),
  );
  let text = "";
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
// Чужим данным не верим: fits проверяет, что внутри именно то, что мы ждём.
export async function unpack(code, fits = isFiles) {
  const raw = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
  const reader = pump(
    Uint8Array.from(raw, (c) => c.charCodeAt(0)),
    new DecompressionStream("deflate-raw"),
  ).body.getReader();
  const parts = [];
  let size = 0;
  // Чужая ссылка не должна развернуться в гигабайты.
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      reader.cancel();
      throw Error("too long");
    }
    parts.push(value);
  }
  const data = JSON.parse(await new Blob(parts).text());
  if (!fits(data)) throw Error("wrong");
  return data;
}
export const isText = (x, max = 20000) =>
  typeof x === "string" && x.length <= max;
export const isFiles = (x) =>
  Array.isArray(x) && x.length === 3 && x.every((t) => isText(t, limit));
// Полный адрес страницы сайта с этим кодом.
export const linkTo = (hash) => location.href.split("#")[0] + hash;
