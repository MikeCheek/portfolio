/** @type {import('next').NextConfig} */
const withPlugins = require("next-compose-plugins")
const withVideos = require("next-videos")

const nextConfig = {
  devIndicators: false,
  async redirects() {
    return [{source: "/project/ragdocumentsai", destination: "/project/rag-webapp", permanent: true}]
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: ["@svgr/webpack"],
    })

    return config
  },
}

module.exports = withPlugins([withVideos], nextConfig)
