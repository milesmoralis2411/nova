import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disabled intentionally: React StrictMode double-invokes effects in dev,
  // which breaks the Sandpack preview iframe/bundler handshake (the preview
  // gets stuck "loading"). Sandpack + Monaco are the reason many Next apps
  // turn this off. Production builds are unaffected either way.
  reactStrictMode: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default nextConfig;
