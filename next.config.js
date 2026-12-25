const nextConfig = {
  assetPrefix: process.env.NEXT_PUBLIC_ASSET_PREFIX || "",
  images: {
    domains: ["picsum.photos", "storage.yandexcloud.net", "localhost"],
  },
};

export default nextConfig;
