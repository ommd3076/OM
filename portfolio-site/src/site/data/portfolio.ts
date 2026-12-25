// Everything the site says about Om. Facts come from Om, his GitHub READMEs and
// src/data/portfolio.ts (the older full record, no longer shipped to the browser).

export interface PortfolioProject {
  slug: string;
  title: string;
  line: string;
  category: string;
  href: string;
  live?: string;
  color: string;
  ink: string;
  /** One number from the project itself, for the Projects screen. */
  fact: { n: string; t: string };
  overview: string[];
  architecture: string[];
  stack: string[];
}

const EMAIL = "ommd3076@gmail.com";
const GITHUB = "https://github.com/ommd3076";
const LINKEDIN = "https://www.linkedin.com/in/om-m-doddamani/";

export const profile = {
  name: "Om M Doddamani",
  role: "AI product engineer",
  tagline: "Building AI products since 2023.",
  location: "Mysuru, India",
  email: EMAIL,
  studying: "Third-year ISE student at Vidyavardhaka College of Engineering (VVCE), Mysuru",
  copyright: "© 2026 Om M Doddamani, Mysuru, India",
  footerLinks: [
    { label: "GitHub", href: GITHUB, external: true },
    { label: "LinkedIn", href: LINKEDIN, external: true },
    { label: "Email", href: `mailto:${EMAIL}`, external: true },
  ],
};

export const projects: PortfolioProject[] = [
  {
    slug: "palintrace",
    title: "Palintrace",
    line: "Agents that replay, check and stop.",
    category: "Computer-use agents",
    href: `${GITHUB}/palintrace`,
    color: "#ff1f0f",
    ink: "#131313",
    fact: { n: "0.40 s", t: "to repeat a task that took 34.12 s the first time" },
    overview: [
      "A model drives a browser task once, and Palintrace records it as a trace of guarded steps. Later runs replay that trace without calling the model while every guard holds.",
      "When a guard fails, control goes back to the model with the remaining steps as a hint. Before a step that can’t be undone and can’t be verified, the run stops and asks a human.",
    ],
    architecture: [
      "Guards are pure functions over a page snapshot, checked before and after each step.",
      "A separate verifier compares the app’s database with a clean copy. It never trusts the model’s own claim that a task worked.",
      "Limits: the 360-run benchmark uses a mock clinical-records app and a scripted model. Only one task has been checked with a live model.",
    ],
    stack: ["Python", "Playwright", "FastAPI", "SQLite", "React", "TypeScript"],
  },
  {
    slug: "tact",
    title: "Tact",
    line: "A phone agent that asks first.",
    category: "Android agent, in progress",
    href: "",
    color: "#ffe600",
    ink: "#131313",
    fact: { n: "98", t: "core tests passing" },
    overview: [
      "Tact is a voice-driven agent for Android. You give it a goal in plain language. It reads the screen, asks a model for the next actions and performs them.",
      "Sending, paying, deleting and buying always stop and ask you first.",
    ],
    architecture: [
      "It plans from a compressed list of screen elements, not raw pixels. A screenshot goes to the model only when it needs to look.",
      "Plain commands such as “open Clock” run without any model call.",
      "Status: the core has 98 passing tests and the Android app builds. It is still in progress, so the code is private for now.",
    ],
    stack: ["Kotlin", "Android", "Jetpack Compose", "React", "TypeScript"],
  },
  {
    slug: "super-harness",
    title: "Super Harness",
    line: "One workbench for AI work.",
    category: "AI workbench",
    href: `${GITHUB}/Super-Harness`,
    color: "#ff0a8a",
    ink: "#131313",
    fact: { n: "21", t: "interface components, each with a demo" },
    overview: [
      "A browser-local workbench for conversations, study, project runs, research and simulated voice sessions.",
      "It separates questions that gather information from actions that change your workspace. High-impact steps need an explicit confirmation.",
    ],
    architecture: [
      "A declarative UI runtime with 21 interface components, each with its own demo.",
      "Limits: the examples use recorded playback, so it works offline and gives the same result every time.",
    ],
    stack: ["TypeScript", "React", "Vite", "Tailwind CSS v4"],
  },
  {
    slug: "constellation-lab",
    title: "Constellation Lab",
    line: "Satellite schedules, checked twice.",
    category: "Simulation",
    href: `${GITHUB}/quantum-space-satellite-conjucture-optimization`,
    color: "#1400ff",
    ink: "#ffffff",
    fact: { n: "2", t: "separate programs: one plans, one checks" },
    overview: [
      "Earth-observation satellites work under tight limits: short target windows, turning time, eclipses, storage and downlink passes.",
      "Comparing schedulers fairly means separating the solver from the physical check that certifies its schedule.",
    ],
    architecture: [
      "Classical baselines and an adaptive scheduler run against a completely separate verifier.",
      "Every parameter says where it came from, so a physical constant is never confused with an assumption.",
    ],
    stack: ["TypeScript", "Express", "Vite", "React", "Three.js"],
  },
  {
    slug: "rulecanvas",
    title: "RuleCanvas",
    line: "Draw rules. Catch the broken ones.",
    category: "Decision engine",
    href: `${GITHUB}/rulecanvas`,
    color: "#2bff00",
    ink: "#131313",
    fact: { n: "4", t: "checks before a rule goes live" },
    overview: [
      "A visual editor for decision rules. You draw the logic, and it checks the graph before anything can be published.",
    ],
    architecture: [
      "Four checks run before publishing: dead rules, loops, missing paths and gaps between number thresholds.",
      "Published versions can’t change. You can replay past decisions across any two versions to see what would differ.",
    ],
    stack: ["TypeScript", "React", "Express", "MongoDB"],
  },
  {
    slug: "zencmd",
    title: "ZenCMD",
    line: "Send code to any terminal.",
    category: "Developer tool",
    href: `${GITHUB}/termlink`,
    live: "https://zencmd.zcmd.workers.dev",
    color: "#ff5a00",
    ink: "#131313",
    fact: { n: "1", t: "command to pull your code" },
    overview: ["Share code or text and pull it into any terminal with one command. It’s free and needs no sign-up."],
    architecture: [
      "One Cloudflare Worker serves the API and the web app, with D1 for storage.",
      "Each pull saves a Markdown file by default. Writing separate files is off unless it’s turned on, and the server enforces that.",
    ],
    stack: ["TypeScript", "Cloudflare Workers", "D1", "React", "Vite"],
  },
];

const bySlug = (slug: string) => projects.find((p) => p.slug === slug)!;

/** Hero posters, left to right. Palintrace is the centre card. */
export const heroProjects = ["tact", "super-harness", "palintrace", "constellation-lab", "rulecanvas"].map(bySlug);
export const otherProjects = projects.filter((p) => p.slug !== "palintrace");
