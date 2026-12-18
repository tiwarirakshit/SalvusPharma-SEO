import type { CSSProperties } from 'react';

/** Deterministic PRNG from a string seed (xmur3 + mulberry32). Same seed => same molecule, server and client. */
export function seeded(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = Math.imul(h ^ (h >>> 16), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

interface Atom { x: number; y: number; hetero: boolean; r: number }
type Bond = [number, number, boolean];

function build(seed: string) {
  const rnd = seeded(seed);
  const atoms: Atom[] = []; const bonds: Bond[] = [];
  const add = (x: number, y: number) => atoms.push({ x, y, hetero: false, r: 1 }) - 1;
  // one hexagonal ring (60% a second fused ring)
  const rot = rnd() * Math.PI;
  const ring = (cx: number, cy: number, skip?: number[]) => {
    const ids: number[] = [];
    for (let k = 0; k < 6; k++) { const a = rot + (k * Math.PI) / 3; ids.push(add(cx + Math.cos(a), cy + Math.sin(a))); }
    for (let k = 0; k < 6; k++) bonds.push([ids[k], ids[(k + 1) % 6], k % 2 === 0 && !skip?.includes(k)]);
    return ids;
  };
  const r1 = ring(0, 0);
  if (rnd() < 0.6) {
    // fused ring sharing the edge r1[0]-r1[1]: mirror ring centre across that edge
    const mx = (atoms[r1[0]].x + atoms[r1[1]].x) / 2, my = (atoms[r1[0]].y + atoms[r1[1]].y) / 2;
    const cx = mx * 2, cy = my * 2;
    const ids: number[] = [r1[1], r1[0]];
    for (let k = 2; k < 6; k++) { const a = rot + (k * Math.PI) / 3 + Math.PI; ids.push(add(cx + Math.cos(a), cy + Math.sin(a))); }
    for (let k = 0; k < 6; k++) if (k >= 1 && k <= 4) bonds.push([ids[k], ids[k + 1], k % 2 === 1]);
    bonds.push([ids[5], ids[0], false]);
  }
  // substituent chains with zigzag, from outward-facing ring atoms
  const free = atoms.map((_, i) => i).filter(() => rnd() < 0.55).slice(0, 4);
  for (const f of free) {
    let { x, y } = atoms[f];
    let ang = Math.atan2(y - atoms[0].y, x - atoms[0].x);
    let prev = f; const len = 1 + Math.floor(rnd() * 3);
    for (let s = 0; s < len; s++) {
      ang += (s % 2 ? 1 : -1) * (Math.PI / 3);
      x += Math.cos(ang); y += Math.sin(ang);
      const id = add(x, y); bonds.push([prev, id, rnd() < 0.2]); prev = id;
      if (rnd() < 0.3) { const bx = x + Math.cos(ang + Math.PI / 2), by = y + Math.sin(ang + Math.PI / 2); const b = add(bx, by); bonds.push([id, b, rnd() < 0.5]); }
    }
  }
  for (const a of atoms) { a.hetero = rnd() < 0.2; a.r = a.hetero ? 1.25 : 0.85 + rnd() * 0.25; }
  const xs = atoms.map((a) => a.x), ys = atoms.map((a) => a.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const s = 150 / Math.max(maxX - minX, maxY - minY, 2);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const f1 = (n: number) => Math.round(n * 10) / 10;
  return {
    atoms: atoms.map((a) => ({ x: f1(100 + (a.x - cx) * s), y: f1(100 + (a.y - cy) * s), hetero: a.hetero, r: f1(a.r * s * 0.13) })),
    bonds,
  };
}

/**
 * Seeded generative ball-and-stick molecule (server component, <4KB SVG). Replaces stock photography.
 * Colors: bonds = currentColor, carbons = var(--mol-a, --accent), hetero atoms = var(--mol-b, --lime). Set them on a parent.
 */
export function MoleculeArt({ seed, className, animate, title, labelled = false }: {
  seed: string; className?: string; animate?: 'spin' | 'float'; title?: string; labelled?: boolean;
}) {
  const { atoms, bonds } = build(seed);
  return (
    <svg viewBox="0 0 200 200" className={className} role={labelled ? 'img' : undefined} aria-label={labelled ? title ?? `Molecule structure ${seed}` : undefined} aria-hidden={labelled ? undefined : true} focusable="false">
      <g className={animate === 'spin' ? 'mol-spin' : animate === 'float' ? 'mol-float' : undefined} style={animate === 'spin' ? ({ transformBox: 'view-box' } as CSSProperties) : undefined}>
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7">
          {bonds.map(([a, b, dbl], i) => {
            const A = atoms[a], B = atoms[b];
            if (!dbl) return <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} />;
            const dx = B.y - A.y, dy = A.x - B.x, l = Math.hypot(dx, dy) || 1, ox = (dx / l) * 2.4, oy = (dy / l) * 2.4;
            return <g key={i}><line x1={A.x + ox} y1={A.y + oy} x2={B.x + ox} y2={B.y + oy} /><line x1={A.x - ox} y1={A.y - oy} x2={B.x - ox} y2={B.y - oy} /></g>;
          })}
        </g>
        {atoms.map((a, i) => (
          <g key={i}>
            <circle cx={a.x} cy={a.y} r={a.r} fill={a.hetero ? 'var(--mol-b, var(--lime))' : 'var(--mol-a, var(--accent))'} />
            <circle cx={a.x - a.r * 0.3} cy={a.y - a.r * 0.3} r={a.r * 0.32} fill="#fff" opacity="0.4" />
          </g>
        ))}
      </g>
    </svg>
  );
}

const hashHue = (s: string) => { const r = seeded(s + '#hue')(); return r < 0.8 ? 150 + r * 50 : 280 + (r - 0.8) * 100; };

/**
 * Product / molecule / blog placeholder tile: category-hue mesh + noise + seeded molecule + serif initial. Reserves its aspect ratio (no CLS).
 * `hue` overrides the seeded hue (0-360, ~150-200 = greens).
 */
export function ArtTile({ seed, label, hue, className = '', aspect = '4 / 3', animate, molecule = true }: {
  seed: string; label?: string; hue?: number; className?: string; aspect?: string; animate?: 'spin' | 'float'; molecule?: boolean;
}) {
  const h = hue ?? hashHue(seed);
  return (
    <div className={`noise relative isolate overflow-hidden ${className}`} aria-hidden style={{ aspectRatio: aspect, '--h': h, background: `radial-gradient(90% 80% at 15% 0%, oklch(0.62 0.13 var(--h) / 0.55), transparent 60%), radial-gradient(70% 70% at 100% 100%, oklch(0.78 0.18 130 / 0.35), transparent 65%), var(--surface-2)` } as CSSProperties}>
      {molecule && <MoleculeArt seed={seed} animate={animate} className="absolute inset-[8%] h-[84%] w-[84%] text-ink" />}
      {label && <span className="serif absolute bottom-2 left-4 text-5xl leading-none text-ink opacity-90">{label.trim().charAt(0).toUpperCase()}</span>}
    </div>
  );
}
