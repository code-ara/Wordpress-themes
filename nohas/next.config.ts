import type { NextConfig } from "next";

// Static export is opt-in (used for the GitHub Pages build only).
// Normal `next dev` / `next build` / `next start` behave exactly as before.
const isStaticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = isStaticExport
  ? {
      output: "export",
      basePath,
      trailingSlash: true,
      images: { unoptimized: true },
    }
  : {};

export default nextConfig;
