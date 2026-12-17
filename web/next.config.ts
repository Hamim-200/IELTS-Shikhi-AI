import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Approvals and Edit profile now live inside the dashboard. Old links still work.
  async redirects() {
    return [
      { source: "/admin/approvals", destination: "/dashboard/approvals", permanent: false },
      { source: "/profile", destination: "/dashboard/profile", permanent: false },
    ];
  },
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
