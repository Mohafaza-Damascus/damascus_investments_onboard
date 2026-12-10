import type { NextConfig } from "next";

// عنوان الباك إند (Laravel). على Railway حطّه بمتغير BACKEND_ORIGIN
// مثال: https://back-production-xxxx.up.railway.app  (بدون / بالآخر)
const backend = (process.env.BACKEND_ORIGIN || "http://127.0.0.1:8000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  devIndicators: false,
  // قاعدة وحدة بتمرّر كل /api/* للباك إند.
  // الـ / بالآخر ضروري لـ Django، و Laravel بيتجاهلها فبتشتغل مع الاتنين.
  rewrites: async () => [
    {
      source: "/api/:path*",
      destination: `${backend}/api/:path*/`,
    },
  ],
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
