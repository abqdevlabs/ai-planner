import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},

  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = [
        ...(Array.isArray(config.externals) ? config.externals : []),
        "jspdf",
        "jspdf-autotable",
        "docx",
        "file-saver",
        "fflate",
      ];
    }
    return config;
  },
};

export default nextConfig;
