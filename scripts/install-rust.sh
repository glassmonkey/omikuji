#!/bin/bash
set -euo pipefail

# =============================================================================
# Rust & wasm-pack Installer for Vercel
# =============================================================================
# このスクリプトは、Vercel環境でRustとwasm-packを自動的にセットアップします。
# キャッシュを活用して、2回目以降のビルドを高速化します。
# =============================================================================

START_TIME=$(date +%s)

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🦀 Rust & wasm-pack Setup for Vercel"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# -----------------------------------------------------------------------------
# 環境変数の設定
# -----------------------------------------------------------------------------
export CARGO_HOME="${CARGO_HOME:-$HOME/.cargo}"
export RUSTUP_HOME="${RUSTUP_HOME:-$HOME/.rustup}"
export PATH="$CARGO_HOME/bin:$PATH"

echo ""
echo "📋 Environment Information:"
echo "   CARGO_HOME: $CARGO_HOME"
echo "   RUSTUP_HOME: $RUSTUP_HOME"
echo "   HOME: $HOME"
echo "   PWD: $(pwd)"

# Vercel環境の検出
if [ -n "${VERCEL:-}" ]; then
    echo "   Platform: Vercel (detected)"
else
    echo "   Platform: Local"
fi

# -----------------------------------------------------------------------------
# ヘルパー関数
# -----------------------------------------------------------------------------

# タイムスタンプ付きログ
log_with_time() {
    local current_time=$(date +%s)
    local elapsed=$((current_time - START_TIME))
    echo ""
    echo "⏱️  [+${elapsed}s] $1"
}

# リトライ付きダウンロード
retry_download() {
    local url=$1
    local max_attempts=3
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        echo "   Attempt $attempt/$max_attempts..."
        if curl --proto '=https' --tlsv1.2 -sSf --connect-timeout 30 --max-time 300 "$url" | sh -s -- "${@:2}"; then
            return 0
        fi
        
        if [ $attempt -lt $max_attempts ]; then
            echo "   ⚠️  Download failed, retrying in 5 seconds..."
            sleep 5
        fi
        
        attempt=$((attempt + 1))
    done
    
    echo "   ❌ Failed after $max_attempts attempts"
    return 1
}

# -----------------------------------------------------------------------------
# Rustのインストール
# -----------------------------------------------------------------------------

log_with_time "Checking Rust installation..."

if command -v rustc &> /dev/null && command -v cargo &> /dev/null; then
    RUST_VERSION=$(rustc --version)
    CARGO_VERSION=$(cargo --version)
    echo "   ✓ Rust is already installed"
    echo "     rustc: $RUST_VERSION"
    echo "     cargo: $CARGO_VERSION"
    RUST_ALREADY_INSTALLED=true
else
    RUST_ALREADY_INSTALLED=false
    log_with_time "Installing Rust toolchain..."
    
    echo "   Target: stable-$(uname -m)-unknown-linux-gnu"
    echo "   Profile: minimal (for faster installation)"
    
    if retry_download "https://sh.rustup.rs" -y \
        --default-toolchain stable \
        --profile minimal \
        --no-modify-path \
        --quiet; then
        
        # 環境変数の読み込み
        if [ -f "$CARGO_HOME/env" ]; then
            # shellcheck source=/dev/null
            source "$CARGO_HOME/env"
        fi
        
        # インストール確認
        if command -v rustc &> /dev/null; then
            echo "   ✓ Rust installed successfully"
            echo "     rustc: $(rustc --version)"
            echo "     cargo: $(cargo --version)"
        else
            echo "   ❌ Failed to verify Rust installation"
            echo "   Debugging information:"
            echo "     CARGO_HOME exists: $([ -d "$CARGO_HOME" ] && echo 'yes' || echo 'no')"
            echo "     cargo binary exists: $([ -f "$CARGO_HOME/bin/cargo" ] && echo 'yes' || echo 'no')"
            [ -d "$CARGO_HOME/bin" ] && ls -la "$CARGO_HOME/bin/" || true
            exit 1
        fi
    else
        echo "   ❌ Failed to install Rust"
        exit 1
    fi
fi

# -----------------------------------------------------------------------------
# wasm32-unknown-unknown ターゲットの追加
# -----------------------------------------------------------------------------

log_with_time "Checking wasm32-unknown-unknown target..."

# ターゲットが既にインストールされているか確認
if rustup target list --installed | grep -q "wasm32-unknown-unknown"; then
    echo "   ✓ wasm32-unknown-unknown target is already installed"
else
    echo "   📦 Adding wasm32-unknown-unknown target..."
    if rustup target add wasm32-unknown-unknown --toolchain stable; then
        echo "   ✓ wasm32-unknown-unknown target added successfully"
    else
        echo "   ❌ Failed to add wasm32-unknown-unknown target"
        exit 1
    fi
fi

# -----------------------------------------------------------------------------
# wasm-packのインストール
# -----------------------------------------------------------------------------

log_with_time "Checking wasm-pack installation..."

if command -v wasm-pack &> /dev/null; then
    WASM_PACK_VERSION=$(wasm-pack --version)
    echo "   ✓ wasm-pack is already installed: $WASM_PACK_VERSION"
else
    log_with_time "Installing wasm-pack..."
    
    if retry_download "https://rustwasm.github.io/wasm-pack/installer/init.sh" --force; then
        # PATHの再確認
        export PATH="$CARGO_HOME/bin:$HOME/.cargo/bin:$PATH"
        
        if command -v wasm-pack &> /dev/null; then
            echo "   ✓ wasm-pack installed successfully: $(wasm-pack --version)"
        else
            echo "   ❌ Failed to verify wasm-pack installation"
            echo "   Debugging information:"
            [ -d "$CARGO_HOME/bin" ] && ls -la "$CARGO_HOME/bin/" || true
            exit 1
        fi
    else
        echo "   ❌ Failed to install wasm-pack"
        exit 1
    fi
fi

# -----------------------------------------------------------------------------
# セットアップ完了
# -----------------------------------------------------------------------------

END_TIME=$(date +%s)
TOTAL_TIME=$((END_TIME - START_TIME))

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Rust setup completed successfully!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📊 Summary:"
echo "   rustc:      $(rustc --version)"
echo "   cargo:      $(cargo --version)"
echo "   wasm-pack:  $(wasm-pack --version)"
echo "   Target:     wasm32-unknown-unknown ✓"
echo ""
echo "⏱️  Total time: ${TOTAL_TIME}s"

if [ "$RUST_ALREADY_INSTALLED" = true ]; then
    echo "   ⚡ Used cached Rust installation (fast!)"
fi

echo ""
echo "🚀 Ready to build WASM!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

