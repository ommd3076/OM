// How Om actually works with each tool, from this repository's own workflow notes.
const TOOLS = [
  { name: "Claude Code", use: "Plans, builds and checks the work.", color: "#ff5a00" },
  { name: "Antigravity", use: "Writes code from a written brief.", color: "#0062ff" },
  { name: "Gemini", use: "Gives a second opinion.", color: "#b14bff" },
  { name: "Claude Haiku", use: "Reads, researches and runs checks.", color: "#2bff00" },
];

export default function Tools() {
  return (
    <ul className="tools">
      {TOOLS.map((t) => (
        <li key={t.name} style={{ "--tool": t.color } as React.CSSProperties}>
          <span className="tools-name">{t.name}</span>
          <span className="tools-use">{t.use}</span>
        </li>
      ))}
    </ul>
  );
}
