import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  devIndicators: false,
  rewrites: () => {
    const backend = process.env.BACKEND_ORIGIN || "http://127.0.0.1:8080";
    return [
      {
        source: "/api/categories",
        destination: `${backend}/api/categories/`,
      },
      {
        source: "/api/locations",
        destination: `${backend}/api/locations/`,
      },
      {
        source: "/api/admin-areas",
        destination: `${backend}/api/admin-areas/`,
      },
      {
        source: "/api/admin-areas/:id/locations",
        destination: `${backend}/api/admin-areas/:id/locations/`,
      },
      {
        source: "/api/locations/:id/licenses",
        destination: `${backend}/api/locations/:id/licenses/`,
      },
      {
        source: "/api/license-types",
        destination: `${backend}/api/license-types/`,
      },
      {
        source: "/api/location-stats",
        destination: `${backend}/api/location-stats/`,
      },
    ];
  },
  /* config options here */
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
