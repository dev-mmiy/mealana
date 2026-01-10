# モバイルアプリ開発セットアップガイド

## 前提条件

- Node.js 20以上
- React Native CLI
- Android Studio（Android開発用）
- Xcode（iOS開発用、macOSのみ）

## セットアップ手順

### 1. React Native CLIのインストール

```bash
npm install -g react-native-cli
```

### 2. プロジェクト構造の準備

現在の構成を維持しつつ、モバイルアプリを追加する場合：

```bash
# モバイルアプリ用ディレクトリを作成
mkdir -p mobile
cd mobile

# React Nativeプロジェクトを初期化
npx react-native@latest init MealanaMobile --template react-native-template-typescript
```

### 3. 依存関係のインストール

```bash
cd mobile/MealanaMobile
npm install

# 画像処理とAPI通信用のライブラリ
npm install axios react-native-image-picker
npm install @react-native-async-storage/async-storage  # ローカルストレージ
npm install react-native-chart-kit  # グラフ表示（オプション）
```

### 4. 共有コードの設定

既存のWeb版とコードを共有する場合：

```bash
# 共有ディレクトリを作成
mkdir -p ../shared/{types,api}

# 型定義を共有（シンボリックリンクまたはコピー）
# または、npm workspacesを使用
```

## 開発

### Android

```bash
# Androidエミュレータを起動
# Android Studioからエミュレータを起動

# アプリを起動
npm run android
```

### iOS（macOSのみ）

```bash
# iOSシミュレータを起動
npm run ios
```

## 実装例

### APIクライアント

```typescript
// mobile/src/api/client.ts
import axios from 'axios';

const API_URL = 'http://localhost:8000'; // 開発環境
// const API_URL = 'https://your-api.run.app'; // 本番環境

export const analyzeMeal = async (imageUri: string) => {
  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'photo.jpg',
  } as any);

  const response = await axios.post(`${API_URL}/api/analyze`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};
```

### メイン画面

```typescript
// mobile/src/screens/HomeScreen.tsx
import React, { useState } from 'react';
import { View, Button, Image } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { analyzeMeal } from '../api/client';

export default function HomeScreen() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = () => {
    launchImageLibrary({ mediaType: 'photo' }, async (response) => {
      if (response.assets && response.assets[0]) {
        setLoading(true);
        try {
          const data = await analyzeMeal(response.assets[0].uri);
          setResult(data);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      }
    });
  };

  return (
    <View>
      <Button title="写真を選択" onPress={pickImage} />
      {result && (
        <View>
          <Text>カロリー: {result.calories} kcal</Text>
          {/* その他の栄養成分を表示 */}
        </View>
      )}
    </View>
  );
}
```

## デプロイ

### Android

```bash
# APKをビルド
cd android
./gradlew assembleRelease

# AABをビルド（Google Play用）
./gradlew bundleRelease
```

### iOS

```bash
# Xcodeでアーカイブを作成
# Product > Archive
# App Store Connectにアップロード
```

