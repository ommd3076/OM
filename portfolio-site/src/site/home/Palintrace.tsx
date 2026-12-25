import type { ReactNode } from "react";
import DotCard from "./DotCard";

// Numbers: github.com/ommd3076/palintrace README. Live check of task T02 (3 runs, 2026-12-17)
// for the cards; the 360-run mock benchmark for the row below them.

const RESULTS = [
  { n: "47.5%", t: "of plain replays failed" },
  { n: "0%", t: "failed with Palintrace’s guards" },
  { n: "77.5%", t: "finished on their own" },
  { n: "22.5%", t: "stopped and asked a human" },
];

const INK = "#131313";
const SOFT = "#cfcfcf";

/** Nine steps, drawn the same way on every card so the story reads across them. */
function Steps({ done, color, stop }: { done: number; color: string; stop?: boolean }) {
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={24 + i * 30.5} y={158} width={24} height={24} rx={4} fill={i < done ? color : "none"} stroke={i < done ? color : SOFT} strokeWidth={2} />
      ))}
      {stop ? <path d={`M${24 + done * 30.5 + 12} 163v9M${24 + done * 30.5 + 12} 175.5v2.5`} stroke={INK} strokeWidth={3} /> : null}
    </g>
  );
}

/** A small web form. */
function Page({ button = "Save", filled = 0, cursor, children }: { button?: string; filled?: number; cursor?: [number, number]; children?: ReactNode }) {
  return (
    <g>
      <rect x={24} y={12} width={268} height={128} rx={12} fill="#fff" />
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={42} y={30 + i * 30} width={150} height={20} rx={5} fill="none" stroke={SOFT} strokeWidth={2} />
          {i < filled ? <rect x={50} y={37 + i * 30} width={i ? 64 : 92} height={6} rx={3} fill={INK} /> : null}
        </g>
      ))}
      <rect x={42} y={98} width={button.length * 8.4 + 26} height={26} rx={13} fill={INK} />
      <text x={42 + (button.length * 8.4 + 26) / 2} y={115.5} textAnchor="middle" fontSize={13} fill="#fff">{button}</text>
      {children}
      {cursor ? <path d="M0 0v17l4.4-4 3 7 3.2-1.4-3-6.8h6z" transform={`translate(${cursor[0]} ${cursor[1]})`} fill={INK} stroke="#fff" strokeWidth={1.5} /> : null}
    </g>
  );
}

const Picture = ({ children }: { children: ReactNode }) => (
  <svg className="dot-pic" viewBox="23 11 270 173" aria-hidden="true">{children}</svg>
);

const Head = ({ word, children }: { word: string; children: ReactNode }) => (
  <>
    <h3 className="dot-word">{word}</h3>
    <p className="dot-say">{children}</p>
  </>
);

const Fact = ({ n, children }: { n: string; children: ReactNode }) => (
  <p className="dot-fact">
    <strong>{n}</strong> {children}
  </p>
);

const RED = "#ff1f4b";
const VIOLET = "#7a2bff";
const TEAL = "#00b8a9";

export default function Palintrace() {
  return (
    <>
      <div className="dot-grid">
        <DotCard
          autoplay
          colors={[RED, "#ff7a1a", "#ffd21a"]}
          action="Show it the task"
          undo="Start again"
          head={<Head word="Learn">The agent does a task once, like filling in a form. Palintrace writes down every step.</Head>}
          before={
            <>
              <Picture>
                <Page cursor={[128, 34]} />
                <Steps done={0} color={RED} />
              </Picture>
              <Fact n="0">steps written down</Fact>
            </>
          }
          after={
            <>
              <Picture>
                <Page filled={2} cursor={[92, 110]} />
                <Steps done={9} color={RED} />
              </Picture>
              <Fact n="34.12 s">with 10 calls to the AI model</Fact>
            </>
          }
        />
        <DotCard
          colors={[VIOLET, "#b14bff", "#ff6ad5"]}
          action="Run it again"
          undo="Reset"
          head={<Head word="Repeat">Next time it follows those steps from memory. The AI model isn’t needed.</Head>}
          before={
            <>
              <Picture>
                <Page />
                <Steps done={0} color={VIOLET} />
              </Picture>
              <Fact n="9">steps remembered</Fact>
            </>
          }
          after={
            <>
              <Picture>
                <Page filled={2} cursor={[92, 110]} />
                <Steps done={9} color={VIOLET} />
              </Picture>
              <Fact n="0.40 s">with 0 calls to the AI model</Fact>
            </>
          }
        />
        <DotCard
          colors={[TEAL, "#22d3c5", "#7df0c8"]}
          action="Surprise it"
          undo="Reset"
          head={<Head word="Ask">If something looks wrong and the next click can’t be undone, it stops and asks you.</Head>}
          before={
            <>
              <Picture>
                <Page filled={2} cursor={[92, 110]} />
                <Steps done={8} color={TEAL} />
              </Picture>
              <Fact n="1">click left, and it’s permanent</Fact>
            </>
          }
          after={
            <>
              <Picture>
                <Page filled={2}>
                  <rect x={24} y={12} width={268} height={128} rx={12} fill={INK} opacity={0.18} />
                  <rect x={76} y={36} width={196} height={84} rx={10} fill="#fff" stroke={INK} strokeWidth={2} />
                  <text x={92} y={62} fontSize={14} fill={INK}>This page changed.</text>
                  <text x={92} y={80} fontSize={14} fill={INK}>Should I go on?</text>
                  <rect x={92} y={91} width={48} height={20} rx={10} fill={INK} />
                  <text x={116} y={105} textAnchor="middle" fontSize={12} fill="#fff">Yes</text>
                  <rect x={148} y={91} width={48} height={20} rx={10} fill="#e7e7e7" />
                  <text x={172} y={105} textAnchor="middle" fontSize={12} fill={INK}>No</text>
                </Page>
                <Steps done={8} color={TEAL} stop />
              </Picture>
              <Fact n="Stopped.">It asks. It never guesses.</Fact>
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
        The pictures are illustrations. Times: three live runs of one task with Qwen, 17 December 2026. The Ask card shows
        the designed behaviour. Results: a 360-run benchmark on a mock app with a scripted model.
      </p>
    </>
  );
}
