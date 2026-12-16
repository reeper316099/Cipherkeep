import type { DomainRow } from '../../lib/overview';

/**
 * Home hero art: the user's own domains drawn as orbs on three slow orbits, bigger when the score is higher. It is built
 * from real data (an empty library draws only the orbits), coloured by the current mood through CSS (--mood), and hidden
 * by the "Reduce effects" switch (--fx-art). Decorative, so hidden from assistive technology; the same facts are in the
 * domain pills and the Domains list.
 */
const CX = 560;
const CY = 250;
const ORBITS: { rx: number; ry: number; tilt: number; cls: string }[] = [
  { rx: 150, ry: 70, tilt: -18, cls: 'orbit-a' },
  { rx: 250, ry: 118, tilt: 12, cls: 'orbit-b' },
  { rx: 340, ry: 170, tilt: -6, cls: 'orbit-c' },
];

export function Constellation({ domains }: { domains: DomainRow[] }) {
  const n = domains.length;
  const nodes = domains.map((d, i) => {
    const o = ORBITS[i % ORBITS.length]!;
    const a = ((i * 137.5) % 360) * (Math.PI / 180); // golden-angle spacing, so neighbours never bunch up
    const t = (o.tilt * Math.PI) / 180;
    const x0 = o.rx * Math.cos(a);
    const y0 = o.ry * Math.sin(a);
    return {
      key: d.name,
      orbit: i % ORBITS.length,
      x: CX + x0 * Math.cos(t) - y0 * Math.sin(t),
      y: CY + x0 * Math.sin(t) + y0 * Math.cos(t),
      r: 3.5 + (Math.max(0, Math.min(100, d.score)) / 100) * 9,
      lit: d.score >= 25,
    };
  });
  return (
    <svg className="constellation" viewBox="0 0 800 500" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ck-orb" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--mood)" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--mood)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {ORBITS.map((o) => (
        <ellipse
          key={o.cls}
          className="orbit-ring"
          cx={CX}
          cy={CY}
          rx={o.rx}
          ry={o.ry}
          transform={`rotate(${o.tilt} ${CX} ${CY})`}
        />
      ))}
      {n > 3 &&
        nodes.map((a, i) => {
          const b = nodes[(i + 3) % n]!;
          return <line key={`l${a.key}`} className="orbit-link" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
      {nodes.map((p) => (
        <g key={p.key} className={`orbit-node ${ORBITS[p.orbit]!.cls}`}>
          {p.lit && <circle cx={p.x} cy={p.y} r={p.r * 3.2} fill="url(#ck-orb)" opacity="0.55" />}
          <circle className="orb" cx={p.x} cy={p.y} r={p.r} opacity={p.lit ? 0.95 : 0.45} />
          <circle className="orb-sat" cx={p.x + p.r + 7} cy={p.y - p.r} r="1.8" />
        </g>
      ))}
    </svg>
  );
}
