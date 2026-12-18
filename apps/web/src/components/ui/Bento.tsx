import type { ReactNode } from 'react';

export type BentoSpan = '1x1' | '2x1' | '3x1' | '4x1' | '2x2';

/** 6-col bento (2-col tablet, 1-col mobile). Children are BentoTile / SpotlightCard / TiltCard with a `span`. */
export function BentoGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bento ${className}`}>{children}</div>;
}

type TileProps = { span?: BentoSpan; className?: string; children: ReactNode; as?: 'div' | 'article' | 'li' };
const tile = (span: BentoSpan | undefined, extra: string) => `card glow-border ${span ? `b-${span}` : ''} ${extra}`;

/** Card with cursor-follow lime glow (needs <PointerFX/> in layout). Children sit above the glow. */
export function SpotlightCard({ span, className = '', children, as: Tag = 'div' }: TileProps) {
  return <Tag data-spotlight="" className={tile(span, className)}>{children}</Tag>;
}
/** Card that tilts max 4deg toward the pointer, plus spotlight. Use on bento/feature cards only, not long grids. */
export function TiltCard({ span, className = '', children, as: Tag = 'div' }: TileProps) {
  return <Tag data-tilt="" data-spotlight="" className={tile(span, className)}>{children}</Tag>;
}
/** Plain bento tile (hover lift, no pointer JS). */
export function BentoTile({ span, className = '', children, as: Tag = 'div' }: TileProps) {
  return <Tag className={tile(span, `card-hover ${className}`)}>{children}</Tag>;
}
