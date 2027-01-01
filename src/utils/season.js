// Время года и праздники по календарю устройства. Ничего скачивать не нужно.
export const seasons = {
  winter: "Зима",
  spring: "Весна",
  summer: "Лето",
  autumn: "Осень",
};
const byMonth =
  "winter winter spring spring spring summer summer summer autumn autumn autumn winter".split(
    " ",
  );
export const seasonOf = (date = new Date()) => byMonth[date.getMonth()];
export const wishes = ["auto", ...Object.keys(seasons), "off"];
// Праздник длится несколько дней. Новый — ещё одна строка: имя, начало и конец как ММДД.
const holidays = [
  ["newyear", 1220, 1231],
  ["newyear", 101, 110],
  ["navruz", 320, 325],
];
export function holidayOf(date = new Date()) {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  return holidays.find(([, from, to]) => day >= from && day <= to)?.[0] || "";
}
// Сколько миллисекунд до следующей полуночи: в этот момент сезон мог смениться.
export function untilMidnight(now = new Date()) {
  const next = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    1,
  );
  return next - now;
}
