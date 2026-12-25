import type { ReactNode } from "react";
import "./home.css";

/** Audienceful's heading: Inter, with one phrase in the pixel font. */
export function Px({ children }: { children: ReactNode }) {
  return <span className="px">{children}</span>;
}

export default function Heading({ num, label, id, children, lead }: { num: string; label: string; id: string; children: ReactNode; lead?: ReactNode }) {
  return (
    <div className="intro-block">
      <div className="intro-copy">
        <p className="kicker">
          <span aria-hidden="true">[ {num} ]</span> {label}
        </p>
        <h2 id={id} className="display">{children}</h2>
        {lead ? <p className="lead">{lead}</p> : null}
      </div>
    </div>
  );
}
