import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // hide the Next.js dev badge (it sat on top of the depth/loss readout)
  devIndicators: false,
  // A separate output folder for test builds, so a build never overwrites
  // files that a running `npm run dev` is using (that caused a crash on reload).
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
