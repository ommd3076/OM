import { everything } from "./more";
import { profile, projects } from "./portfolio";

// Everything search engines and AI assistants read about Om, facts only. The titles and
// descriptions are here; the longer text, which browsers never download, is in seoText.ts.

export interface Meta { path: string; title: string; description: string }

const cut = (s: string, n = 158) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,.;:]$/, "")}…`);

export const PAGES: Meta[] = [
  { path: "/", title: "Om M Doddamani, AI product engineer in India", description: "Om M Doddamani is an AI engineer in Mysuru, India, who takes AI products from idea to working software. He made Palintrace, computer-use agents that know when to stop." },
  { path: "/projects", title: "AI projects by Om M Doddamani: agents, tools and simulations", description: `${everything.length} projects by AI product engineer Om M Doddamani: computer-use agents, an Android agent, developer tools, computer vision and simulations.` },
  { path: "/about", title: "About Om M Doddamani, AI engineer in Mysuru, India", description: "Om M Doddamani has built AI products since 2023, studies Information Science and Engineering at VVCE, Mysuru, and wants to join an early-stage AI team." },
];
export const projectMeta = (p: (typeof projects)[number]): Meta => ({
  path: `/projects/${p.slug}`,
  title: `${p.title}: ${p.line.replace(/\.$/, "")} | ${profile.name}`,
  description: cut(`${p.title} by Om M Doddamani. ${p.overview[0]}`),
});
export const ALL: Meta[] = [...PAGES, ...projects.map(projectMeta)];
export const LOST: Meta = { path: "/404", title: `Page not found | ${profile.name}`, description: "This page doesn’t exist." };
export const metaFor = (path: string) => ALL.find((m) => m.path === path) ?? LOST;
