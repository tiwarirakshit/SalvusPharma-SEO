import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'ghost' | 'lime';
export type ButtonSize = 'sm' | 'md' | 'lg';

/** Class string for `.btn` styling, usable on any element (e.g. InquiryButton). */
export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra = '') =>
  `btn btn-${variant}${size === 'md' ? '' : ` btn-${size}`} ${extra}`.trim();

export const Arrow = () => (
  <svg className="arr h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

type Common = { variant?: ButtonVariant; size?: ButtonSize; arrow?: boolean; className?: string; children: ReactNode };
/** Button/link in one: with `href` renders next/link (or <a> for external/tel/mailto), otherwise <button>. */
export function Button(props: Common & ({ href: string } & Omit<ComponentProps<'a'>, 'href' | 'children' | 'className'> | ({ href?: undefined } & Omit<ComponentProps<'button'>, 'children' | 'className'>))) {
  const { variant, size, arrow, className, children, ...rest } = props;
  const cls = buttonClass(variant, size, className);
  const inner = <>{children}{arrow && <Arrow />}</>;
  if ('href' in rest && rest.href) {
    const { href, ...a } = rest as ComponentProps<'a'> & { href: string };
    return /^(https?:|mailto:|tel:)/.test(href)
      ? <a href={href} className={cls} rel="noopener" {...a}>{inner}</a>
      : <Link href={href} className={cls} {...a}>{inner}</Link>;
  }
  const { href: _h, ...b } = rest as ComponentProps<'button'> & { href?: undefined }; // eslint-disable-line @typescript-eslint/no-unused-vars
  return <button type="button" className={cls} {...b}>{inner}</button>;
}
