# ローカルGPU/TPU活用オプション

## 概要

写真から食材を判定する処理を、ユーザーのローカルデバイスのGPU/TPUで実行する方法の比較です。

## オプション比較

### オプション1: WebGPU + TensorFlow.js（推奨）

**技術スタック:**
- WebGPU API（ブラウザでGPUアクセス）
- TensorFlow.js（ブラウザでML推論）
- 軽量化されたモデル（MobileNet、EfficientNetなど）

**メリット:**
- ✅ 完全にローカル処理（プライバシー保護）
- ✅ オフライン動作可能
- ✅ サーバーコストゼロ
- ✅ レイテンシーが低い
- ✅ 既存のWebアプリに統合可能

**デメリット:**
- ⚠️ モデルサイズ（10-50MB）のダウンロードが必要
- ⚠️ ブラウザ互換性（Chrome 113+, Edge 113+, Safari 18+）
- ⚠️ モバイルデバイスでは性能が限定的
- ⚠️ モデルの精度がサーバー版より低い可能性

**実装例:**
```typescript
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgpu';

// モデルをロード
const model = await tf.loadLayersModel('/models/food-classifier/model.json');

// 画像を処理
const image = tf.browser.fromPixels(imageElement);
const prediction = model.predict(image);
```

**コスト:** 無料（ユーザーのデバイスで処理）

---

### オプション2: ONNX.js + WebGPU

**技術スタック:**
- ONNX Runtime Web（ONNX.js）
- WebGPU backend
- PyTorch/TensorFlowで学習したモデルをONNX形式に変換

**メリット:**
- ✅ フレームワーク非依存（PyTorch、TensorFlowなど）
- ✅ 最適化された推論エンジン
- ✅ WebGPU対応で高速

**デメリット:**
- ⚠️ モデル変換が必要
- ⚠️ ブラウザ互換性の制約

**実装例:**
```typescript
import { InferenceSession, Tensor } from 'onnxruntime-web';

const session = await InferenceSession.create('/models/food-classifier.onnx', {
  executionProviders: ['webgpu']
});

const results = await session.run(feeds);
```

**コスト:** 無料

---

### オプション3: MediaPipe（Google）

**技術スタック:**
- MediaPipe Solutions（Food Classification）
- WebベースのMLパイプライン

**メリット:**
- ✅ Googleが提供する最適化済みソリューション
- ✅ 食品分類に特化
- ✅ 軽量で高速
- ✅ ブラウザとモバイル両対応

**デメリット:**
- ⚠️ カスタマイズが限定的
- ⚠️ 日本語食材への対応が不十分な可能性

**実装例:**
```typescript
import { FoodClassifier } from '@mediapipe/tasks-vision';

const foodClassifier = await FoodClassifier.createFromOptions({
  baseOptions: {
    modelAssetPath: '/models/food_classifier.tflite'
  },
  runningMode: 'IMAGE'
});

const results = foodClassifier.classify(image);
```

**コスト:** 無料

---

### オプション4: WebNN API（実験的）

**技術スタック:**
- Web Neural Network API（W3C標準提案中）
- ネイティブMLアクセラレータにアクセス

**メリット:**
- ✅ ハードウェアアクセラレータを直接利用
- ✅ 標準化されたAPI

**デメリット:**
- ⚠️ まだ実験的（Chrome 110+でフラグ有効化が必要）
- ⚠️ 対応ブラウザが限定的

**コスト:** 無料

---

### オプション5: ハイブリッドアプローチ（推奨）

**技術スタック:**
- ローカル処理（WebGPU/TensorFlow.js）を優先
- サーバー処理（Gemini API）をフォールバック

**メリット:**
- ✅ オフライン対応
- ✅ プライバシー保護（ローカル処理）
- ✅ 高精度（サーバー処理）
- ✅ 柔軟性（デバイス性能に応じて切り替え）

**実装フロー:**
1. まずローカルで処理を試行
2. 信頼度が低い場合、サーバーに送信
3. オフライン時はローカルのみ

**コスト:** サーバー使用時のみ課金

---

## プロジェクト構成案

### 構成A: 完全ローカル処理（WebGPU）

```
mealana/
├── apps/
│   ├── web/              # Next.js（WebGPU版）
│   │   ├── public/
│   │   │   └── models/   # MLモデル（TFLite/ONNX）
│   │   └── lib/
│   │       └── ml/       # TensorFlow.js/ONNX.js処理
│   └── mobile/           # React Native（TensorFlow Lite）
├── ml/
│   ├── training/         # モデル学習スクリプト
│   ├── conversion/       # モデル変換スクリプト
│   └── models/           # 学習済みモデル
└── backend/              # API（フォールバック用）
```

