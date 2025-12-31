# UUID おみくじ - シンプルなレンダリング設計

このプロジェクトでは、シンプルで理解しやすいレンダリング設計を採用しています。

## 🚀 基本設計

### シンプルな原則
- **トップページから遷移**: クライアント側でWASM計算 → クライアント側でレンダリング（CSR）
- **直接アクセス**: サーバー側でWASM計算 → サーバー側でレンダリング（SSR）

複雑なキャッシュ機構やクッキーは使用せず、Next.jsの自然なレンダリングフローに従います。

## 📊 実装の詳細

### 1. トップページからの遷移（CSR）

**フロー:**
```
トップページ → UUID生成 → クライアントでWASM実行 → router.push() → 結果ページ（CSR）
```

**特徴:**
- ✅ クライアントサイドナビゲーション
- ✅ ページ遷移が高速
- ✅ サーバー負荷ゼロ
- ✅ ユーザー体験が良い

**実装:**

`apps/web/src/hooks/useOmikuji.ts`:
```typescript
const generateUuid = useCallback(async () => {
  // 1. UUID生成
  const uuid = crypto.randomUUID();
  
  // 2. クライアント側でWASM実行
  const fortune = await calculateFortuneClient(uuid);
  
  // 3. Next.jsのクライアントサイドルーティングで遷移
  router.push(`/result/${uuid}`);
}, [router]);
```

### 2. 直接アクセス（SSR）

**フロー:**
```
URL直接アクセス → サーバーでWASM実行 → HTMLレンダリング → クライアントに送信
```

**特徴:**
- ✅ SEO完全対応
- ✅ OGP画像生成
- ✅ SNSシェア対応
- ✅ 初回ロードで完全なHTML

**実装:**

`apps/web/src/app/result/[uuid]/page.tsx`:
```typescript
export default async function ResultPage({ params }: Props) {
  const { uuid } = params;
  
  if (!isValidUuid(uuid)) {
    notFound();
  }

  // サーバーサイドで運勢を計算（SSR）
  const fortune = await calculateFortune(uuid);

  return <ResultClient uuid={uuid} serverFortune={fortune} />;
}
```

`apps/web/src/app/result/[uuid]/ResultClient.tsx`:
```typescript
export default function ResultClient({ uuid, serverFortune }: ResultClientProps) {
  // サーバーから渡されたデータをそのまま使用
  const fortune = serverFortune;
  
  // UIをレンダリング
  return <div>...</div>;
}
```

## 🎯 この設計の利点

### 1. シンプルさ
- ❌ Cookieなし
- ❌ SessionStorageなし
- ❌ 複雑なキャッシュロジックなし
- ✅ Next.jsの自然なフローに従う

### 2. パフォーマンス

| アクセス方法 | 計算場所 | レンダリング | 速度 |
|------------|---------|------------|------|
| トップページ→ボタン | ブラウザ | CSR | ⚡⚡⚡ 超高速 |
| URL直接アクセス | サーバー | SSR | ⚡⚡ 高速 |

### 3. SEO & SNSシェア
- **メタデータ生成**: `generateMetadata()`で常にサーバー計算
- **OGP画像**: `/api/og`エンドポイントでサーバー計算
- **検索エンジン**: 完全なHTMLをインデックス可能

### 4. ユーザー体験
- **クライアント遷移**: 即座に結果表示、ページリロードなし
- **直接アクセス**: 確実に結果を表示、SEO対応

## 🔧 技術スタック

- **WASM**: Rust + wasm-bindgen
  - サーバー側: `apps/web/src/lib/fortune-server.ts`
  - クライアント側: `apps/web/src/lib/fortune-client.ts`
- **Next.js 14**: App Router
  - Server Components: 直接アクセス時のSSR
  - Client Components: トップページからの遷移時のCSR
- **レンダリング**: 自然なハイブリッド
  - クライアントナビゲーション → CSR
  - ページリロード・直接アクセス → SSR

## 💡 設計の哲学

### なぜシンプルに？

1. **理解しやすい**: コードを読めば何が起こっているか一目瞭然
2. **メンテしやすい**: 複雑な状態管理がない
3. **デバッグしやすい**: 問題の切り分けが容易
4. **Next.jsの哲学に従う**: フレームワークの自然なフローを活用

### トレードオフ

**あきらめたこと:**
- トップページ遷移時のWASM計算結果を結果ページで再利用
  - → 実際は問題なし（WASM計算は十分高速）

**得られたこと:**
- コードのシンプルさ
- 理解しやすさ
- メンテナンス性
- Next.jsの標準パターン

## 🎉 結論

**「シンプルイズベスト」**

複雑なキャッシュ機構を使わなくても、Next.jsの自然なレンダリングフローに従うだけで：
- トップページからの遷移は高速（CSR）
- 直接アクセスはSEO対応（SSR）
- コードはシンプルで理解しやすい

この設計で十分なパフォーマンスとユーザー体験が実現できます。



