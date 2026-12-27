import { DAYS } from "./github";
import { featured, projects, type PortfolioProject } from "./portfolio";

/** What a project needs to have its own section on the Projects page. */
export type Entry = Pick<PortfolioProject, "slug" | "title" | "line" | "category" | "href" | "live" | "color" | "ink" | "fact" | "stack">;

const GITHUB = "https://github.com/ommd3076";
const INK = "#131313";
const WHITE = "#ffffff";

// Facts come from each repository's own README or status file, read on 2026-12-26.
// An empty href means the code is private.
const extra: Entry[] = [
  {
    slug: "fleetio", title: "FleetIO", line: "Ten warehouse robots that book their path before they take it. It began as FleetGraph; this is the second version.", category: "3D simulation",
    href: `${GITHUB}/frontend-fleetio`, live: "https://frontend-fleetio.vercel.app", color: "#ff7a00", ink: INK,
    fact: { n: "10", t: "robots sharing one 16 by 46 metre warehouse" }, stack: ["TypeScript", "React", "Three.js", "Web Workers"],
  },
  {
    slug: "pensight", title: "PenSight", line: "Reads handwriting from the hand, never the ink.", category: "Computer vision, in progress",
    href: "", color: "#ff7ac8", ink: INK,
    fact: { n: "21", t: "hand points tracked in every frame" }, stack: ["Python", "MediaPipe", "Conformer", "ONNX"],
  },
  {
    slug: "agent-plane", title: "TermLink Agent Plane", line: "Signed permissions for AI agents.", category: "Agent infrastructure, not deployed yet",
    href: "", color: "#7a5cff", ink: WHITE,
    fact: { n: "20", t: "agents can claim one message at once, and one gets it" }, stack: ["TypeScript", "Cloudflare Workers", "Durable Objects", "D1"],
  },
  {
    slug: "agy-mux", title: "agy-mux", line: "Browser tasks that survive a crash.", category: "Browser automation",
    href: `${GITHUB}/agy-mux`, color: "#d4ff00", ink: INK,
    fact: { n: "0", t: "model calls when it replays a saved task" }, stack: ["Python", "Playwright", "SQLite"],
  },
  {
    slug: "wxll-hx", title: "wxll.hx", line: "Turns a camera into a living print.", category: "Camera instrument",
    href: `${GITHUB}/wll-hx`, color: "#ff3d2e", ink: INK,
    fact: { n: "3", t: "print looks: stipple, risograph and cyanotype" }, stack: ["JavaScript", "WebGL", "MediaPipe", "Python"],
  },
  {
    slug: "ar-portal", title: "AR Portal", line: "Open a portal between your fingertips.", category: "Augmented reality",
    href: `${GITHUB}/fluffy-couscous`, color: "#00e0c6", ink: INK,
    fact: { n: "0", t: "camera frames sent to a server" }, stack: ["TypeScript", "React", "Three.js", "MediaPipe"],
  },
  {
    slug: "vocals", title: "Vocals", line: "A private AI workspace that lives on your PC.", category: "Windows app, in progress",
    href: "", color: "#f04bff", ink: INK,
    fact: { n: "5", t: "kinds of work: conversation, voice, study, research and projects" }, stack: ["Rust", "Tauri 2", "React", "Python"],
  },
  {
    slug: "eyemouse", title: "EyeMouse", line: "Move the mouse with your eyes. Wink to click.", category: "Accessibility tool",
    href: "", color: "#1fb6ff", ink: INK,
    fact: { n: "9", t: "points to look at, once, to calibrate it" }, stack: ["Python", "MediaPipe"],
  },
  {
    slug: "digital-book", title: "A digital book", line: "My first AI product, made in early 2023.", category: "Digital book",
    href: "", color: "#0062ff", ink: WHITE,
    fact: { n: "2023", t: "the year it began" }, stack: [],
  },
  {
    slug: "lognitive", title: "Lognitive", line: "Learn Java by writing it back from memory.", category: "Learning tool",
    href: "", live: "https://lognitive.pages.dev", color: "#2b6bff", ink: WHITE,
    fact: { n: "0", t: "AI: a plain checker compares your code with the source" }, stack: ["TypeScript", "React", "Vite"],
  },
  {
    slug: "vaultdocs", title: "VaultDocs", line: "Read your documents without uploading them.", category: "Document workspace",
    href: `${GITHUB}/Docs-viewer`, color: "#a6f000", ink: INK,
    fact: { n: "0", t: "uploads: files open entirely inside the browser" }, stack: ["React", "TypeScript", "Web Workers", "IndexedDB"],
  },
  {
    slug: "farm-india", title: "Farm India", line: "Shows farmers what an offer really pays.", category: "Marketplace prototype",
    href: "", color: "#12b76a", ink: INK,
    fact: { n: "2", t: "costs taken off every offer: transport and commission" }, stack: ["TypeScript", "React", "Node.js", "SQLite"],
  },
  {
    slug: "somu-ledger", title: "Somu Ledger", line: "Stock, dispatch and GST invoices for a garment wholesaler.", category: "Android app",
    href: "", color: "#e6007e", ink: WHITE,
    fact: { n: "A4", t: "tax invoices made on the phone, even offline" }, stack: ["Kotlin", "Jetpack Compose", "Room", "FastAPI"],
  },
  {
    slug: "studio-command-centre", title: "Studio Command Centre", line: "One console for coding agents and game assets.", category: "Operations console",
    href: "", color: "#b69cff", ink: INK,
    fact: { n: "1", t: "address it answers on: your own machine" }, stack: ["Python", "MCP", "JavaScript"],
  },
  {
    slug: "lognitive-ai", title: "Lognitive AI Systems", line: "A course on how AI systems reach a decision.", category: "Interactive course, draft",
    href: "", color: "#ffd500", ink: INK,
    fact: { n: "53", t: "lessons, with 38 project briefs" }, stack: ["JavaScript", "Node.js"],
  },
  {
    slug: "somu-website", title: "SOMU", line: "A garment maker’s website, built with no packages.", category: "Business website",
    href: "", color: "#ff4d6d", ink: INK,
    fact: { n: "5", t: "pages in plain HTML, CSS and JavaScript" }, stack: ["HTML", "CSS", "JavaScript"],
  },
  {
    slug: "ai-tribunal", title: "AI Tribunal", line: "An AI game, back at the drawing board.", category: "Game, being redesigned",
    href: "", color: "#0a3cff", ink: WHITE,
    fact: { n: "7", t: "rules every new idea has to pass" }, stack: ["Python", "FastAPI", "PostgreSQL"],
  },
  {
    slug: "personal-os", title: "Personal OS", line: "One private dashboard for a small family.", category: "Web app",
    href: "", color: "#00c2a8", ink: INK,
    fact: { n: "1", t: "place for tasks, calendar, documents and search" }, stack: ["TypeScript", "Next.js", "Supabase"],
  },
];

