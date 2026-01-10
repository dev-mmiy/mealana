# データベーススキーマ

## 概要

Mealanaアプリケーション用のPostgreSQLデータベーススキーマです。

## テーブル構成

### ingredients（食材テーブル）
食材のマスタ情報を格納します。

- `id`: 主キー（SERIAL）
- `name`: 食材名（UNIQUE）
- `name_kana`: カナ名（検索用）
- `category`: カテゴリ（主食、魚介類、肉類、野菜など）
- `description`: 説明
- `unit`: 単位（デフォルト: 100g）
- `is_active`: 有効/無効フラグ
- `created_at`, `updated_at`: 作成日時、更新日時

### nutrition_data（栄養成分テーブル）
各食材の栄養成分データを格納します。

- `id`: 主キー（SERIAL）
- `ingredient_id`: 食材ID（外部キー）
- `calories`: カロリー（kcal）
- `protein`: タンパク質（g）
- `fat`: 脂質（g）
- `carbohydrate`: 炭水化物（g）
- `fiber`: 食物繊維（g）
- `sodium`: ナトリウム（mg）
- `vitamin_a`, `vitamin_c`, `calcium`, `iron`: その他の栄養成分（オプション）

## セットアップ

### ローカル環境

```bash
# PostgreSQLに接続
psql -U postgres -d mealana

# スキーマを作成
\i database/schema.sql

# 初期データを投入
\i database/init_data.sql
```

### GCP Cloud SQL

```bash
# Cloud SQLインスタンスに接続して実行
gcloud sql connect mealana-db --user=postgres
```

## ビュー

### ingredient_nutrition_view
食材と栄養成分を結合したビューです。有効な食材のみを返します。

```sql
SELECT * FROM ingredient_nutrition_view WHERE category = '主食';
```

## マイグレーション

スキーマを変更する場合は、新しいマイグレーションファイルを作成してください。

```bash
# 例: database/migrations/001_add_new_column.sql
```

