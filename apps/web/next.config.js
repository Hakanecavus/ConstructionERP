/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  allowedDevOrigins: [
    'localhost:3000',
    'lvh.me:3000',
    '*.lvh.me:3000',
    'lvh.me',
    '*.lvh.me',
    'cavus-insaat.lvh.me',
    'admin.lvh.me',
  ],
}

module.exports = nextConfig



