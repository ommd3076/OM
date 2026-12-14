import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { startLenis, stopLenis } from './lib/lenis';
import HomePage from './pages/HomePage';
import NotFound from './pages/NotFound';
import ProjectDetail from './pages/ProjectDetail';

export default function App() {
  useEffect(() => {
    const lenis = startLenis();
    return () => {
      stopLenis(lenis);
    };
  }, []);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/projects/:slug" element={<ProjectDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
