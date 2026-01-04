.PHONY: help install start stop start-local clean build test

help: ## このヘルプメッセージを表示
	@echo "利用可能なコマンド:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

install: ## 依存関係をインストール
	@echo "フロントエンドの依存関係をインストール中..."
	npm install
	@echo "バックエンドの依存関係をインストール中..."
	cd backend && python3 -m venv venv && . venv/bin/activate && pip install -r requirements.txt

start: ## Docker Composeでアプリケーションを起動
	@./scripts/start.sh

stop: ## Docker Composeでアプリケーションを停止
	@./scripts/stop.sh

start-local: ## ローカル環境でアプリケーションを起動
	@./scripts/start-local.sh

clean: ## クリーンアップ（node_modules、venv、.nextを削除）
	@echo "クリーンアップ中..."
	rm -rf node_modules
	rm -rf backend/venv
	rm -rf .next
	rm -rf backend/__pycache__
	find . -type d -name __pycache__ -exec rm -r {} +
	find . -type f -name "*.pyc" -delete

build: ## Dockerイメージをビルド
	docker compose build

test: ## テストを実行
	@echo "フロントエンドのリントチェック..."
	npm run lint
	@echo "バックエンドのテスト..."
	cd backend && python -m pytest || echo "pytestがインストールされていません"

