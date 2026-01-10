/**
 * ローカルML分類器（WebGPU/TensorFlow.js）
 * 画像特徴分析を使用して食材を推定
 * クライアントサイドのみで動作
 */
import { extractImageFeatures, predictFoodFromFeatures } from './imageAnalyzer';

let tf: any = null;
if (typeof window !== 'undefined') {
  // クライアントサイドでのみインポート
  tf = require('@tensorflow/tfjs');
}

// WebGPUバックエンドを動的にインポート（エラー時はスキップ）
let webgpuBackend: any = null;
if (typeof window !== 'undefined') {
  try {
    webgpuBackend = require('@tensorflow/tfjs-backend-webgpu');
  } catch (e) {
    console.warn('WebGPU backend not available');
  }
}

export interface LocalClassificationResult {
  ingredients: Array<{
    name: string;
    confidence: number;
    reason?: string; // 推定理由
  }>;
  processingTime: number;
  backend: string;
  imageFeatures?: {
    dominantColors: Array<{ r: number; g: number; b: number; ratio: number }>;
    brightness: number;
    contrast: number;
    texture: string;
  };
  analysisDetails?: string; // 分析の詳細情報
}

export class LocalFoodClassifier {
  private model: tf.LayersModel | null = null;
  private isInitialized = false;
  private backendInitialized = false;

  /**
   * バックエンドを初期化
   */
  private async initializeBackend(): Promise<void> {
    if (this.backendInitialized) return;
    if (!tf) {
      throw new Error('TensorFlow.js is not available (server-side)');
    }

    try {
      // WebGPUバックエンドを試行
      if (webgpuBackend) {
        await tf.setBackend('webgpu');
        await tf.ready();
        console.log('WebGPU backend initialized');
        this.backendInitialized = true;
        return;
      }
    } catch (error) {
      console.warn('WebGPU initialization failed:', error);
    }

    try {
      // WebGLにフォールバック
      await tf.setBackend('webgl');
      await tf.ready();
      console.log('WebGL backend initialized');
      this.backendInitialized = true;
    } catch (error) {
      console.warn('WebGL initialization failed:', error);
      // CPUにフォールバック（遅いが動作する）
      await tf.setBackend('cpu');
      await tf.ready();
      console.log('CPU backend initialized');
      this.backendInitialized = true;
    }
  }

  /**
   * モデルを初期化
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    await this.initializeBackend();

    // 実際のモデルが準備できるまで、モック実装
    // TODO: モデルが準備できたら以下を有効化
    /*
    try {
      this.model = await tf.loadLayersModel('/models/food-classifier/model.json');
      this.isInitialized = true;
      return;
    } catch (error) {
      console.warn('Model loading failed:', error);
    }
    */

    // モック: モデルがロードされたとマーク
    this.isInitialized = true;
  }

  /**
   * 画像から食材を分類
   */
  async classify(imageElement: HTMLImageElement | HTMLCanvasElement): Promise<LocalClassificationResult> {
    if (!tf) {
      throw new Error('TensorFlow.js is not available (server-side)');
    }
    
    if (!this.isInitialized) {
      await this.initialize();
    }

    const startTime = performance.now();
    const backend = tf.getBackend();

    try {
      // 画像特徴を抽出
      const features = await extractImageFeatures(imageElement);
      
      // 特徴から食材を推定
      const predictions = predictFoodFromFeatures(features);

      const processingTime = performance.now() - startTime;

      // 分析の詳細情報を生成
      const analysisDetails = this.generateAnalysisDetails(features, predictions);

      // 結果を返す
      return {
        ingredients: predictions.map(p => ({
          name: p.name,
          confidence: p.confidence,
          reason: p.reason,
        })),
        processingTime,
        backend,
        imageFeatures: {
          dominantColors: features.dominantColors.slice(0, 3),
          brightness: features.brightness,
          contrast: features.contrast,
          texture: features.texture,
        },
        analysisDetails,
      };
    } catch (error) {
      console.error('Image analysis failed:', error);
      
      // フォールバック: 基本的な処理を実行
      await this.simulateProcessing(imageElement);
      const processingTime = performance.now() - startTime;

      // デフォルト結果を返す
      return {
        ingredients: [
          { name: "食材", confidence: 0.3, reason: "画像分析エラー" },
        ],
        processingTime,
        backend,
        analysisDetails: `エラー: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * 処理をシミュレート（モック用）
   */
  private async simulateProcessing(imageElement: HTMLImageElement | HTMLCanvasElement): Promise<void> {
    if (!tf) return;
    
    // 画像を読み込んで簡単な処理を実行（実際の推論の代わり）
    const image = tf.browser.fromPixels(imageElement);
    const resized = tf.image.resizeBilinear(image, [224, 224]);
    const normalized = resized.div(255.0);
    
    // 簡単な計算を実行（実際の推論の代わり）
    const mean = normalized.mean();
    await mean.data();
    
    // メモリクリーンアップ
    image.dispose();
    resized.dispose();
    normalized.dispose();
    mean.dispose();
  }

  /**
   * 分析の詳細情報を生成
   */
  private generateAnalysisDetails(
    features: any,
    predictions: Array<{ name: string; confidence: number; reason: string }>
  ): string {
    const details: string[] = [];
    
    details.push('=== 画像特徴分析 ===');
    details.push(`明度: ${(features.brightness * 100).toFixed(1)}%`);
    details.push(`コントラスト: ${(features.contrast * 100).toFixed(1)}%`);
    details.push(`テクスチャ: ${features.texture}`);
    
    details.push('\n=== 主要色 ===');
    features.dominantColors.slice(0, 3).forEach((color: any, i: number) => {
      details.push(`${i + 1}. RGB(${color.r}, ${color.g}, ${color.b}) - ${(color.ratio * 100).toFixed(1)}%`);
    });
    
    details.push('\n=== 食材推定結果 ===');
    predictions.forEach((pred, i) => {
      details.push(`${i + 1}. ${pred.name} (信頼度: ${(pred.confidence * 100).toFixed(0)}%)`);
      details.push(`   理由: ${pred.reason}`);
    });
    
    return details.join('\n');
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

