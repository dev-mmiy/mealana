# Mealana - 食事栄養成分分析アプリ

食事の写真を撮って、そこから使われている食材を判定し、栄養成分を計算するアプリケーションです。

## 機能

- 📸 食事の写真をアップロード
- 🔍 AIによる食材の自動判定
- 📊 栄養成分の自動計算と表示
- 💾 食事履歴の保存

## 技術スタック

### フロントエンド
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- React

### バックエンド
- Python 3.11+
- FastAPI
- Google Gemini API (食材判定)
- 食品成分データベース (栄養成分計算)

## 開発モード設定

開発中に処理方法（ローカル/サーバー/ハイブリッド）を明示的に選択できる機能があります。

### 開発モードを有効化

プロジェクトルートに `.env.local` ファイルを作成し、以下を追加：

```bash
NEXT_PUBLIC_DEV_MODE=true
```

これにより、画像アップロード画面に処理方法の選択UIが表示されます。

- **自動**: デバイス性能とネットワーク状況に応じて自動選択
- **ローカル**: 常にローカル処理（WebGPU/WebGL）を使用
- **サーバー**: 常にサーバー処理（Gemini API）を使用
- **ハイブリッド**: ローカルとサーバーを並列実行

本番環境では `NEXT_PUBLIC_DEV_MODE=false` に設定するか、環境変数を削除してください。

## クイックスタート

### 方法1: Makefileを使用（最も簡単）

```bash
# 1. リポジトリをクローン
git clone <repository-url>
cd mealana

# 2. 環境変数を設定
# backend ディレクトリに .env を作成して GEMINI_API_KEY を設定

# 3. 依存関係をインストール（初回のみ）
make install

# 4. Docker Composeで起動
make start

# 停止する場合
make stop

# その他のコマンド
make help  # 利用可能なコマンドを表示
```

### 方法2: Docker Composeを使用

最も簡単な方法です。DockerとDocker Composeがインストールされている必要があります。

```bash
# 1. リポジトリをクローン
git clone <repository-url>
cd mealana

# 2. 環境変数を設定
# backend ディレクトリに .env を作成して GEMINI_API_KEY を設定
# プロジェクトルートに .env.local を作成（オプション、デフォルト値を使用可能）

# 3. 起動スクリプトを実行
./scripts/start.sh

# または直接 docker compose を使用
docker compose up --build
```

アプリケーションは以下で利用できます：
- フロントエンド: http://localhost:3000
- バックエンド: http://localhost:8000

停止する場合：
```bash
./scripts/stop.sh
# または
docker compose down
```

### 方法2: ローカルスクリプトを使用

Dockerを使わずにローカル環境で起動する場合：

```bash
# 1. リポジトリをクローン
git clone <repository-url>
cd mealana

# 2. 環境変数を設定（方法1と同じ）

# 3. 起動スクリプトを実行
./scripts/start-local.sh
```

このスクリプトは自動的に：
- Python仮想環境を作成・アクティベート
- 依存関係をインストール
- バックエンドとフロントエンドを起動

### 方法3: 手動セットアップ

#### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd mealana
```

#### 2. フロントエンドのセットアップ

```bash
npm install
```

#### 3. バックエンドのセットアップ

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

#### 4. 環境変数の設定

プロジェクトルートに `.env.local` を作成：
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

`backend` ディレクトリに `.env` を作成：
```
GEMINI_API_KEY=your_gemini_api_key_here
```

**Gemini APIキーの取得方法:**
1. [Google AI Studio](https://makersuite.google.com/app/apikey) にアクセス
2. Googleアカウントでログイン
3. 「Create API Key」をクリックしてAPIキーを生成
4. 生成されたAPIキーを `.env` ファイルに設定

#### 5. アプリケーションの起動

**ターミナル1 - バックエンド:**
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn main:app --reload
```

**ターミナル2 - フロントエンド:**
```bash
npm run dev
```

## 環境変数

`.env.local` (フロントエンド) と `.env` (バックエンド) を作成してください。

### フロントエンド (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### バックエンド (.env)
```
GEMINI_API_KEY=your_gemini_api_key_here
```

**Gemini APIキーの取得方法:**
1. [Google AI Studio](https://makersuite.google.com/app/apikey) にアクセス
2. Googleアカウントでログイン
3. 「Create API Key」をクリックしてAPIキーを生成
4. 生成されたAPIキーを `.env` ファイルに設定

## 使用方法

1. 上記のいずれかの方法でアプリケーションを起動
2. ブラウザで `http://localhost:3000` にアクセス
3. 食事の写真をアップロード（ドラッグ&ドロップまたはクリック）
4. AIが食材を判定し、栄養成分を計算して表示

## 環境変数の設定

### Docker Composeを使用する場合

`backend` ディレクトリに `.env` ファイルを作成：
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

プロジェクトルートに `.env.local` ファイルを作成（オプション）：
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### ローカル環境を使用する場合

`backend` ディレクトリに `.env` ファイルを作成：
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

プロジェクトルートに `.env.local` ファイルを作成：
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## CI/CD

このプロジェクトにはGitHub ActionsのCI設定が含まれています（`.github/workflows/ci.yml`）。

CIでは以下を実行します：
- フロントエンドのリントチェック
- バックエンドのリントチェック
- バックエンドのAPIテスト
- Dockerイメージのビルドテスト

## トラブルシューティング

### Docker関連

- **ポートが既に使用されている場合**: `docker-compose.yml` のポート番号を変更してください
- **ビルドエラー**: `docker compose build --no-cache` でキャッシュなしで再ビルドしてください

### ローカル環境

- **Pythonが見つからない**: Python 3.11以上がインストールされているか確認してください
- **Node.jsが見つからない**: Node.js 20以上がインストールされているか確認してください
- **依存関係のエラー**: `npm install` と `pip install -r requirements.txt` を再実行してください

