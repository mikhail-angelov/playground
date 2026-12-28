const nextConfig = {
  assetPrefix: process.env.NEXT_PUBLIC_ASSET_PREFIX || "",
  // Keep the first render independent of the static bucket's response time.
  experimental: { inlineCss: true },
  // Send page metadata in the initial head for all clients.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [{ source: "/&", destination: "/", permanent: true }];
  },
  images: {
    domains: ["picsum.photos", "storage.yandexcloud.net", "localhost"],
  },
};

export default nextConfig;
