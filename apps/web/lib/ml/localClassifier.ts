/**
 * ローカルML分類器（WebGPU/TensorFlow.js）
 */
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgpu';

export interface LocalClassificationResult {
  ingredients: Array<{
    name: string;
    confidence: number;
  }>;
  processingTime: number;
  backend: string;
}

export class LocalFoodClassifier {
  private model: tf.LayersModel | null = null;
  private isInitialized = false;

  /**
   * モデルを初期化
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // WebGPUバックエンドを試行
      await tf.setBackend('webgpu');
      await tf.ready();
      console.log('WebGPU backend initialized');
    } catch (error) {
      console.warn('WebGPU not available, falling back to WebGL');
      await tf.setBackend('webgl');
      await tf.ready();
    }

    // モデルをロード
    this.model = await tf.loadLayersModel('/models/food-classifier/model.json');
    this.isInitialized = true;
  }

  /**
   * 画像から食材を分類
   */
  async classify(imageElement: HTMLImageElement | HTMLCanvasElement): Promise<LocalClassificationResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.model) {
      throw new Error('Model not loaded');
    }

    const startTime = performance.now();

    // 画像を前処理
    const image = tf.browser.fromPixels(imageElement);
    const resized = tf.image.resizeBilinear(image, [224, 224]);
    const normalized = resized.div(255.0);
    const batched = normalized.expandDims(0);

    // 推論
    const prediction = this.model.predict(batched) as tf.Tensor;
    const probabilities = await prediction.data();
    const backend = tf.getBackend();

    // 結果を処理
    const ingredients = this.processPredictions(probabilities);

    const processingTime = performance.now() - startTime;

    // メモリクリーンアップ
    image.dispose();
    resized.dispose();
    normalized.dispose();
    batched.dispose();
    prediction.dispose();

    return {
      ingredients,
      processingTime,
      backend,
    };
  }

  /**
   * 予測結果を処理
   */
  private processPredictions(probabilities: Float32Array): Array<{ name: string; confidence: number }> {
    // クラス名のマッピング（学習時に定義）
    const classNames = [
      'ご飯', '味噌汁', '焼き魚', 'サバ', 'サケ', 'マグロ',
      '牛肉', '豚肉', '鶏肉', 'キャベツ', 'トマト', '玉ねぎ',
      // ... その他の食材
    ];

    const results: Array<{ name: string; confidence: number }> = [];

    for (let i = 0; i < probabilities.length; i++) {
      if (probabilities[i] > 0.1) { // 閾値
        results.push({
          name: classNames[i] || `食材${i}`,
          confidence: probabilities[i],
        });
      }
    }

    // 信頼度でソート
    return results.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * WebGPU対応チェック
   */
  static async isWebGPUSupported(): Promise<boolean> {
    if (!navigator.gpu) return false;
    try {
      const adapter = await navigator.gpu.requestAdapter();
      return adapter !== null;
    } catch {
      return false;
    }
  }
}

