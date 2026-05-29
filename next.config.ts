import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow Clerk's remote image hostnames for user avatars
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img.clerk.com" },
      { protocol: "https", hostname: "images.clerk.dev" },
    ],
  },
};

export default nextConfig;
