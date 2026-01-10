# Mealana プロジェクト構成案

## 推奨構成: Monorepo（単一リポジトリ）

既存のコードベースを活かしつつ、モバイルアプリを追加する場合の推奨構成です。

## 構成案1: Monorepo（推奨）

```
mealana/
├── apps/
│   ├── web/              # 既存のWeb版（Next.js）
│   ├── admin/            # 既存の管理画面（Next.js）
│   └── mobile/           # 新規: モバイルアプリ（React Native）
├── packages/
│   ├── shared/           # 共有型定義・ユーティリティ
│   │   ├── types/        # TypeScript型定義
│   │   ├── api/          # APIクライアント
│   │   └── utils/        # 共通ユーティリティ
│   └── ui/               # 共有UIコンポーネント（オプション）
├── backend/              # 既存のバックエンド（FastAPI）
├── database/             # 既存のデータベーススキーマ
├── docker-compose.yml
├── package.json          # ルートのpackage.json（workspaces設定）
└── README.md
```

### メリット
- ✅ コード共有が容易（型定義、APIクライアントなど）
- ✅ 一括管理で開発効率が高い
- ✅ バージョン管理が統一される
- ✅ CI/CDの設定が1箇所で済む

### デメリット
- ⚠️ リポジトリサイズが大きくなる
- ⚠️ 権限管理が細かくできない

## 構成案2: 別リポジトリ

```
mealana-web/          # 既存のWeb版
mealana-admin/        # 管理画面
mealana-mobile/       # 新規: モバイルアプリ
mealana-backend/      # バックエンド
```

### メリット
- ✅ 各プロジェクトが独立
- ✅ 権限管理が細かくできる
- ✅ デプロイが独立

### デメリット
- ⚠️ コード共有が難しい
- ⚠️ 型定義の同期が大変
- ⚠️ 管理コストが高い

## 技術スタック推奨

### モバイルアプリ: React Native

**推奨理由:**
1. 既存のReact/TypeScriptスキルを活用できる
2. コード共有が可能（型定義、APIクライアント）
3. Android/iOSを同時に開発できる
4. 既存のREST APIをそのまま使用可能

**代替案:**
- **Flutter**: Dart言語、パフォーマンス重視の場合
- **ネイティブ**: Kotlin/Swift、最高パフォーマンスが必要な場合

## 実装手順（Monorepo構成の場合）

### 1. プロジェクト構造の再編成

```bash
# 既存のWeb版をapps/webに移動
mkdir -p apps packages/shared
mv app components apps/web/
mv package.json apps/web/
mv tsconfig.json apps/web/
mv tailwind.config.ts apps/web/
mv next.config.js apps/web/
mv postcss.config.js apps/web/
```

### 2. 共有パッケージの作成

```bash
# 共有型定義とAPIクライアント
mkdir -p packages/shared/{types,api,utils}
```

### 3. React Nativeプロジェクトの作成

```bash
cd apps
npx react-native@latest init mobile --template react-native-template-typescript
```

### 4. Workspaces設定

ルートの`package.json`にworkspacesを追加：

```json
{
  "name": "mealana-monorepo",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev:web": "npm run dev --workspace=apps/web",
    "dev:admin": "npm run dev --workspace=apps/admin",
    "dev:mobile": "npm run start --workspace=apps/mobile",
    "dev:backend": "cd backend && uvicorn main:app --reload"
  }
}
```

## コード共有の例

### 共有型定義 (`packages/shared/types/`)

```typescript
// packages/shared/types/nutrition.ts
export interface Ingredient {
  name: string;
  amount: string | null;
  confidence: number;
  nutrition?: IngredientNutrition;
}

export interface NutritionInfo {
  menu_name?: string | null;
  calories: number;
  protein: number;
  // ...
}
```

### 共有APIクライアント (`packages/shared/api/`)

```typescript
// packages/shared/api/client.ts
import axios from 'axios';
import { NutritionInfo } from '../types';

const API_URL = process.env.API_URL || 'http://localhost:8000';

export const analyzeMeal = async (imageFile: File): Promise<NutritionInfo> => {
  const formData = new FormData();
  formData.append('image', imageFile);
  
  const response = await axios.post(`${API_URL}/api/analyze`, formData);
  return response.data;
};
```

## モバイルアプリの機能

### 必須機能
- 📸 カメラ/ギャラリーから写真を選択
- 🔍 食材判定と栄養成分表示
- 💾 食事履歴の保存（ローカルストレージ）
- 📊 栄養成分のグラフ表示

### 追加機能（将来）
- 🔔 通知機能
- 📈 日次/週次/月次の統計
- 🎯 目標カロリー設定
- 👥 ソーシャル機能

## 開発環境

### 必要なツール
- Node.js 20+
- React Native CLI
- Android Studio（Android開発）
- Xcode（iOS開発、macOSのみ）

### セットアップ

```bash
# 依存関係のインストール
npm install

# Web版を起動
npm run dev:web

# モバイルアプリを起動（Android）
cd apps/mobile
npm run android

# モバイルアプリを起動（iOS）
npm run ios
```

## デプロイ

### Web版
- 既存通り（Cloud Run）

### モバイルアプリ
- **Android**: Google Play Store
- **iOS**: App Store

### CI/CD
- GitHub Actionsで自動ビルド
- Android: APK/AABの自動生成
- iOS: TestFlightへの自動配布

## コスト考慮

### 開発コスト
- React Native: 低（既存スキル活用）
- Flutter: 中（新規学習が必要）
- ネイティブ: 高（2つの言語が必要）

### 運用コスト
- モバイルアプリ自体は無料（ストア審査料除く）
- バックエンドAPIは既存のものを共有

## 推奨アプローチ

1. **短期**: Monorepo構成でReact Nativeを採用
2. **中期**: コード共有を最大化（型定義、APIクライアント）
3. **長期**: 必要に応じてネイティブ機能を追加

