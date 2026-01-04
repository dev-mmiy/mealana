#!/bin/bash

# 色の定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}Mealana アプリケーションを起動します...${NC}"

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

# Dockerがインストールされているか確認
if ! command -v docker &> /dev/null; then
    echo -e "${RED}エラー: Dockerがインストールされていません${NC}"
    echo "Dockerをインストールしてください: https://docs.docker.com/get-docker/"
    exit 1
fi

# Docker Composeがインストールされているか確認
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo -e "${RED}エラー: Docker Composeがインストールされていません${NC}"
    exit 1
fi

# Docker Composeコマンドの選択（docker compose または docker-compose）
if docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

echo -e "${GREEN}Docker Composeでアプリケーションを起動します...${NC}"
$DOCKER_COMPOSE up --build

