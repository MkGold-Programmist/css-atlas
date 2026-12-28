export const articleURL = (a) => "#/article/" + encodeURIComponent(a.id);
export const taskURL = (t) => "#/task/" + encodeURIComponent(t.id);
export function route() {
  const [path, query = ""] = location.hash.slice(2).split("?");
  const [page, id = ""] = path.split("/");
  try {
    return { page, id: decodeURIComponent(id), query };
  } catch {
    return { page: "404" };
  }
}
export function restoreLegacyUrl() {
  if (!location.hash) {
    const page = location.pathname.split("/").pop().split(".")[0];
    const query = new URLSearchParams(location.search);
    const url =
      page === "article"
        ? "article/" + encodeURIComponent(query.get("id"))
        : ["learn", "saved", "play"].includes(page)
          ? page
          : "" + location.search;
    history.replaceState(null, "", "./#/" + url);
  }
}
