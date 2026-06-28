import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@qa/ui', '@qa/types', '@qa/utils'],
};

export default nextConfig;
