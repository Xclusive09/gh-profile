import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // The root ESLint config covers this app.
  eslint: { ignoreDuringBuilds: true },
  outputFileTracingRoot: join(dirname(fileURLToPath(import.meta.url)), '../..'),
  // Runs on the server only and loads Node built-ins, so don't bundle it.
  serverExternalPackages: ['gh-profile'],
};

export default nextConfig;
