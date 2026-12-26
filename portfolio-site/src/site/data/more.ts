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
    slug: "fleetio", title: "FleetIO", line: "Ten warehouse robots, coordinated in your browser.", category: "3D simulation",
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
    slug: "fleet-graph", title: "FleetGraph", line: "Warehouse robots with no central controller.", category: "Edge AI prototype",
    href: "", color: "#ff5a1f", ink: INK,
    fact: { n: "10", t: "simulated robots, each running as its own process" }, stack: ["Python", "Zenoh", "Next.js"],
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

const ORDER = [
  "fleetio", "seasify", "pensight", "agent-plane", "learning-crc-visually", "agy-mux", "costellar", "wxll-hx",
  "arq", "ar-portal", "meridian-folio", "vocals", "arcadeo", "eyemouse", "fleet-graph", "lognitive",
  "farm-india", "vaultdocs", "studio-command-centre", "somu-ledger", "lognitive-ai", "ai-tribunal", "somu-website", "personal-os",
];
const pool = new Map<string, Entry>([...projects, ...extra].map((p) => [p.slug, p]));

/** Every project after the six full-screen ones, in page order. */
export const rest: Entry[] = ORDER.map((s) => pool.get(s)!);
export const everything: Entry[] = [...featured, ...rest];

/** Counts for the opening screen. GitHub figures were read from his profile on 2026-12-26. */
export const counts = {
  shown: everything.length,
  live: everything.filter((p) => p.live).length,
  since: 2023,
  repos: 88,
  contributions: "2,426",
};
