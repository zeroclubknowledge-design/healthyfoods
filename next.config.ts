import type { NextConfig } from 'next';
import { s3ForcePathStyle } from './features/keystone/lib/s3-storage';

function hostOf(url?: string) {
  try { return url ? new URL(url).hostname : ''; } catch { return ''; }
}
const s3Hostname = hostOf(process.env.S3_ENDPOINT);
const publicHostname = hostOf(process.env.S3_PUBLIC_URL);

const nextConfig: NextConfig = {
  // A second instance (e.g. a test copy on another port) can build into its own folder.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  reactCompiler: true,
  serverExternalPackages: ['graphql'],
  async redirects() {
    return [{ source: '/favicon.ico', destination: '/brand/healthy-foods-icon.png', permanent: true }];
  },
  // Workaround since we diverged from Keystone reltionship and document views
  // typescript: {
  //   ignoreBuildErrors: true,
  // },
  images: {
    remotePatterns: [
      ...(s3Hostname
        ? [{
            protocol: 'https' as const,
            // Virtual-hosted buckets serve images from <bucket>.<endpoint host>
            hostname: s3ForcePathStyle(process.env.S3_ENDPOINT) ? s3Hostname : `${process.env.S3_BUCKET_NAME}.${s3Hostname}`,
            port: '',
            pathname: '/**',
          }]
        : []),
      // Public photo bucket, e.g. Supabase Storage.
      ...(publicHostname ? [{ protocol: 'https' as const, hostname: publicHostname, port: '', pathname: '/**' }] : []),
    ],
  },
};

export default nextConfig;