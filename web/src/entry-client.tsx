import { StrictMode } from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App";
import "./styles/heal.css";
import "./styles/site.css";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Pre-rendered pages are hydrated; in dev (empty root) render from scratch.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
