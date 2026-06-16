/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Required so Prisma works in serverless/standalone bundles and Electron
  serverExternalPackages: ["@prisma/client", "prisma"],
}

export default nextConfig
