/** @type {import('next').NextConfig} */
const withPWA = require('next-pwa')({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development'
});

const isSharePointStatic = process.env.SHAREPOINT_STATIC === 'true';
const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const normalizedBasePath = rawBasePath
  ? `/${rawBasePath.replace(/^\/+|\/+$/g, '')}`
  : '';

module.exports = withPWA({
  reactStrictMode: true,
  experimental: { typedRoutes: true },
  output: isSharePointStatic ? 'export' : undefined,
  trailingSlash: isSharePointStatic,
  images: { unoptimized: isSharePointStatic },
  basePath: normalizedBasePath || undefined,
  assetPrefix: normalizedBasePath ? `${normalizedBasePath}/` : undefined
});
