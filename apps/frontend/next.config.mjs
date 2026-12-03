/**
 * @type {import('next').NextConfig}
 *
 * Static export: the app runs as plain files (GitHub Pages). There is no
 * server at runtime — all data comes from the Firebase client SDK
 * (Firestore + Google Auth) in the browser. The NestJS backend is NOT
 * used by this deployment; it stays in the repo for local/self-hosted use.
 *
 * GitHub Pages serves a *project* site at /<repo>/, so the Pages build
 * sets PAGES_BASE_PATH=/storehub (see .github/workflows/deploy-pages.yml)
 * and NEXT_PUBLIC_BASE_PATH to the same value. Local builds leave both
 * unset and serve from /.
 */
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig = {
  reactStrictMode: true,
  output: "export",
  ...(basePath ? { basePath } : {}),
  // No next/image optimisation in a static export.
  images: { unoptimized: true },
};

export default nextConfig;
