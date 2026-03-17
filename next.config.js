/** @type {import('next').NextConfig} */
const nextConfig = {
  // Avoid Next incorrectly inferring workspace root when multiple lockfiles exist.
  outputFileTracingRoot: __dirname,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
  // Silence the punycode deprecation warning
  webpack: (config) => {
    config.resolve.fallback = { ...config.resolve.fallback, punycode: false }
    return config
  },
}

module.exports = nextConfig
