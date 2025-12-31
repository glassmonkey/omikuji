#!/bin/bash
set -e

# Rustのインストール
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y

# 環境変数の読み込み（重要！）
source "$HOME/.cargo/env"

# wasm32ターゲットの追加
rustup target add wasm32-unknown-unknown

# wasm-packのインストール
curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh -s -- -y

# ビルド実行
pnpm run build

