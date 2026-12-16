// Sticky three-plate stack on main Home (DIRECTION 5 item 1, 08 MN-03).
// Plates: Constellation Lab, RuleCanvas, Learning CRC Visually. Each plate is
// position: sticky at top calc(96px + i * 60px). The CRC plate is the worked division
// from src/crcData.ts (generated and asserted by scripts/gen_crc.py); its input is an example.
import type { CSSProperties, ReactElement } from 'react';
import { CRC } from './crcData';
import { STACK } from './content';
import { ArtConstellation, ArtRuleCanvas } from './plateArt';

const hex4 = (n: number) => `0x${n.toString(16).toUpperCase().padStart(4, '0')}`;

export function CrcDivision() {
  const rows = CRC.rows;
  const colBits = 170;
  const cell = 12;
  const gap = 2;
  return (
    <svg className="plate-art plate-art-wide" viewBox="0 0 720 440" role="img"
      aria-label={`Worked CRC-16 division of an example byte, step by step, remainder ${CRC.remainderHex}`}>
      <g className="art-text">
        <text x="20" y="22">Example input: the letter A ({hex4(CRC.exampleByte)}). Not a project value.</text>
        <text x="20" y="44">Generator 0x1021 (x^16 + x^12 + x^5 + 1), init 0x0000. XOR when the top bit is 1, else shift.</text>
      </g>
      <g className="art-text">
        <text x="20" y="84">step</text>
        <text x="110" y="84">before</text>
        <text x={colBits} y="84">bits 15 to 0</text>
        <text x="420" y="84">top</text>
        <text x="470" y="84">action</text>
        <text x="600" y="84">after</text>
      </g>
      <line x1="16" y1="92" x2="704" y2="92" className="art-dim" />
      {rows.map((r, i) => {
        const y = 104 + i * 32;
        const bits = Array.from({ length: 16 }, (_, b) => (r.before >> (15 - b)) & 1);
        return (
          <g key={i}>
            <text x="20" y={y + 14} className="art-text">{i + 1}</text>
            <text x="110" y={y + 14} className="art-text">{hex4(r.before)}</text>
            {bits.map((bit, b) => (
              <rect key={b} x={colBits + b * (cell + gap)} y={y} width={cell} height={cell + 2}
                className={bit ? 'art-fill' : 'art art-dim'} />
            ))}
            <text x="420" y={y + 14} className="art-text">{r.top}</text>
            <text x="470" y={y + 14} className="art-text">{r.top ? 'xor 1021, shift' : 'shift'}</text>
            <text x="600" y={y + 14} className="art-text">{hex4(r.after)}</text>
          </g>
        );
      })}
      <line x1="16" y1="366" x2="704" y2="366" className="art-dim" />
      <text x="20" y="392" className="art-text">Remainder {CRC.remainderHex}. Checked two ways in scripts/gen_crc.py: GF(2) reduction, and the check value of 123456789 (0x31C3).</text>
    </svg>
  );
}

const ART: Record<string, () => ReactElement> = {
  'constellation-lab': ArtConstellation,
  rulecanvas: ArtRuleCanvas,
};

export function Stack() {
  return (
    <section className="stack" aria-label="Three pieces of work">
      {STACK.map((p, i) => (
        <article key={p.slug} className="stack-plate" style={{ '--i': i } as CSSProperties}
          data-m="main-plate" data-plate={i} aria-labelledby={`plate-${p.slug}`}>
          <header className="stack-head">
            <h2 id={`plate-${p.slug}`} className="stack-title">{p.title}</h2>
            <p className="stack-line">{p.line}</p>
            <ul className="stack-facts">
              {p.facts.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </header>
          <div className="stack-art">
            {p.slug === 'learning-crc-visually' ? <CrcDivision /> : (ART[p.slug] ? ART[p.slug]() : null)}
          </div>
        </article>
      ))}
    </section>
  );
}
