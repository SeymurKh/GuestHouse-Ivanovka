import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['better-sqlite3'],
  // The home page serves the default locale in place instead of redirecting: a 301
  // from / to /ru made Google treat /ru as a duplicate of / while / itself redirected
  // to /ru (a canonical loop). Config rewrites are path-based, unlike a middleware
  // rewrite, which becomes absolute (https://localhost:3000/ru) behind the nginx
  // proxy and fails with EPROTO/500.
  async rewrites() {
    return [{ source: '/', destination: '/ru' }]
  },
  async headers() {
    return [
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
    // The VPS takes ~4s to generate a cold 1920px variant, so the ladder is capped at
    // 1280px. Extra steps (640/1080) keep a 250px tile from jumping to 828px on retina.
    deviceSizes: [480, 640, 828, 1080, 1280],
    imageSizes: [64, 128, 256, 384],
    qualities: [50, 65, 70, 75],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
