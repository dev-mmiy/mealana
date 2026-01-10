#!/bin/bash
# モバイルアプリ開発環境のセットアップスクリプト

set -e

echo "Mealana モバイルアプリ開発環境をセットアップします..."

# プロジェクト名
PROJECT_NAME="MealanaMobile"

# モバイルディレクトリを作成
if [ ! -d "mobile" ]; then
    mkdir mobile
fi

cd mobile

# React Nativeプロジェクトを初期化
if [ ! -d "$PROJECT_NAME" ]; then
    echo "React Nativeプロジェクトを作成中..."
    npx react-native@latest init $PROJECT_NAME --template react-native-template-typescript --skip-install
    cd $PROJECT_NAME
else
    echo "プロジェクトは既に存在します"
    cd $PROJECT_NAME
fi

# 依存関係をインストール
echo "依存関係をインストール中..."
npm install

# 必要なライブラリを追加
echo "追加ライブラリをインストール中..."
npm install axios react-native-image-picker @react-native-async-storage/async-storage

# iOS用の依存関係（macOSのみ）
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "iOS依存関係をインストール中..."
    cd ios && pod install && cd ..
fi

echo ""
echo "セットアップ完了！"
echo ""
echo "次のステップ:"
echo "1. Android開発:"
echo "   cd mobile/$PROJECT_NAME"
echo "   npm run android"
echo ""
echo "2. iOS開発（macOSのみ）:"
echo "   cd mobile/$PROJECT_NAME"
echo "   npm run ios"
echo ""

