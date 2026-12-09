import type { MetadataRoute } from 'next'

const SITE_URL = 'https://roomguesthouse.com'

// Allow search engines and AI assistants (search / citation), keep API out of the index.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          '*',
          'Googlebot',
          'Bingbot',
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-SearchBot',
          'PerplexityBot',
          'Applebot',
          'Google-Extended',
          'CCBot',
          'Amazonbot',
        ],
        // Runtime uploads are served by /api/files/<name>. Google resolves the most
        // specific rule, so this allow keeps admin-uploaded photos indexable while
        // the rest of the API stays closed.
        allow: ['/', '/api/files/'],
        disallow: ['/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
