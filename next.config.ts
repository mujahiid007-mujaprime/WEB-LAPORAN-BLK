import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/templates/[id]": ["./private-templates/**/*"],
  },
};

export default nextConfig;
