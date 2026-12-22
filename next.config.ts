import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimize images for Vercel CDN
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ztyiroctxktfmtpsxwsh.supabase.co',
        pathname: '/storage/v1/object/public/logos/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      // A couple of logos are still served from the source directory's CDN.
      {
        protocol: 'https',
        hostname: 'cdn2.futurepedia.io',
        pathname: '/**',
      },
    ],
    // Logos live in `public/logos/` and are served locally; the remote
    // patterns above are only a safety net for the stragglers.
    deviceSizes: [40, 64, 96, 128, 256, 512],
    imageSizes: [16, 24, 32, 40, 48, 64, 96, 128],
  },

  // Security headers (also in vercel.json)
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
