import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { restoreLegacyUrl } from "./utils/routes.js";
import "./styles/index.css";

restoreLegacyUrl();
createRoot(document.getElementById("root")).render(<App />);
