import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The footer prints the commit a deploy was built from. Vercel sets
  // VERCEL_GIT_COMMIT_SHA at build time; elsewhere it is unset and the footer
  // leaves the line out rather than inventing a version.
  env: {
    NEXT_PUBLIC_COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "",
  },
  images: {
    // Serve modern formats; Next negotiates per the request's Accept header.
    formats: ["image/avif", "image/webp"],
  },
};

export default withNextIntl(nextConfig);
