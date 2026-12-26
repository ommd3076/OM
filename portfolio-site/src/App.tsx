import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./site/Layout";
import { LOST, metaFor } from "./site/data/seo";
import AboutPage from "./site/pages/About";
import HomePage from "./site/pages/Home";
import NotFound from "./site/pages/NotFound";
import ProjectDetailPage from "./site/pages/ProjectDetail";
import ProjectsPage from "./site/pages/Projects";

// Design options for Om to choose from. Only on his own machine: the build leaves this page out.
const Lab = import.meta.env.DEV ? lazy(() => import("./lab/Lab")) : null;

/** Keeps the tab title and description right while moving between pages. The build writes the same ones into each page's HTML. */
function useMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const m = metaFor(pathname.replace(/(.)\/$/, "$1"));
    document.title = m.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", m.description);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", m === LOST ? "noindex" : "index, follow, max-image-preview:large, max-snippet:-1");
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);
}

export default function App() {
  useMeta();
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/work" element={<Navigate to="/projects" replace />} />
        <Route path="/work/:slug" element={<Navigate to="/projects" replace />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<Navigate to="/about#contact" replace />} />
        <Route path="/menu" element={<Navigate to="/" replace />} />
        {Lab && <Route path="/lab" element={<Suspense><Lab /></Suspense>} />}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
