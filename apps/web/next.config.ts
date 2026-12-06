import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    "@niyyahra/api-client",
    "@niyyahra/domain",
    "@niyyahra/i18n",
    "@niyyahra/tokens",
    "@niyyahra/validation",
  ],
};

export default nextConfig;
