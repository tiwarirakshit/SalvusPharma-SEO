import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

/** Raster logo for Organization structured data (search engines do not accept every SVG). */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#ffffff' }}>
        <svg width="512" height="512" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="10" fill="#0b4f41" />
          <path d="M10 21 16 9l6 12M10 21h12" stroke="#ffffff" strokeWidth="1.6" fill="none" />
          <circle cx="16" cy="9" r="2.6" fill="#bbfd6a" /><circle cx="10" cy="21" r="2.2" fill="#ffffff" /><circle cx="22" cy="21" r="2.2" fill="#ffffff" />
        </svg>
      </div>
    ),
    { width: 512, height: 512 },
  );
}
