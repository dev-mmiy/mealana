# GCPデプロイガイド

## 概要

MealanaアプリケーションをGCP（Google Cloud Platform）にデプロイする手順です。
コスト最適化のため、最小構成でセットアップします。

## アーキテクチャ

- **Cloud Run**: コンテナベースのサーバーレス実行環境
  - バックエンド（FastAPI）
  - フロントエンド（Next.js）
  - 管理画面（Next.js）
- **Cloud SQL**: PostgreSQLデータベース（db-f1-micro）
- **Cloud Build**: CI/CDパイプライン

## コスト見積もり（月額）

- Cloud SQL (db-f1-micro): 約 $7-10
- Cloud Run (最小インスタンス0、リクエストベース): 約 $0-5（使用量による）
- Cloud Build: 約 $0-2（ビルド頻度による）
- **合計: 約 $7-17/月**（低トラフィックの場合）

## セットアップ手順

### 1. 前提条件

```bash
# gcloud CLIのインストールと認証
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

### 2. Cloud SQLインスタンスの作成

```bash
# セットアップスクリプトを実行
./gcp-setup.sh YOUR_PROJECT_ID asia-northeast1 YOUR_DB_PASSWORD

# または手動で作成
gcloud sql instances create mealana-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=asia-northeast1 \
  --root-password=YOUR_PASSWORD
```

### 3. データベーススキーマの適用

```bash
# Cloud SQLに接続
gcloud sql connect mealana-db --user=postgres

# スキーマを適用
\i database/schema.sql
\i database/init_data.sql
```

### 4. 環境変数の設定

Cloud Buildのsubstitutionsを設定：

```bash
gcloud builds submit --config=cloudbuild.yaml \
  --substitutions=_GEMINI_API_KEY=your-key,_CLOUD_SQL_CONNECTION_NAME=PROJECT:REGION:INSTANCE,_DB_PASS=password,_DB_NAME=mealana,_API_URL=https://mealana-backend-xxx.run.app
```

### 5. デプロイ

```bash
# Cloud Buildでビルドとデプロイを実行
gcloud builds submit --config=cloudbuild.yaml
```

## 環境変数

### バックエンド（Cloud Run）

- `GEMINI_API_KEY`: Gemini APIキー
- `CLOUD_SQL_CONNECTION_NAME`: Cloud SQL接続名
- `DB_USER`: データベースユーザー（通常はpostgres）
- `DB_PASS`: データベースパスワード
- `DB_NAME`: データベース名（mealana）

### フロントエンド・管理画面（Cloud Run）

- `NEXT_PUBLIC_API_URL`: バックエンドAPIのURL

## コスト最適化のポイント

1. **Cloud SQL**: db-f1-micro（最小構成）を使用
2. **Cloud Run**: 最小インスタンス数を0に設定（コールドスタートあり）
3. **自動スケーリング**: 最大インスタンス数を制限
4. **リージョン**: asia-northeast1（東京）でレイテンシーとコストのバランス

## トラブルシューティング

### データベース接続エラー

- Cloud SQL接続名が正しいか確認
- Cloud RunサービスにCloud SQL接続権限があるか確認

### ビルドエラー

- Dockerfileのパスが正しいか確認
- 環境変数のsubstitutionsが正しく設定されているか確認

## 管理画面へのアクセス

デプロイ後、管理画面は以下のURLでアクセスできます：

```
https://mealana-admin-xxxxx.run.app
```

## 更新手順

コードを更新したら、再度Cloud Buildを実行：

```bash
gcloud builds submit --config=cloudbuild.yaml
```

