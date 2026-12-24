const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  cacheStartUrl: false,
  disable: process.env.NODE_ENV === 'development',
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false, // the dev "N" badge sat on top of the retro Start button
  output: 'standalone',
  // These pages are popups on the home desktop now; old links open the matching one.
  redirects: async () =>
    ['schedule', 'code', 'privacy'].map((name) => ({
      source: `/${name}`,
      destination: `/?open=${name}`,
      permanent: false,
    })),
  transpilePackages: ['mui-tel-input'],
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'deerhacks-cms-images.s3.**',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cms.deerhacks.ca',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.discordapp.com',
        pathname: '/**',
      },
    ],
  },
}

module.exports = withPWA(nextConfig)
