import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/legacy/:path*",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
