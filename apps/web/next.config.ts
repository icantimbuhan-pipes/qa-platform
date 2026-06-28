import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@qa/ui', '@qa/types', '@qa/utils'],
};

export default nextConfig;
