# コントリビューションガイド

UUID おみくじプロジェクトへの貢献に興味を持っていただき、ありがとうございます！

## 開発環境のセットアップ

1. **必要な環境**
   - Node.js 18以上
   - pnpm 8以上
   - Rust (rustup推奨)
   - wasm-pack

2. **リポジトリのクローン**

```bash
git clone https://github.com/glassmonkey/omikuji.git
cd omikuji
```

3. **依存関係のインストール**

```bash
pnpm install
pnpm build:wasm
```

4. **開発サーバーの起動**

```bash
pnpm dev
```

## プロジェクト構成

```
omikuji/
├── apps/web/         # Next.jsフロントエンド
├── packages/wasm/    # Rust + WASMパッケージ
└── package.json      # モノレポルート
```

## 変更の提案

1. Issueを作成して議論
2. フォークしてブランチを作成
3. 変更を実装
4. テストを実行
5. プルリクエストを作成

## コーディング規約

- **TypeScript**: Next.jsの標準的なESLint設定に従う
- **Rust**: `cargo fmt` と `cargo clippy` を使用
- **コミットメッセージ**: わかりやすく簡潔に

## WASMの変更

WASMコードを変更した場合:

```bash
pnpm build:wasm
```

開発中は `pnpm build:wasm` を実行してから `pnpm dev` でテストしてください。

## テスト

現在、このプロジェクトは基本的なテストのみですが、将来的に拡張予定です。

## 質問・サポート

- GitHub Issuesで質問を投稿
- プルリクエストでのフィードバックは歓迎

ありがとうございます！🎉


