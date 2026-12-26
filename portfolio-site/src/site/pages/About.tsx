import type { CSSProperties } from "react";
import ganesha from "../assets/ganesha.webp";
import { profile } from "../data/portfolio";
import { Medallion } from "../about/Ornament";
import KolamTrishul from "../about/KolamTrishul";
import Damaru, { KolamLine } from "../about/Damaru";
import GoldLine from "../about/GoldLine";
import PortraitPill from "../about/PortraitPill";
import { Px } from "../home/Heading";

// Structure from helin.design/about-me (docs/rework/PLAN.md). Facts come from the owner (CLAUDE.md).
const READS = [
  { topic: "Neuroscience", where: "Neuroscience News, PNAS, Frontiers" },
  { topic: "Psychology", where: "Psychology Today" },
  { topic: "How people learn", where: "Harvard Business Review" },
  { topic: "Science", where: "Nature, ScienceDaily" },
  { topic: "Technology", where: "MIT Technology Review" },
  { topic: "Old books", where: "Project Gutenberg, the Bhagavad Gita" },
];

const FACTS = [
  { title: "Now", body: "Building Palintrace and Tact, and looking for an early AI team to join." },
  { title: "Since 2023", body: "Building AI products." },
  { title: "Since my first semester", body: "Doing research." },
  { title: "Studying", body: "Information Science and Engineering, third year, at VVCE in Mysuru." },
];

/** On Om's own machine, /about?ink=0b0b0b shows the ornament in another colour (see src/lab). */
const ink = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("ink")?.match(/^[0-9a-f]{6}$/)?.[0] : undefined;

export default function AboutPage() {
  return (
    <div className="about-page" style={ink ? ({ "--kolam": `#${ink}` } as CSSProperties) : undefined}>
      <section aria-labelledby="heading-about" className="ab-hello">
        <KolamTrishul />
        <img src={ganesha} alt="Ganesha" width={88} height={88} />
        <p className="ab-role">
          {profile.role}
          <br />
          {profile.location}
        </p>
        <h1 id="heading-about">
          <span>Hello, I’m</span> <span className="ab-name">{profile.name}</span>
        </h1>
        <PortraitPill />
        <div className="ab-copy">
          <p>I build AI products, and I use AI to build them. I started experimenting during Covid and made my first AI product, a digital book, in early 2023.</p>
          <p>Building shows me what works. Research makes me prove it.</p>
        </div>
      </section>

      <div className="ab-damaru">
        <Damaru />
      </div>

      <section aria-label="What I live by" className="ab-worship">
        <GoldLine />
      </section>
      <KolamLine />

      <section aria-labelledby="heading-reads" className="ab-block">
        <h2 id="heading-reads" className="ab-h2">
          I read well <Px>outside of code.</Px>
        </h2>
        <dl className="ab-list">
          {READS.map((r) => (
            <div key={r.topic}>
              <dt>{r.topic}</dt>
              <dd>{r.where}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="heading-facts" className="ab-short">
        <div>
          <h2 id="heading-facts" className="ab-h2">In short</h2>
          <dl>
            {FACTS.map((f) => (
              <div key={f.title}>
                <dt>{f.title}</dt>
                <dd>{f.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Medallion />
      </section>

      <section id="contact" aria-labelledby="heading-contact" className="ab-contact">
        <h2 id="heading-contact" className="ab-h2">
          Building something <Px>with AI?</Px>
        </h2>
        <a className="ab-mail" href={`mailto:${profile.email}`}>{profile.email}</a>
        <ul>
          {profile.footerLinks.filter((l) => l.href.startsWith("http")).map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
