import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Aturan bawaan template agar Tailwind CSS diproses
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
