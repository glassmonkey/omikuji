#!/bin/bash
set -euo pipefail

# =============================================================================
# Vercel Build Script for WASM Project
# =============================================================================
# このスクリプトは、Vercel環境でのビルドプロセス全体を管理します。
# =============================================================================

# スクリプトのディレクトリを取得
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🏗️  Vercel Build Process"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📂 Working directories:"
echo "   Script: $SCRIPT_DIR"
echo "   Project root: $PROJECT_ROOT"
echo "   Current: $(pwd)"

BUILD_START=$(date +%s)

# プロジェクトルートに移動
cd "$PROJECT_ROOT"

# -----------------------------------------------------------------------------
# Step 1: Rust & wasm-pack のセットアップ
# -----------------------------------------------------------------------------

echo ""
echo "📦 Step 1/3: Setting up Rust toolchain..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

RUST_START=$(date +%s)
bash "$SCRIPT_DIR/install-rust.sh"
RUST_END=$(date +%s)
RUST_TIME=$((RUST_END - RUST_START))

echo "✓ Rust setup completed in ${RUST_TIME}s"

# Rustの環境変数を確実に設定
export CARGO_HOME="${CARGO_HOME:-$HOME/.cargo}"
export RUSTUP_HOME="${RUSTUP_HOME:-$HOME/.rustup}"
export PATH="$CARGO_HOME/bin:$PATH"

# -----------------------------------------------------------------------------
# Step 2: WASM パッケージのビルド
# -----------------------------------------------------------------------------

echo ""
echo "📦 Step 2/3: Building WASM package..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

WASM_START=$(date +%s)

# WASMパッケージディレクトリに移動
cd "$PROJECT_ROOT/packages/wasm"

echo "   Current directory: $(pwd)"
echo "   Building for web target..."
if wasm-pack build --target web --out-dir pkg --release; then
    echo "   ✓ Web target built successfully"
else
    echo "   ❌ Failed to build web target"
    exit 1
fi

echo "   Building for nodejs target..."
if wasm-pack build --target nodejs --out-dir pkg-node --release; then
    echo "   ✓ Node.js target built successfully"
else
    echo "   ❌ Failed to build nodejs target"
    exit 1
fi

# ビルド成果物の確認
echo ""
echo "   📊 Build artifacts:"
if [ -d "pkg" ]; then
    echo "   Web package:"
    ls -lh pkg/*.wasm 2>/dev/null | awk '{print "     - " $9 " (" $5 ")"}' || echo "     (no .wasm files found)"
fi
if [ -d "pkg-node" ]; then
    echo "   Node.js package:"
    ls -lh pkg-node/*.wasm 2>/dev/null | awk '{print "     - " $9 " (" $5 ")"}' || echo "     (no .wasm files found)"
fi

cd "$PROJECT_ROOT"

WASM_END=$(date +%s)
WASM_TIME=$((WASM_END - WASM_START))

echo ""
echo "✓ WASM build completed in ${WASM_TIME}s"

# -----------------------------------------------------------------------------
# Step 3: Next.js アプリケーションのビルド
# -----------------------------------------------------------------------------

echo ""
echo "📦 Step 3/3: Building Next.js application..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

NEXTJS_START=$(date +%s)

if pnpm --filter web build; then
    echo "   ✓ Next.js build successful"
else
    echo "   ❌ Next.js build failed"
    exit 1
fi

NEXTJS_END=$(date +%s)
NEXTJS_TIME=$((NEXTJS_END - NEXTJS_START))

echo "✓ Next.js build completed in ${NEXTJS_TIME}s"

# -----------------------------------------------------------------------------
# ビルド完了サマリー
# -----------------------------------------------------------------------------

BUILD_END=$(date +%s)
BUILD_TOTAL=$((BUILD_END - BUILD_START))

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Build completed successfully!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "⏱️  Build time breakdown:"
echo "   1. Rust setup:   ${RUST_TIME}s"
echo "   2. WASM build:   ${WASM_TIME}s"
echo "   3. Next.js:      ${NEXTJS_TIME}s"
echo "   ─────────────────────────"
echo "   Total:           ${BUILD_TOTAL}s"
echo ""
echo "🚀 Ready to deploy!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
