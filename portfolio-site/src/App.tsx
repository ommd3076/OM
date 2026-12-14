import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import SiteFooter from './components/shell/SiteFooter';
import SiteHeader from './components/shell/SiteHeader';
import { startLenis, stopLenis } from './lib/lenis';
import HomePage from './pages/HomePage';
import NotFound from './pages/NotFound';
import ProjectDetail from './pages/ProjectDetail';
import './styles/amogha.css';

function AboutRedirect() {
  useEffect(() => {
    window.location.replace('/about/');
  }, []);
  return null;
}

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    const lenis = startLenis();
    return () => {
      stopLenis(lenis);
    };
  }, []);

  const showSiteFooter = pathname !== '/about';

  return (
    <div className="amogha">
      <SiteHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutRedirect />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {showSiteFooter ? <SiteFooter /> : null}
    </div>
  );
}
