import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  // 3D assets are requested under a version segment (src/three/env.ts ASSETS): a new version is a new URL, so a
  // versioned file never changes and is cached for good
  async rewrites() {
    return [{ source: "/3d/:version(v[0-9]+)/:path*", destination: "/3d/:path*" }];
  },
  async headers() {
    return [
      // Studio keeps default headers: it embeds itself and Sanity's own origins
      { source: "/((?!studio).*)", headers: securityHeaders },
      { source: "/3d/:version(v[0-9]+)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // Unversioned files: a day in the browser spares repeat visits a revalidation request each, and a replaced
      // render still reaches everyone within a day
      { source: "/:dir(renders|brand)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

export default nextConfig;
