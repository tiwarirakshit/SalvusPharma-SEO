// WCAG 2.x contrast check for tokens.css (:root = light, .theme-dark = dark). Exit 1 on failure.
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const block = (sel) => { const i = css.indexOf(`\n${sel} {`); return css.slice(i, css.indexOf('\n}', i)); };
const parse = (b) => Object.fromEntries([...b.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2]]));
const light = parse(block(':root'));
const tok = { light, dark: { ...light, ...parse(block('.theme-dark')) } };
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// [fg, bg, min]
const pairs = [
  ['ink', 'bg', 4.5], ['ink', 'surface', 4.5], ['ink-2', 'bg', 4.5], ['ink-2', 'surface', 4.5], ['ink-2', 'surface-2', 4.5],
  ['muted', 'bg', 4.5], ['muted', 'surface', 4.5], ['muted', 'surface-2', 4.5],
  ['primary-ink', 'primary', 4.5], ['primary-ink', 'primary-hover', 4.5], ['primary', 'bg', 4.5], ['primary', 'surface', 4.5], ['primary', 'primary-soft', 4.5],
  ['accent', 'bg', 4.5], ['accent', 'surface', 4.5], ['accent', 'accent-soft', 4.5], ['link', 'bg', 4.5], ['link', 'surface', 4.5],
  ['violet', 'bg', 4.5], ['violet', 'surface', 4.5], ['danger', 'surface', 4.5], ['danger', 'bg', 4.5], ['success', 'surface', 4.5],
  ['warn', 'warn-soft', 4.5], ['lime-ink', 'lime', 4.5], ['ring', 'bg', 3], ['ring', 'surface', 3], ['border', 'bg', 1.1],
];
let bad = 0;
for (const mode of ['light', 'dark']) for (const [f, b, min] of pairs) {
  const r = ratio(tok[mode][f], tok[mode][b]);
  const ok = r >= min; if (!ok) bad++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${mode.padEnd(5)} ${f} on ${b} ${r.toFixed(2)} (min ${min})`);
}
console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
