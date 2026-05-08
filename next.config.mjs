/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { dev }) => {
    // Windows 下 .next 内 webpack 持久缓存偶发损坏会导致 chunk / CSS 404，页面只剩「纯 HTML」观感
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
