import type { NextConfig } from "next";

// Static mode for GitHub Pages:
//   STATIC_EXPORT=1 NEXT_PUBLIC_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/repo/folder npx next build
// (the CI workflow first runs .github/scripts/prepare-static.mjs, which calls deploy/prepare-static.mjs;
//  the demo catalog is seeded lazily on first query — see ensureSeeded() in src/db/seed.ts)
const isStaticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() || "";

const nextConfig: NextConfig = isStaticExport
  ? {
      output: "export",
      trailingSlash: true,
      ...(basePath ? { basePath } : {}),
      images: { unoptimized: true },
    }
  : {};

export default nextConfig;
