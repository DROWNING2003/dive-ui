import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX({
  macro: {
    include: ["src/lib/source.ts"],
  },
});

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default withMDX(config);
