#!/bin/bash

# =============================================================================
# Debug script for troubleshooting Vercel build issues
# =============================================================================
# このスクリプトは、Vercel環境のデバッグ情報を収集します。
# =============================================================================

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔍 Vercel Build Environment Debug Info"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# -----------------------------------------------------------------------------
# System Information
# -----------------------------------------------------------------------------

echo ""
echo "📋 System Information:"
echo "   OS: $(uname -s)"
echo "   Arch: $(uname -m)"
echo "   Kernel: $(uname -r)"
echo "   Shell: $SHELL"
echo "   User: $(whoami)"
echo "   Home: $HOME"
echo "   PWD: $(pwd)"

# -----------------------------------------------------------------------------
# Environment Variables
# -----------------------------------------------------------------------------

echo ""
echo "📋 Relevant Environment Variables:"
echo "   VERCEL: ${VERCEL:-not set}"
echo "   VERCEL_ENV: ${VERCEL_ENV:-not set}"
echo "   VERCEL_URL: ${VERCEL_URL:-not set}"
echo "   CARGO_HOME: ${CARGO_HOME:-not set}"
echo "   RUSTUP_HOME: ${RUSTUP_HOME:-not set}"
echo "   PATH: $PATH"

# -----------------------------------------------------------------------------
# Disk Space
# -----------------------------------------------------------------------------

echo ""
echo "💾 Disk Space:"
df -h / | tail -n 1 | awk '{print "   Root: " $3 " used / " $2 " total (" $5 " usage)"}'
if [ -d "$HOME/.cargo" ]; then
    echo "   Cargo cache: $(du -sh $HOME/.cargo 2>/dev/null | awk '{print $1}')"
fi
if [ -d "$HOME/.rustup" ]; then
    echo "   Rustup home: $(du -sh $HOME/.rustup 2>/dev/null | awk '{print $1}')"
fi

# -----------------------------------------------------------------------------
# Node.js / pnpm
# -----------------------------------------------------------------------------

echo ""
echo "📦 Node.js & pnpm:"
if command -v node &> /dev/null; then
    echo "   Node.js: $(node --version)"
else
    echo "   Node.js: not found"
fi

if command -v pnpm &> /dev/null; then
    echo "   pnpm: $(pnpm --version)"
else
    echo "   pnpm: not found"
fi

# -----------------------------------------------------------------------------
# Rust Toolchain
# -----------------------------------------------------------------------------

echo ""
echo "🦀 Rust Toolchain:"

if command -v rustc &> /dev/null; then
    echo "   rustc: $(rustc --version)"
else
    echo "   rustc: not found"
fi

if command -v cargo &> /dev/null; then
    echo "   cargo: $(cargo --version)"
else
    echo "   cargo: not found"
fi

if command -v rustup &> /dev/null; then
    echo "   rustup: $(rustup --version)"
    echo ""
    echo "   Installed targets:"
    rustup target list --installed | sed 's/^/     - /'
else
    echo "   rustup: not found"
fi

if command -v wasm-pack &> /dev/null; then
    echo "   wasm-pack: $(wasm-pack --version)"
else
    echo "   wasm-pack: not found"
fi

# -----------------------------------------------------------------------------
# Cargo Binaries
# -----------------------------------------------------------------------------

echo ""
echo "📦 Cargo Binaries:"
if [ -d "$HOME/.cargo/bin" ]; then
    echo "   Directory: $HOME/.cargo/bin"
    echo "   Contents:"
    ls -lh "$HOME/.cargo/bin" | tail -n +2 | awk '{print "     - " $9 " (" $5 ")"}'
else
    echo "   $HOME/.cargo/bin: not found"
fi

# -----------------------------------------------------------------------------
# Project Structure
# -----------------------------------------------------------------------------

echo ""
echo "📁 Project Structure:"
echo "   Root directory:"
ls -lah | grep -E '^d' | awk '{print "     - " $9 "/"}'

if [ -d "packages/wasm" ]; then
    echo ""
    echo "   WASM package:"
    if [ -d "packages/wasm/pkg" ]; then
        echo "     - pkg/ (exists, size: $(du -sh packages/wasm/pkg 2>/dev/null | awk '{print $1}'))"
    else
        echo "     - pkg/ (not found)"
    fi
    if [ -d "packages/wasm/pkg-node" ]; then
        echo "     - pkg-node/ (exists, size: $(du -sh packages/wasm/pkg-node 2>/dev/null | awk '{print $1}'))"
    else
        echo "     - pkg-node/ (not found)"
    fi
fi

# -----------------------------------------------------------------------------
# Network Connectivity
# -----------------------------------------------------------------------------

echo ""
echo "🌐 Network Connectivity:"
if curl -s --connect-timeout 5 https://sh.rustup.rs > /dev/null 2>&1; then
    echo "   ✓ Can reach sh.rustup.rs"
else
    echo "   ✗ Cannot reach sh.rustup.rs"
fi

if curl -s --connect-timeout 5 https://rustwasm.github.io > /dev/null 2>&1; then
    echo "   ✓ Can reach rustwasm.github.io"
else
    echo "   ✗ Cannot reach rustwasm.github.io"
fi

# -----------------------------------------------------------------------------
# 完了
# -----------------------------------------------------------------------------

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Debug information collected"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
