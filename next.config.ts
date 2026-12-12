import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Photo uploads arrive as a raw body (resized in the browser first), so keep the server-action limit modest.
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  async redirects() {
    return [{ source: "/favicon.ico", destination: "/brand/healthy-foods-icon.png", permanent: true }]
  },
}

export default nextConfig
