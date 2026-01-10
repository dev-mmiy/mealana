# MLモデル学習ガイド

## 概要

食材分類モデルを学習し、ブラウザで実行可能な形式に変換する手順です。

## 必要な環境

```bash
# Python環境
python 3.11+
tensorflow 2.15+
tensorflowjs 4.15+

# GPU（オプション、学習速度向上）
CUDA 11.8+
cuDNN 8.6+
```

## データセット準備

### 1. 食材画像の収集

```
data/
├── train/
│   ├── ご飯/
│   ├── 味噌汁/
│   ├── 焼き魚/
│   └── ...
├── val/
└── test/
```

### 2. データ拡張

```python
# ml/training/data_augmentation.py
from tensorflow.keras.preprocessing.image import ImageDataGenerator

datagen = ImageDataGenerator(
    rotation_range=20,
    width_shift_range=0.2,
    height_shift_range=0.2,
    horizontal_flip=True,
    zoom_range=0.2
)
```

## モデル学習

### 転移学習（推奨）

```python
# ml/training/train_transfer_learning.py
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV3Small

# ベースモデル
base_model = MobileNetV3Small(
    input_shape=(224, 224, 3),
    include_top=False,
    weights='imagenet'
)
base_model.trainable = False

# カスタム分類層
model = tf.keras.Sequential([
    base_model,
    tf.keras.layers.GlobalAveragePooling2D(),
    tf.keras.layers.Dense(128, activation='relu'),
    tf.keras.layers.Dropout(0.5),
    tf.keras.layers.Dense(num_classes, activation='softmax')
])

model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

# 学習
history = model.fit(
    train_generator,
    epochs=50,
    validation_data=val_generator
)
```

## モデル変換

### TensorFlow.js形式

```python
# ml/conversion/convert_to_tfjs.py
import tensorflowjs as tfjs

# KerasモデルをTensorFlow.js形式に変換
tfjs.converters.save_keras_model(
    model,
    'apps/web/public/models/food-classifier'
)
```

### ONNX形式

```python
# ml/conversion/convert_to_onnx.py
import tf2onnx

onnx_model, _ = tf2onnx.convert.from_keras(
    model,
    output_path='apps/web/public/models/food-classifier.onnx'
)
```

## モデル最適化

### 量子化

```python
# ml/optimization/quantize_model.py
import tensorflow as tf

converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]
converter.target_spec.supported_types = [tf.float16]

tflite_model = converter.convert()
```

## デプロイ

変換したモデルを`apps/web/public/models/`に配置します。

