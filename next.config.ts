import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Parent ChatBotPencilAi/ lockfile confuses Turbopack workspace root detection
  turbopack: {
    root: path.resolve(process.cwd()),
  },
};

export default nextConfig;
