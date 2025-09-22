/** @type {import('next').NextConfig} */

const nextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    turbopack: true,
    // disable React Fast Refresh error overlay in dev
    reactRefresh: false,
  },
  eslint: {
    ignoreDuringBuilds: true, // ignore ESLint errors during dev build
  },
  webpack(config, { dev }) {
    if (dev) {
      // Remove the webpack overlay for runtime errors
      config.infrastructureLogging = {
        level: 'none',
      };
    }
    return config;
  },
};


export default nextConfig;