### 構成B: ハイブリッド（推奨）

```
mealana/
├── apps/
│   ├── web/
│   │   ├── lib/
│   │   │   ├── ml/       # ローカルML処理
│   │   │   │   ├── localClassifier.ts  # WebGPU処理
│   │   │   │   └── serverClassifier.ts # サーバー処理
│   │   │   └── strategy.ts  # 処理戦略（ローカル優先）
│   │   └── public/models/   # 軽量モデル
│   └── mobile/
├── ml/
│   └── models/           # 学習済みモデル
└── backend/              # API（Gemini + フォールバック）
```

---

## モデル選択

### 軽量モデル（ブラウザ用）

1. **MobileNetV3**（推奨）
   - サイズ: ~5MB
   - 精度: 中程度
   - 速度: 高速

2. **EfficientNet-Lite**
   - サイズ: ~10MB
   - 精度: 高
   - 速度: 中速

3. **Custom Model（転移学習）**
   - 既存モデルを食材データで再学習
   - サイズ: カスタマイズ可能
   - 精度: 高（日本語食材に対応）

### モデル学習の流れ

```python
# ml/training/train_food_classifier.py
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV3Small

# ベースモデルをロード
base_model = MobileNetV3Small(weights='imagenet', include_top=False)

# カスタム層を追加
model = tf.keras.Sequential([
    base_model,
    tf.keras.layers.GlobalAveragePooling2D(),
    tf.keras.layers.Dense(128, activation='relu'),
    tf.keras.layers.Dropout(0.5),
    tf.keras.layers.Dense(num_food_classes, activation='softmax')
])

# 食材データで学習
model.fit(train_dataset, epochs=50)

# TensorFlow.js形式に変換
tfjs.converters.save_keras_model(model, 'ml/models/food-classifier')
```

---

## 実装の優先順位

### Phase 1: ハイブリッド基盤
1. サーバー処理（Gemini API）を維持
2. ローカル処理の基盤を追加
3. 処理戦略を実装（ローカル優先、フォールバック）

### Phase 2: ローカルモデル統合
1. 軽量モデルを学習・変換
2. WebGPU処理を実装
3. モデルキャッシュ機能

### Phase 3: 最適化
1. モデル量子化（サイズ削減）
2. 推論速度の最適化
3. オフライン対応の強化

---

## パフォーマンス比較

| 方法 | レイテンシー | 精度 | オフライン | コスト |
|------|------------|------|-----------|--------|
| Gemini API | 1-3秒 | 高 | ❌ | 有料 |
| WebGPU + TF.js | 0.1-0.5秒 | 中 | ✅ | 無料 |
| ONNX.js | 0.1-0.3秒 | 中-高 | ✅ | 無料 |
| MediaPipe | 0.05-0.2秒 | 中 | ✅ | 無料 |
| ハイブリッド | 0.1-2秒 | 高 | ✅ | 低 |

---

## 推奨アプローチ

**短期（1-2ヶ月）:**
- ハイブリッドアプローチを実装
- サーバー処理を維持しつつ、ローカル処理の基盤を構築

**中期（3-6ヶ月）:**
- カスタムモデルを学習（日本語食材対応）
- WebGPU処理を本格導入
- オフライン対応を強化

**長期（6ヶ月+）:**
- モデルの継続的改善
- エッジデバイス最適化
- モバイルアプリへの展開

---

## 技術的考慮事項

### ブラウザ互換性

```typescript
// WebGPU対応チェック
const isWebGPUSupported = async () => {
  if (!navigator.gpu) return false;
  try {
    const adapter = await navigator.gpu.requestAdapter();
    return adapter !== null;
  } catch {
    return false;
  }
};

// フォールバック戦略
if (await isWebGPUSupported()) {
  // WebGPU処理
} else if (tf.getBackend() === 'webgl') {
  // WebGL処理（フォールバック）
} else {
  // サーバー処理
}
```

### モデルサイズ最適化

- 量子化（INT8）: サイズを1/4に削減
- プルーニング: 不要なニューロンを削除
- 蒸留: 軽量モデルに知識を転移

---

## 結論

**推奨: ハイブリッドアプローチ（オプション5）**

1. プライバシーとパフォーマンスのバランスが良い
2. 段階的な移行が可能
3. オフライン対応とサーバー精度の両立
4. コスト効率が高い

