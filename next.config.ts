import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces .next/standalone — a self-contained server with only the
  // dependencies this app actually uses, for the Docker image (see Dockerfile).
  output: "standalone",
};

export default nextConfig;
