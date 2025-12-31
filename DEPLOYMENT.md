# デプロイガイド

## Vercelへのデプロイ手順

### 事前準備

1. **Rustとwasm-packのインストール確認**

```bash
# Rustのインストール
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# wasm-packのインストール
cargo install wasm-pack
```

2. **ローカルでビルドテスト**

```bash
# 依存関係のインストール
pnpm install

# WASMのビルド
pnpm build:wasm

# 全体のビルド
pnpm build

# ローカルで確認
pnpm dev
```

### Vercelへのデプロイ（Git連携）

#### ステップ1: GitHubにプッシュ

```bash
git init
git add .
git commit -m "Initial commit: UUID Omikuji site"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

#### ステップ2: Vercelでプロジェクト作成

1. [Vercel](https://vercel.com)にログイン
2. 「Add New...」→「Project」をクリック
3. GitHubリポジトリを選択してインポート
4. プロジェクト設定:
   - **Framework Preset**: Next.js（自動検出）
   - **Root Directory**: `./`
   - **Build Command**: `pnpm build`
   - **Install Command**: `pnpm install`
   - **Output Directory**: `apps/web/.next`（自動設定）

5. 「Deploy」をクリック

#### ステップ3: カスタムドメインの設定

1. Vercelダッシュボードでプロジェクトを選択
2. 「Settings」→「Domains」
3. `omid-kuji.dev` を追加
4. DNSレコードを設定:
   - 提供されたCNAMEまたはAレコードをドメインレジストラで設定

### Vercel CLIでのデプロイ

```bash
# Vercel CLIのインストール
npm install -g vercel

# ログイン
vercel login

# デプロイ（プレビュー）
vercel

# 本番デプロイ
vercel --prod
```

## ビルド時の注意点

### WASMビルドについて

- Vercelのビルド環境にはRustとwasm-packが**必要**です
- ビルドが失敗する場合は、以下を確認:
  1. `packages/wasm/pkg` ディレクトリがGitにコミットされているか
  2. または、Vercel環境でRustをインストールする設定を追加

### 推奨: WASMを事前ビルドしてコミット

開発の簡便性のため、ビルド済みWASMをコミットすることを推奨します:

```bash
# WASMをビルド
pnpm build:wasm

# pkgディレクトリをGitに追加
git add packages/wasm/pkg
git commit -m "Add pre-built WASM package"
git push
```

これにより、Vercelのビルド環境でRustが不要になります。

### .gitignoreの調整

`packages/wasm/pkg` をコミットする場合は、`.gitignore` から該当行を削除してください:

```diff
# .gitignore
- packages/wasm/pkg/
```

## トラブルシューティング

### ビルドエラー: "wasm-pack not found"

**解決策**: 事前ビルドしたWASMをコミットする（上記参照）

### デプロイ後にWASMが読み込めない

**原因**: Next.jsのWASM設定が不足している可能性

**確認事項**:
- `apps/web/next.config.js` でWASM実験的機能が有効か
- WASMファイルが正しくバンドルされているか

### パフォーマンス最適化

- **画像最適化**: Next.js Image コンポーネントを使用
- **キャッシング**: Vercel Edge Networkが自動的に最適化
- **WASM最適化**: `Cargo.toml` の `[profile.release]` セクションで最適化済み

## モニタリング

Vercelダッシュボードで以下を確認できます:

- **Analytics**: ページビュー、パフォーマンス
- **Logs**: ビルドログ、ランタイムログ
- **Speed Insights**: Core Web Vitals

## 環境変数（必要に応じて）

現時点では環境変数は不要ですが、将来的に追加する場合:

1. Vercelダッシュボード → Settings → Environment Variables
2. 必要な変数を追加
3. 再デプロイ

---

デプロイに関する質問は、GitHubのIssuesでお気軽にどうぞ！


