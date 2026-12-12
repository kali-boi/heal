import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Layout } from "./components/Layout";
import { routes, type RouteDef } from "./routes";
import NotFound from "./pages/NotFound";

function Page({ route }: { route: RouteDef }) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = route.path === "/" ? "HEAL: one health record that follows you" : `${route.title} · HEAL`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", route.description);
  }, [pathname, route]);
  if (route.bare) return route.element;
  return <Layout mobileCta={route.mobileCta !== false}>{route.element}</Layout>;
}

export default function App() {
  return (
    <Routes>
      {routes.filter((r) => !r.prerenderOnly).map((r) => (
        <Route key={r.path} path={r.path === "/app" ? "/app/*" : r.path} element={<Page route={r} />} />
      ))}
      <Route path="*" element={<Layout><NotFound /></Layout>} />
    </Routes>
  );
}
