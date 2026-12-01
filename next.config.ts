import type { NextConfig } from "next";

const repoName =
    process.env.NODE_ENV === "production" ? "holiday_card_2026" : "";

const nextConfig: NextConfig = {
    output: "export",
    basePath: repoName ? `/${repoName}` : "",
    assetPrefix: repoName ? `/${repoName}/` : "",
    images: {
        unoptimized: true,
    },
};

export default nextConfig;