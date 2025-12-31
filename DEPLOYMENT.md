# デプロイガイド

## Vercelへのデプロイ手順

このプロジェクトは、Vercel環境で自動的にRustをセットアップしてWASMをビルドする設定が含まれています。

### 事前準備

1. **Rustとwasm-packのローカルインストール確認**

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
git add .
git commit -m "Add Vercel deployment with Rust setup"
git push origin main
```

#### ステップ2: Vercelでプロジェクト作成

1. [Vercel](https://vercel.com)にログイン
2. 「Add New...」→「Project」をクリック
3. GitHubリポジトリを選択してインポート
4. プロジェクト設定:
   - **Framework Preset**: Next.js（自動検出）
   - **Root Directory**: `./`
   - **Build Command**: `pnpm vercel-build`（自動設定）
   - **Install Command**: `pnpm install`（自動設定）
   - **Output Directory**: `apps/web/.next`（自動設定）

5. 「Deploy」をクリック

**注意**: `vercel.json`に設定が記載されているため、手動で設定する必要はありません。

#### ステップ3: カスタムドメインの設定

1. Vercelダッシュボードでプロジェクトを選択
2. 「Settings」→「Domains」
3. カスタムドメインを追加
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

## ビルドプロセスの詳細

### Rustの自動セットアップ

Vercelのビルド時に以下が自動的に実行されます：

1. `scripts/install-rust.sh` が実行される
2. Rust toolchain（stable）がインストールされる
3. `wasm32-unknown-unknown` ターゲットが追加される
4. `wasm-pack` がインストールされる
5. WASMパッケージがビルドされる
6. Next.jsアプリケーションがビルドされる

### ビルド環境変数

`vercel.json`で以下の環境変数が設定されています：

- `CARGO_HOME`: `/vercel/.cargo`
- `RUSTUP_HOME`: `/vercel/.rustup`

これにより、Rustの依存関係がVercelの適切なディレクトリに保存されます。

## トラブルシューティング

### デバッグ情報の収集

ビルドエラーが発生した場合、まず環境情報を確認してください：

```bash
# ローカル環境の確認
pnpm debug-env

# Vercel環境の確認（ビルドログに追加）
bash ./scripts/debug-env.sh
```

このスクリプトは以下の情報を表示します：
- システム情報（OS、アーキテクチャ、カーネル）
- 環境変数（CARGO_HOME、RUSTUP_HOME、PATH）
- ディスク使用量とキャッシュサイズ
- Rustツールチェーンのバージョンと設定
- インストール済みのターゲット
- プロジェクト構造
- ネットワーク接続状況

### ローカルでVercelビルドをシミュレート

Vercelと同じビルドプロセスをローカルで実行してテストできます：

```bash
# Vercelビルドスクリプトを実行
pnpm vercel-build
```

このコマンドは、以下のステップを実行します：
1. Rustとwasm-packのセットアップ（必要な場合）
2. WASMパッケージのビルド（webとnodejsターゲット）
3. Next.jsアプリケーションのビルド
4. ビルド時間の詳細なレポート

### ビルドエラー: "curl: command not found"

**原因**: Vercelの環境にcurlがインストールされていない可能性

**解決策**: Vercelは通常curlをサポートしているため、サポートに問い合わせてください

### ビルドエラー: "wasm-pack build failed"

**原因**: Rustのコンパイルエラーまたはメモリ不足

**確認事項**:
- ローカルで `pnpm build:wasm` が成功するか確認
- Vercelのビルドログでエラーメッセージを確認
- メモリが不足している場合は、Vercelのプランをアップグレード

### ビルドが遅い

**原因**: RustとWASMのビルドは初回に時間がかかります（5-10分程度）

**対処法**:
- これは正常な動作です
- Vercelはビルドキャッシュを使用するため、2回目以降は高速になります
- より高速なビルドが必要な場合は、事前ビルドしたWASMをコミットする方法（下記参照）を検討してください

### 代替方法: 事前ビルドしたWASMをコミット

より高速なビルドを実現したい場合：

```bash
# WASMをビルド
pnpm build:wasm

# .gitignoreから以下の行を削除
# packages/wasm/pkg/
# *.wasm

# pkgディレクトリをGitに追加
git add packages/wasm/pkg packages/wasm/pkg-node -f
git commit -m "Add pre-built WASM package"
git push

# vercel.jsonのbuildCommandを変更
# "buildCommand": "pnpm build"（Rustセットアップをスキップ）
```

この方法では、Vercel環境でRustをインストールする必要がなくなり、ビルド時間が大幅に短縮されます。

## パフォーマンス最適化

- **画像最適化**: Next.js Image コンポーネントを使用
- **キャッシング**: Vercel Edge Networkが自動的に最適化
- **WASM最適化**: `Cargo.toml` の `[profile.release]` セクションで最適化済み
- **ビルドキャッシュ**: Vercelは自動的にRustとnpmの依存関係をキャッシュ

## モニタリング

Vercelダッシュボードで以下を確認できます:

- **Analytics**: ページビュー、パフォーマンス
- **Logs**: ビルドログ、ランタイムログ
- **Speed Insights**: Core Web Vitals
- **Build Logs**: Rustのビルドプロセスを含む詳細なログ

## 環境変数（必要に応じて）

現時点では環境変数は不要ですが、将来的に追加する場合:

1. Vercelダッシュボード → Settings → Environment Variables
2. 必要な変数を追加
3. 再デプロイ

---

デプロイに関する質問は、GitHubのIssuesでお気軽にどうぞ！


