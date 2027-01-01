import { resolveAssets } from "../../utils/assets.js";
export const tagBase =
  "body{margin:0;padding:18px;background:#faf7ff;color:#241946;font:17px/1.45 Arial,sans-serif}*{box-sizing:border-box}";
// Неподвижный просмотр без скриптов. Для списков и карточек.
export function Mini({ html, style = "", title = "Пример" }) {
  return (
    <iframe
      className="mini"
      sandbox=""
      loading="lazy"
      tabIndex={-1}
      title={title}
      srcDoc={
        '<!doctype html><html lang="ru"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\';img-src data:;media-src data:"><style>' +
        tagBase +
        "body{min-height:100vh;display:grid;place-content:center}" +
        resolveAssets(style).replace(/<\/style/gi, "") +
        "</style><body><div>" +
        resolveAssets(html) +
        "</div>"
      }
    />
  );
}
