#!/bin/bash
set -e

echo "🦀 Setting up Rust for Vercel build..."

# Vercel環境変数の設定
export CARGO_HOME="${CARGO_HOME:-$HOME/.cargo}"
export RUSTUP_HOME="${RUSTUP_HOME:-$HOME/.rustup}"
export PATH="$CARGO_HOME/bin:$PATH"

echo "Environment variables:"
echo "  CARGO_HOME=$CARGO_HOME"
echo "  RUSTUP_HOME=$RUSTUP_HOME"
echo "  PATH=$PATH"

# Rustがインストールされているか確認
if command -v rustc &> /dev/null; then
    echo "✓ Rust is already installed: $(rustc --version)"
else
    echo "📦 Installing Rust..."
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y \
        --default-toolchain stable \
        --profile minimal \
        --no-modify-path
    
    # 環境変数の読み込み
    if [ -f "$CARGO_HOME/env" ]; then
        source "$CARGO_HOME/env"
    fi
    
    if command -v rustc &> /dev/null; then
        echo "✓ Rust installed successfully: $(rustc --version)"
    else
        echo "❌ Failed to install Rust"
        echo "Checking if cargo binary exists..."
        ls -la "$CARGO_HOME/bin/" || true
        exit 1
    fi
fi

# wasm32ターゲットの追加
echo "📦 Adding wasm32-unknown-unknown target..."
rustup target add wasm32-unknown-unknown --toolchain stable

# wasm-packがインストールされているか確認
if command -v wasm-pack &> /dev/null; then
    echo "✓ wasm-pack is already installed: $(wasm-pack --version)"
else
    echo "📦 Installing wasm-pack..."
    curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh -s -- --force
    
    if command -v wasm-pack &> /dev/null; then
        echo "✓ wasm-pack installed successfully: $(wasm-pack --version)"
    else
        echo "❌ Failed to install wasm-pack"
        echo "Checking cargo bin directory..."
        ls -la "$CARGO_HOME/bin/" || true
        exit 1
    fi
fi

echo "✅ Rust setup complete!"
echo "   - Rust: $(rustc --version)"
echo "   - Cargo: $(cargo --version)"
echo "   - wasm-pack: $(wasm-pack --version)"

# 環境変数を永続化（次のステップで使えるようにする）
echo "export CARGO_HOME=$CARGO_HOME" >> $HOME/.profile || true
echo "export RUSTUP_HOME=$RUSTUP_HOME" >> $HOME/.profile || true
echo "export PATH=\"$CARGO_HOME/bin:\$PATH\"" >> $HOME/.profile || true

