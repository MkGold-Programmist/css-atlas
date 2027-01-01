// Любая часть сайта может попросить помощника отозваться. Если он спрятан, ничего не случится.
// mood: hi, joy, think, wow. actions: [[надпись, ссылка или функция]].
export const say = (detail) =>
  dispatchEvent(new CustomEvent("atlas-buddy", { detail }));
