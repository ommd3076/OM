import DotCard from "./DotCard";

// Numbers: github.com/ommd3076/palintrace README. Live check of task T02 (3 runs, 2026-12-17)
// for the cards; the 360-run mock benchmark for the row below them.
const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="dot-row">
    <span>{k}</span>
    <strong>{v}</strong>
  </div>
);

const RESULTS = [
  { n: "47.5%", t: "of plain replays failed" },
  { n: "0%", t: "failed with Palintrace’s guards" },
  { n: "77.5%", t: "finished on their own" },
  { n: "22.5%", t: "stopped and asked a human" },
];

export default function Palintrace() {
  return (
    <>
      <div className="dot-grid">
        <DotCard
          className="dot-card-tall"
          autoplay
          colors={["#ff1f4b", "#ff7a1a", "#ffd21a"]}
          action="Replay the task"
          undo="Start again"
          before={
            <>
              <p className="dot-label">First run. The model does the work.</p>
              <p className="dot-num">
                34.12 <span>seconds</span>
              </p>
              <div className="dot-rows">
                <Row k="Model calls" v="10" />
                <Row k="Tokens" v="6,794" />
                <Row k="Outcome" v="Correct" />
              </div>
            </>
          }
          after={
            <>
              <p className="dot-label">Same task, replayed from memory.</p>
              <p className="dot-num">
                0.40 <span>seconds</span>
              </p>
              <div className="dot-rows">
                <Row k="Model calls" v="0" />
                <Row k="Steps replayed" v="9" />
                <Row k="Outcome" v="Correct" />
              </div>
            </>
          }
        />
        <DotCard
          colors={["#6a1bff", "#b14bff", "#ff6ad5"]}
          action="Change the page"
          undo="Change it back"
          before={
            <>
              <p className="dot-label">The button says “Save”.</p>
              <p className="dot-num">
                9 <span>steps replayed</span>
              </p>
              <div className="dot-rows">
                <Row k="Guards" v="All holding" />
              </div>
            </>
          }
          after={
            <>
              <p className="dot-label">Now it says “Update record”.</p>
              <p className="dot-num">
                5 <span>replayed, then the model took over</span>
              </p>
              <div className="dot-rows">
                <Row k="Outcome" v="Still correct" />
              </div>
            </>
          }
        />
        <DotCard
          className="dot-card-wide"
          colors={["#00b8a9", "#22d3c5", "#7df0c8"]}
          action="Continue"
          undo="Reset"
          before={
            <>
              <p className="dot-title">A surprise dialog appears</p>
              <p className="dot-label">The next click can’t be undone.</p>
            </>
          }
          after={
            <>
              <p className="dot-title">Stopped. Needs your approval.</p>
              <p className="dot-label">It asks. It never guesses.</p>
            </>
          }
        />
      </div>
      <dl className="result-row">
        {RESULTS.map((r) => (
          <div key={r.t}>
            <dt>{r.t}</dt>
            <dd>{r.n}</dd>
          </div>
        ))}
      </dl>
      <p className="result-note">
        Cards: three live runs of one task with Qwen, 17 December 2026. The dialog card shows the designed behaviour.
        Results: a 360-run benchmark on a mock app with a scripted model.
      </p>
    </>
  );
}
