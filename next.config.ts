import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Esportazione statica: il sito è pubblicato su GitHub Pages (nessun server Next).
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
