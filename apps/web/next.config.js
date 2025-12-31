/** @type {import('next').NextConfig} */
const nextConfig = {
  // 外部パッケージとしてWASMパッケージを扱う（サーバーサイドのみ）
  experimental: {
    serverComponentsExternalPackages: ['uuid-omikuji-wasm'],
  },
  // WebAssemblyのサポート設定
  webpack: (config, { isServer }) => {
    if (isServer) {
      // サーバーサイド: WASMパッケージを外部依存として扱う
      // wasm-pack build --target web で生成されたモジュールを使用
      config.externals = config.externals || [];
      config.externals.push({
        'uuid-omikuji-wasm': 'commonjs uuid-omikuji-wasm',
      });
    } else {
      // クライアントサイド: フォールバック設定のみ
      // webターゲットではWASMファイルはfetchで動的に読み込まれるため、
      // webpack のWebAssemblyサポートは不要
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }

    return config;
  },
};

module.exports = nextConfig;


