import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const api = process.env.JATRAFLOW_API_URL ?? "http://127.0.0.1:3001/api/v1";
    return [{
      source: "/api/users/:action(login|register|forgot-password)",
      destination: `${api}/users/:action`,
    }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
