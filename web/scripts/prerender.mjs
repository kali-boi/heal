// Renders every route to plain HTML so pages load fast on slow data and work
// without JavaScript. React then takes over in the browser (hydration).
import { readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const template = readFileSync(join(dist, "index.html"), "utf8");
const { render, routes } = await import(pathToFileURL(join(root, "dist-server", "entry-server.js")).href);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

for (const r of routes) {
  const title = r.path === "/" ? "HEAL: one health record that follows you" : `${r.title} · HEAL`;
  const head = `<title>${esc(title)}</title>\n<meta name="description" content="${esc(r.description)}">${r.noindex ? '\n<meta name="robots" content="noindex">' : ""}`;
  const html = template.replace("<!--head-->", head).replace("<!--app-->", render(r.path));
  const file = r.path === "/" ? "index.html" : `${r.path.slice(1)}.html`;
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  writeFileSync(join(dist, file), html);
}
rmSync(join(root, "dist-server"), { recursive: true, force: true });
console.log(`Pre-rendered ${routes.length} pages into dist/`);
