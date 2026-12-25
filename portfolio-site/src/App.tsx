import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./site/Layout";
import { profile, projects } from "./site/data/portfolio";
import AboutPage from "./site/pages/About";
import ContactPage from "./site/pages/Contact";
import HomePage from "./site/pages/Home";
import NotFound from "./site/pages/NotFound";
import ProjectDetailPage from "./site/pages/ProjectDetail";
import ProjectsPage from "./site/pages/Projects";

const TITLES: Record<string, string> = {
  "/projects": "Projects",
  "/about": "About",
  "/contact": "Contact",
};

/** AMOGHA's title template: "Page · Name", Home is "Name — role". */
function useTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const slug = pathname.startsWith("/projects/") ? pathname.slice("/projects/".length) : null;
    const page = slug ? projects.find((p) => p.slug === slug)?.title : (TITLES[pathname] ?? (pathname === "/" ? undefined : "Page not found"));
    document.title = page ? `${page} · ${profile.name}` : `${profile.name}, ${profile.role}`;
    window.scrollTo(0, 0);
  }, [pathname]);
}

export default function App() {
  useTitle();
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/work" element={<Navigate to="/projects" replace />} />
        <Route path="/work/:slug" element={<Navigate to="/projects" replace />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/menu" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