const pool = new Map<string, Entry>([...projects, ...extra].map((p) => [p.slug, p]));
const pick = (...slugs: string[]) => slugs.map((s) => pool.get(s)!);

/** His first AI product. No picture or title of it in the project yet. */
export const book: Entry = pool.get("digital-book")!;
/** The first website he built. */
export const first: Entry = pool.get("farm-india")!;

/** The rest, grouped by what they are about. `px` is the phrase set in the pixel font. */
export const chapters: { id: string; text: string; px: string; items: Entry[] }[] = [
  { id: "moves", text: "Robots, routes and", px: "stars.", items: pick("fleetio", "costellar", "seasify", "arq") },
  { id: "agents", text: "Who watches", px: "the agents?", items: pick("agent-plane", "studio-command-centre", "agy-mux", "vocals") },
  { id: "sees", text: "Machines that", px: "look back.", items: pick("pensight", "wxll-hx", "ar-portal", "eyemouse") },
  { id: "learn", text: "Hard things,", px: "made visible.", items: pick("learning-crc-visually", "lognitive", "meridian-folio", "lognitive-ai") },
  { id: "everyday", text: "For work, home and", px: "play.", items: pick("arcadeo", "somu-ledger", "vaultdocs", "personal-os", "somu-website", "ai-tribunal") },
];
export const everything: Entry[] = [book, first, ...featured, ...chapters.flatMap((c) => c.items)];

/** GitHub figures were read from the GitHub API on 2026-12-26. */
export const counts = {
  shown: everything.length,
  live: everything.filter((p) => p.live).length,
  repos: 89,
  publicRepos: 51,
  /** Public repositories owned by someone else that he has contributed to. */
  others: 15,
  contributions: DAYS.reduce((a, b) => a + b, 0),
};
