export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://salvuspharma.com').replace(/\/$/, '');
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP ?? '919999999999';
export const SITE_NAME = 'Salvus Pharma';
export const SITE_TAGLINE = 'WHO-GMP certified pharma manufacturer, PCD franchise and third-party manufacturing partner';
export const API_URL = process.env.API_URL ?? 'http://localhost:4000/api/v1';
export const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
export const abs = (path: string) => `${SITE_URL}${path === '/' ? '' : path}`;
export const waLink = (text = 'Hello Salvus Pharma, I would like to enquire about a PCD franchise.') =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
