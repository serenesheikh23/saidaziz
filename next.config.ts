import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [];
  },
  turbopack: {
    root: __dirname,
  },
  experimental: {
    agentUpgrade: "security",
    serverActions: {
      bodySizeLimit: "30mb",
    },
  },
};

export default nextConfig;
