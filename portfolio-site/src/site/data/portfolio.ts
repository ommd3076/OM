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
  /** The one line under the role in the Home hero. */
  opening: "I build AI that knows when to stop.",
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
    live: "https://termlink.tlnk.workers.dev",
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
  {
    slug: "seasify",
    title: "Seasify",
    line: "Finds storm surges in tide data.",
    category: "Pattern recognition",
    href: `${GITHUB}/seasify`,
    live: "https://seasify.pages.dev",
    color: "#00d084",
    ink: "#131313",
    fact: { n: "24", t: "NOAA coastal stations, read live" },
    overview: [
      "Seasify reads live water levels from NOAA stations and turns them into a short string of symbols. Small state machines then look for storm surges, tide blowouts and harbour waves in that string.",
      "A threshold alert only sees that the water is high. Seasify follows how it rose, held and fell.",
    ],
    architecture: [
      "The engine builds an NFA from a pattern, converts it to a DFA and minimises it.",
      "An Automata Lab shows each machine and lets you step through a sequence.",
      "Past events are bundled, Hurricane Sandy among them, so it also works offline.",
      "303 tests cover the science, the automata and the interface.",
    ],
    stack: ["TypeScript", "React", "Zustand", "Recharts", "Leaflet"],
  },
  {
    slug: "learning-crc-visually",
    title: "Learning CRC Visually",
    line: "Error checking, explained in a film made with code.",
    category: "Explainer film",
    href: `${GITHUB}/learning-crc-visually`,
    color: "#00b7ff",
    ink: "#131313",
    fact: { n: "3:58", t: "of narrated animation" },
    overview: [
      "A narrated film that explains the cyclic redundancy check, the maths that tells a computer its data arrived intact. The style follows 3Blue1Brown.",
    ],
    architecture: [
      "Every frame is drawn by code with Remotion, and the equations are set in KaTeX.",
      "It works through one full CRC-16 long division, then flips a single bit to show how the error is caught.",
      "The narration uses the Kokoro-82M voice model.",
    ],
    stack: ["TypeScript", "Remotion", "KaTeX", "Kokoro-82M"],
  },
  {
    slug: "meridian-folio",
    title: "Meridian Folio",
    line: "A data report you can explore, with a locked vault.",
    category: "Data visualisation",
    href: `${GITHUB}/interactive-pdf`,
    color: "#ffb300",
    ink: "#131313",
    fact: { n: "0", t: "charting libraries: every chart is hand-built SVG" },
    overview: [
      "An interactive report that works offline. The story, the charts and the table all follow the same filters.",
      "Data is encrypted in the browser before it syncs, so the server only ever stores ciphertext.",
    ],
    architecture: [
      "The vault uses AES-256-GCM with a key derived from your passphrase.",
      "A Cloudflare Worker keeps the encrypted copy and skips the write when nothing has changed.",
      "Three roles, admin, editor and viewer, decide who can do what.",
    ],
    stack: ["TypeScript", "React", "Web Crypto", "Cloudflare Workers", "Tailwind CSS"],
  },
  {
    slug: "arq",
    title: "arQ",
    line: "Plan delivery routes and compare the solvers.",
    category: "Fleet dispatch prototype",
    href: `${GITHUB}/arq-frontend`,
    color: "#00a05a",
    ink: "#ffffff",
    fact: { n: "4", t: "solver options on the planning screen" },
    overview: [
      "A dispatch workspace for reviewing delivery routes, solver proposals and the risk of arriving late. It was built for the Quant-A-Maze 3.0 challenge.",
    ],
    architecture: [
      "The web app covers planning, plan comparison, fleet and order records, diagnostics and recovery.",
      "Simulated, preview and unavailable data are always labelled as such.",
      "Limits: it is a prototype. It has not run a live fleet or a real quantum processor, and it claims no quantum advantage.",
    ],
    stack: ["TypeScript", "React", "Vite", "Python", "FastAPI"],
  },
  {
    slug: "arcadeo",
    title: "ArcadeO",
    line: "An arcade for two, on one device or two.",
    category: "Multiplayer games",
    href: `${GITHUB}/ArcadeO`,
    color: "#b8ff00",
    ink: "#131313",
    fact: { n: "8", t: "two-player games" },
    overview: [
      "An installable arcade for two players: Connect Four, Ludo, Snakes & Ladders, Dots & Boxes, SOS, Hand Cricket, Rock Paper Scissors and Sudoku.",
      "Play together on one device, or apart on two.",
    ],
    architecture: [
      "The rules run on the server, so neither player can cheat from the browser.",
      "Each live match is held by a Cloudflare Durable Object with its own SQLite storage.",
      "Status: built and checked locally. It is not deployed yet.",
    ],
    stack: ["TypeScript", "React", "Cloudflare Workers", "Durable Objects", "D1"],
  },
  {
    slug: "costellar",
    title: "Costellar",
    line: "Trace a constellation and see how it was matched.",
    category: "Astronomy and automata",
    href: `${GITHUB}/AstroFA`,
    color: "#0062ff",
    ink: "#ffffff",
    fact: { n: "8,921", t: "real stars from the HYG database" },
    overview: [
      "An explorable night sky built from a real star catalogue. Draw a shape over the stars, and Costellar tells you which constellation it matches.",
      "An automata lab then shows the machine behind the match.",
    ],
    architecture: [
      "A C++ matcher compares your trace with a set of known patterns.",
      "Limits: you can browse all 88 constellations, but it recognises only 12 of them.",
    ],
    stack: ["TypeScript", "React", "Three.js", "C++", "Node.js"],
  },
];

/** The six on Home. The Projects page shows all of them. */
export const featured = projects.slice(0, 6);

const bySlug = (slug: string) => projects.find((p) => p.slug === slug)!;

/** Hero posters, left to right. Palintrace is the centre card. */
export const heroProjects = ["tact", "super-harness", "palintrace", "constellation-lab", "rulecanvas"].map(bySlug);
