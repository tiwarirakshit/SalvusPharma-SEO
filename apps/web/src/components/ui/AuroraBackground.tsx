/** Animated mesh (3 drifting radial blobs, transform-only) + optional hairline grid + noise. Place inside a `relative` section with `.theme-dark` for the hero look. */
export function AuroraBackground({ grid = true, noise = true }: { grid?: boolean; noise?: boolean }) {
  return (
    <div aria-hidden className={`aurora ${noise ? 'noise' : ''}`}>
      <i /><i /><i />
      {grid && <div className="hairgrid absolute inset-0" />}
    </div>
  );
}
