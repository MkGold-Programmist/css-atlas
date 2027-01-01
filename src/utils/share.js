// Вся страница помещается в ссылку: код сжимается и записывается буквами. Сервер не нужен.
const limit = 300000;
const pump = (bytes, stream) =>
  new Response(new Blob([bytes]).stream().pipeThrough(stream));
export async function pack(files) {
  const bytes = new Uint8Array(
    await pump(
      new TextEncoder().encode(JSON.stringify(files)),
      new CompressionStream("deflate-raw"),
    ).arrayBuffer(),
  );
  let text = "";
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function unpack(code) {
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
  const files = JSON.parse(await new Blob(parts).text());
  if (
    !Array.isArray(files) ||
    files.length !== 3 ||
    files.some((x) => typeof x !== "string")
  )
    throw Error("wrong");
  return files;
}
