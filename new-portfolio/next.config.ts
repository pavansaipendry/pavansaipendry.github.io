import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Résumé PDFs change in place, so browsers and the CDN check for a new copy every time.
  async headers() {
    return [
      {
        source: "/resume/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
    ];
  },
};

export default nextConfig;
