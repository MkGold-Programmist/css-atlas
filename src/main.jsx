import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { restoreLegacyUrl } from "./utils/routes.js";
import "./styles/index.css";

restoreLegacyUrl();
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
createRoot(document.getElementById("root")).render(<App />);
