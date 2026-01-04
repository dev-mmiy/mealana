#!/bin/bash

# 色の定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${GREEN}Mealana アプリケーションをローカルで起動します...${NC}"

# 環境変数ファイルの確認
if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}警告: backend/.env ファイルが見つかりません${NC}"
    echo -e "${YELLOW}backend/.env ファイルを作成して、GEMINI_API_KEYを設定してください${NC}"
    read -p "続行しますか？ (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}警告: .env.local ファイルが見つかりません${NC}"
    echo -e "${YELLOW}.env.local ファイルを作成して、NEXT_PUBLIC_API_URLを設定してください${NC}"
    read -p "続行しますか？ (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Pythonがインストールされているか確認
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}エラー: Python3がインストールされていません${NC}"
    exit 1
fi

# Node.jsがインストールされているか確認
if ! command -v node &> /dev/null; then
    echo -e "${RED}エラー: Node.jsがインストールされていません${NC}"
    exit 1
fi

# バックエンドのセットアップ
echo -e "${BLUE}バックエンドのセットアップを開始...${NC}"
cd backend

if [ ! -d "venv" ]; then
    echo -e "${YELLOW}仮想環境を作成中...${NC}"
    python3 -m venv venv
fi

echo -e "${YELLOW}仮想環境をアクティベート中...${NC}"
source venv/bin/activate

echo -e "${YELLOW}依存関係をインストール中...${NC}"
pip install -r requirements.txt

cd ..

# フロントエンドのセットアップ
echo -e "${BLUE}フロントエンドのセットアップを開始...${NC}"
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}依存関係をインストール中...${NC}"
    npm install
fi

# バックエンドをバックグラウンドで起動
echo -e "${GREEN}バックエンドを起動中...${NC}"
cd backend
source venv/bin/activate
uvicorn main:app --reload > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# フロントエンドを起動
echo -e "${GREEN}フロントエンドを起動中...${NC}"
echo -e "${GREEN}アプリケーションは http://localhost:3000 で利用できます${NC}"
echo -e "${YELLOW}停止するには Ctrl+C を押してください${NC}"

# クリーンアップ関数
cleanup() {
    echo -e "\n${YELLOW}アプリケーションを停止中...${NC}"
    kill $BACKEND_PID 2>/dev/null
    echo -e "${GREEN}停止しました${NC}"
    exit 0
}

# シグナルハンドラーを設定
trap cleanup SIGINT SIGTERM

# フロントエンドを起動（フォアグラウンド）
npm run dev

