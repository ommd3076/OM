import { useEffect } from 'react';
import { Route, Routes, useParams } from 'react-router-dom';
import site from './variations/main';
import type { PageKey } from './variations/types';

const ROUTES: readonly (readonly [string, PageKey])[] = [
  ['/', 'home'], ['/menu', 'menu'], ['/work', 'work'], ['/projects', 'projects'],
  ['/projects/:slug', 'project'], ['/about', 'about'], ['/roadmap', 'roadmap'], ['*', 'notFound'],
];

/** One page of the site, with its title and description. */
function Page({ page }: { readonly page: PageKey }) {
  const slug = useParams().slug ?? null;
  const title = site.titleFor(page, page === 'project' ? slug : null);
  const description = site.copy.routes[page].description;
  useEffect(() => {
    document.title = title;
  }, [title]);
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.append(meta);
    }
    meta.content = description;
  }, [description]);
  const View = site.pages[page];
  return (
    <site.Shell>
      <View />
    </site.Shell>
  );
}

export default function App() {
  return (
    <Routes>
      {ROUTES.map(([path, page]) => (
        <Route key={path} path={path} element={<Page page={page} />} />
      ))}
    </Routes>
  );
}
