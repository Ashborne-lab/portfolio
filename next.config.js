/** @type {import('next').NextConfig} */
module.exports = {
  // Fully static site: no Next.js server in production.
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
};
