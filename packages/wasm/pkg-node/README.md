# UUID Omikuji WASM

UUID処理と運勢計算をWebAssemblyで実装したパッケージです。CLIツールとしても使用できます。

## WASMとしてのビルド方法

```bash
pnpm build
```

## CLIとして使用する

### ビルド

```bash
cargo build --release --bin omikuji
```

### 使い方

#### 新しいUUIDを生成しておみくじを引く

```bash
cargo run --bin omikuji -- new
# または
./target/release/omikuji new
```

#### 指定したUUIDでおみくじを引く

```bash
cargo run --bin omikuji -- fortune 550e8400-e29b-41d4-a716-446655440000
# または
./target/release/omikuji fortune 550e8400-e29b-41d4-a716-446655440000
```

#### UUIDの詳細情報を表示

```bash
cargo run --bin omikuji -- info 550e8400-e29b-41d4-a716-446655440000
# または
./target/release/omikuji info 550e8400-e29b-41d4-a716-446655440000
```

#### ヘルプを表示

```bash
cargo run --bin omikuji -- --help
```

## WASM API

- `generate_uuid()`: ランダムなUUID v4を生成
- `parse_uuid(uuid_str)`: UUID文字列をパース・検証
- `calculate_fortune(uuid_str)`: UUIDから運勢を計算
- `get_uuid_info(uuid_str)`: UUIDの詳細情報を取得

## 必要な環境

- Rust (rustup経由でインストール推奨)
- wasm-pack (`cargo install wasm-pack`)


