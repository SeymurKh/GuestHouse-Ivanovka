import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['better-sqlite3'],
  // The default locale is served from /ru and / redirects there (301) in
  // src/middleware.ts. An earlier config rewrite served /ru's HTML on / as well,
  // which made two byte-identical URLs compete for the same canonical.
  async headers() {
    return [
      {
        // Baseline hardening. CSP is intentionally not set here: the app inlines
        // JSON-LD and Next's bootstrap scripts, so it needs a nonce-based policy.
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()',
          },
        ],
      },
      {
        source: '/opengraph-image',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
      {
        source: '/twitter-image',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
    ]
  },
  images: {
    // AVIF is 2-6x slower to generate on the VPS; WebP is visually comparable here
    formats: ['image/webp'],
    minimumCacheTTL: 2592000,
    // 1920 stays in the ladder: Googlebot-Image and previously indexed URLs still
    // request w=1920, and any width missing from this list makes /_next/image
    // answer 400 (broken images for crawlers). Cold 1920px variants are pre-warmed
    // by scripts/warm-images.mjs after every deploy.
    deviceSizes: [480, 640, 828, 1080, 1280, 1920],
    imageSizes: [64, 128, 256, 384],
    qualities: [50, 70, 75],
  },
};

export default nextConfig;

