import type { ComponentType } from 'react';
import { Layout } from '../../components/layout/Layout';
import { MenuPage } from '../../pages/MenuPage';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { RoadmapPage } from '../../pages/RoadmapPage';
import type { VariationModule } from '../types';
import { Home } from './Home';
import { AboutPageMain } from './pages/AboutPageMain';
import { ProjectDetailMain } from './pages/ProjectDetailMain';
import { ProjectsPageMain } from './pages/ProjectsPageMain';
import { WorkPageMain } from './pages/WorkPageMain';

type Pages = VariationModule['pages'];

function withLayout(Page: ComponentType): ComponentType {
  function Wrapped() {
    return <Layout><Page /></Layout>;
  }
  return Wrapped;
}

export const pages: Pages = {
  home: Home,
  menu: MenuPage,
  work: WorkPageMain,
  projects: ProjectsPageMain,
  project: ProjectDetailMain,
  about: AboutPageMain,
  roadmap: withLayout(RoadmapPage),
  notFound: withLayout(NotFoundPage),
};
