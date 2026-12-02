import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev only: allow HMR when opening the app via LAN IP (e.g. http://192.168.0.101:3000).
  allowedDevOrigins: ["192.168.0.101"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
