import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  serverExternalPackages: ['better-sqlite3'],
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
    // The VPS takes ~4s to generate a cold 1920px variant, so we cap the ladder at
    // 1280px and keep the smaller steps that phones actually request.
    deviceSizes: [480, 828, 1280],
    imageSizes: [64, 128, 256, 384],
    qualities: [60, 75],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
