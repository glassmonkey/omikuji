# UUID Omikuji WASM

UUID処理と運勢計算をWebAssemblyで実装したパッケージです。

## ビルド方法

```bash
pnpm build
```

## 機能

- `generate_uuid()`: ランダムなUUID v4を生成
- `parse_uuid(uuid_str)`: UUID文字列をパース・検証
- `calculate_fortune(uuid_str)`: UUIDから運勢を計算
- `get_uuid_info(uuid_str)`: UUIDの詳細情報を取得

## 必要な環境

- Rust (rustup経由でインストール推奨)
- wasm-pack (`cargo install wasm-pack`)


