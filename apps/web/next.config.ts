import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // Pages rendered on demand (thousands of entity x place URLs) stay in the in-memory cache.
  // Writing each to disk filled the hosting account's file (inode) quota.
  experimental: { cpus: 2, workerThreads: true, isrFlushToDisk: false },
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }, { protocol: 'http', hostname: 'localhost' }] },
  async rewrites() {
    return {
      beforeFiles: [{ source: '/blog/:slug.md', destination: '/blog-md/:slug' }],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};
export default nextConfig;
