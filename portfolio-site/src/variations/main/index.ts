import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/newsreader/index.css';
import '@fontsource-variable/geist/index.css';
import '../../styles/tokens.css';
import './main.css';
import { makeTitleFor } from '../../content/adapter';
import { factsFrom } from '../../content/facts';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import type { VariationModule } from '../types';
import { copy } from './copy';
import { pages } from './pages';
import { MainShell } from './Shell';

const variation: VariationModule = {
  pages,
  Shell: MainShell,
  copy,
  titleFor: makeTitleFor(copy, factsFrom(PORTFOLIO_DATA)),
};

export default variation;
