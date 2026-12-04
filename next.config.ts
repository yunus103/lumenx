import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
    return [{ source: "/3d/:version(v[0-9]+)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};

export default nextConfig;
