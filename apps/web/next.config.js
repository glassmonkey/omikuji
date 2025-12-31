/** @type {import('next').NextConfig} */
const nextConfig = {
  // 外部パッケージとしてWASMパッケージを扱う（サーバーサイドのみ）
  experimental: {
    serverComponentsExternalPackages: ['uuid-omikuji-wasm'],
  },
};

module.exports = nextConfig;


