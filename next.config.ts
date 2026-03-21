import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {}, // satisfies Next 16 — silences the error, no migration needed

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
    return config; // ← was missing, caused webpack to receive undefined
  },
};

export default nextConfig;
