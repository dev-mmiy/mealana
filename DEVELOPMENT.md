# 開発モード機能

## 概要

開発中に処理方法（ローカル/サーバー/ハイブリッド）を明示的に選択できる機能です。

## 有効化方法

### 1. 環境変数の設定

プロジェクトルートに `.env.local` ファイルを作成：

```bash
# 開発モードを有効化
NEXT_PUBLIC_DEV_MODE=true

# API URL
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 2. 開発サーバーの再起動

環境変数を変更した場合は、開発サーバーを再起動してください：

```bash
# Next.jsを停止（Ctrl+C）して再起動
npm run dev
```

## 使用方法

開発モードが有効になると、画像アップロード画面に処理方法の選択UIが表示されます。

### 選択可能な処理方法

1. **🔄 自動** (auto)
   - デバイス性能とネットワーク状況に応じて自動選択
   - デフォルトの動作

2. **🔒 ローカル** (local)
   - 常にローカル処理（WebGPU/WebGL）を使用
   - プライバシー保護、オフライン対応

3. **☁️ サーバー** (server)
   - 常にサーバー処理（Gemini API）を使用
   - 高精度、安定性

4. **🔄 ハイブリッド** (hybrid)
   - ローカルとサーバーを並列実行
   - 結果を統合して表示

## 本番環境での設定

本番環境では開発モードを無効化してください：

```bash
# .env.local または環境変数で
NEXT_PUBLIC_DEV_MODE=false
```

または、環境変数を設定しない（デフォルトで無効）

## 実装詳細

- **コンポーネント**: `components/ProcessingMethodSelector.tsx`
- **設定**: `app/page.tsx` の `DEV_MODE_ENABLED` 定数
- **ルーター**: `lib/ml/router.ts` の `UserPreferences.explicitChoice`

## トラブルシューティング

### UIが表示されない

1. `.env.local` ファイルが存在するか確認
2. `NEXT_PUBLIC_DEV_MODE=true` が設定されているか確認
3. 開発サーバーを再起動

### 選択が反映されない

- ブラウザのコンソールでエラーを確認
- ネットワークタブでAPIリクエストを確認

