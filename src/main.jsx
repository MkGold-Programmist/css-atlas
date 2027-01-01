import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { restoreLegacyUrl } from "./utils/routes.js";
import { restoreLanguage } from "./utils/lang.js";
import "./styles/index.css";

restoreLegacyUrl();
if (import.meta.env.PROD && "serviceWorker" in navigator)
  // Сначала страница, потом сохранение остальных частей: первый экран не ждёт.
  addEventListener("load", () =>
    navigator.serviceWorker.register("./sw.js").catch(() => {}),
  );
restoreLanguage().then(() =>
  createRoot(document.getElementById("root")).render(<App />),
);
