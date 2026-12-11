import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "./App";
import { routes as allRoutes } from "./routes";

export const routes = allRoutes.map(({ path, title, description, noindex }) => ({ path, title, description, noindex }));

export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}
