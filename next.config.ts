import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [];
  },
  turbopack: {
    root: __dirname,
  },
  images: {
    qualities: [75, 85],
  },
  experimental: {
    agentUpgrade: "security",
    serverActions: {
      bodySizeLimit: "30mb",
    },
  },
};

export default nextConfig;
