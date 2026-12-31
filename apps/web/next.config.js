/** @type {import('next').NextConfig} */
const nextConfig = {
  // 外部パッケージとしてWASMパッケージを扱う（Node.js Runtimeのみ）
  // Edge Runtimeではバンドルに含める必要があるため、条件付きで設定
  experimental: {
    serverComponentsExternalPackages: ['uuid-omikuji-wasm', 'uuid-omikuji-wasm-2027'],
  },
  // WebAssemblyのサポート設定
  webpack: (config, { isServer, nextRuntime }) => {
    // Edge RuntimeでWASMの?module構文をサポート
    // https://vercel.com/docs/functions/runtimes/wasm
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    if (isServer) {
      // Edge RuntimeではWASMパッケージをバンドルに含める必要がある
      // Node.js Runtimeでのみ外部依存として扱う
      if (nextRuntime !== 'edge') {
        config.externals = config.externals || [];
        // uuid-omikuji-wasm とそのサブパスを外部依存として扱う
        // これにより、node_modules から直接読み込まれ、__dirname が正しく解決される
        config.externals.push({
          'uuid-omikuji-wasm': 'commonjs uuid-omikuji-wasm',
          'uuid-omikuji-wasm/node': 'commonjs uuid-omikuji-wasm/node',
          'uuid-omikuji-wasm-2027/node': 'commonjs uuid-omikuji-wasm-2027/node',
        });
      }
      // Edge RuntimeではWASMパッケージをバンドルに含める
      // webpackの設定で自動的に処理される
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


