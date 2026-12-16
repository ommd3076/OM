import { MenuPage } from '../../pages/MenuPage';
import type { VariationModule } from '../types';
import { Home } from './Home';
import { AboutPageMain } from './pages/AboutPageMain';
import { NotFoundMain } from './pages/NotFoundMain';
import { ProjectDetailMain } from './pages/ProjectDetailMain';
import { ProjectsPageMain } from './pages/ProjectsPageMain';
import { WorkPageMain } from './pages/WorkPageMain';

type Pages = VariationModule['pages'];

export const pages: Pages = {
  home: Home,
  menu: MenuPage,
  work: WorkPageMain,
  projects: ProjectsPageMain,
  project: ProjectDetailMain,
  about: AboutPageMain,
  roadmap: NotFoundMain,
  notFound: NotFoundMain,
};
