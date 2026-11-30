/* Файлы из public/ по умолчанию проверяются при каждом визите. Шрифты и 3D-библиотека почти не меняются,
   медиа может обновиться: оно кешируется на день и перепроверяется в фоне. */
const cache = (value) => [{ key: "Cache-Control", value }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      { source: "/fonts/:path*", headers: cache("public, max-age=31536000, immutable") },
      { source: "/vendor/:path*", headers: cache("public, max-age=2592000") },
      { source: "/:dir(hero|reel|images)/:path*", headers: cache("public, max-age=86400, stale-while-revalidate=604800") },
    ];
  },
};

module.exports = nextConfig;
