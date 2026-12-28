import { useApp } from "../../context/AppContext.js";

export function Preview({ html, style, baseStyle = "", title = "Результат" }) {
  const { light } = useApp();
  const safe = (text) => text.replace(/<\/style/gi, "<\\/style");
  const doc = `<!doctype html><html lang="ru"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';img-src data: 'self';base-uri 'none';form-action 'none'"><style>${safe(baseStyle)}</style><style>${safe(style)}</style><body>${html}</body></html>`;
  return (
    <iframe
      sandbox=""
      title={title}
      srcDoc={doc}
      className={light ? "day" : ""}
    />
  );
}
