import type { VariationCopy } from '../../content/types';
import { PAGES } from './pages/pagesContent';

const DESCRIPTION = "Portfolio of Om M Doddamani — ISE student at VVCE Mysuru and Founder at Cerenetics, building verifiable AI systems, optimization tools, and research instruments.";

export const copy: VariationCopy = {
  lang: 'en',
  routes: {
    home: {
      title: "Om M Doddamani — AI Systems & Software Engineering",
      heading: "Om M Doddamani",
      lines: [
        'I like beginning with the friction people have learned to work around. Often, the useful question is what keeps producing it and what a better system could make possible. I care about the moment a rough idea becomes something people can try, question, and improve. That shift asks for technical choices and product choices to stay close to each other.',
        'Making rarely follows a clean line, so I try to treat wrong turns as information. Experiments help me see where an assumption breaks and what deserves another pass. I learn by building, noticing what fails, and adjusting the shape of the solution. I want my work to show that judgment in the systems I make and the details I choose.',
      ],
      description: DESCRIPTION,
    },
    menu: { title: "Menu — Om M Doddamani", heading: "Menu", lines: [], description: DESCRIPTION },
    work: { title: "Work — Om M Doddamani", heading: "Work", lines: [], description: PAGES.work.lead },
    projects: { title: "Projects — Om M Doddamani", heading: "Projects", lines: [], description: PAGES.projects.description },
    project: { title: "{subject} — Om M Doddamani", heading: "Project", lines: [], description: DESCRIPTION },
    about: { title: "About — Om M Doddamani", heading: "About", lines: [], description: PAGES.about.description },
    roadmap: { title: "Roadmap — Om M Doddamani", heading: "Roadmap", lines: [], description: DESCRIPTION },
    notFound: { title: "404 — Om M Doddamani", heading: "Not found", lines: [], description: DESCRIPTION },
  },
  portal: { heading: 'One person, four ways to look', ariaLabel: "Four views of this site" },
  switcher: { navLabel: 'Views' },
  system: {
    loadTimeout: 'That version took too long to load.',
    loadError: 'That version could not load.',
    announce: 'Now viewing: {label}',
  },
};
