#!/bin/bash
# GCP環境セットアップスクリプト

set -e

PROJECT_ID=${1:-"your-project-id"}
REGION=${2:-"asia-northeast1"}
DB_INSTANCE_NAME="mealana-db"
DB_NAME="mealana"
DB_USER="postgres"
DB_PASSWORD=${3:-"change-this-password"}

echo "GCP環境をセットアップします..."
echo "プロジェクトID: $PROJECT_ID"
echo "リージョン: $REGION"

# プロジェクトを設定
gcloud config set project $PROJECT_ID

# Cloud SQLインスタンスを作成（最小構成でコスト最適化）
echo "Cloud SQLインスタンスを作成中..."
gcloud sql instances create $DB_INSTANCE_NAME \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=$REGION \
  --root-password=$DB_PASSWORD \
  --storage-type=SSD \
  --storage-size=10GB \
  --backup-start-time=03:00 \
  --enable-bin-log \
  --maintenance-window-day=SUN \
  --maintenance-window-hour=04

# データベースを作成
echo "データベースを作成中..."
gcloud sql databases create $DB_NAME \
  --instance=$DB_INSTANCE_NAME

# 接続情報を取得
CONNECTION_NAME=$(gcloud sql instances describe $DB_INSTANCE_NAME --format="value(connectionName)")

echo ""
echo "セットアップ完了！"
echo ""
echo "接続情報:"
echo "  Cloud SQL接続名: $CONNECTION_NAME"
echo "  データベース名: $DB_NAME"
echo "  ユーザー名: $DB_USER"
echo ""
echo "次のステップ:"
echo "1. データベーススキーマを適用:"
echo "   gcloud sql connect $DB_INSTANCE_NAME --user=$DB_USER"
echo "   その後、database/schema.sql と database/init_data.sql を実行"
echo ""
echo "2. Cloud Buildのsubstitutionsを設定:"
echo "   _CLOUD_SQL_CONNECTION_NAME=$CONNECTION_NAME"
echo "   _DB_PASS=$DB_PASSWORD"
echo ""

