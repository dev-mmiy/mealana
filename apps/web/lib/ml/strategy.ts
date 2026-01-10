/**
 * 処理戦略: ローカル優先、サーバーフォールバック
 */
import { LocalFoodClassifier, LocalClassificationResult } from './localClassifier';
import { analyzeMeal } from '@/api/client';

export interface ClassificationStrategy {
  useLocal: boolean;
  useServer: boolean;
}

export class HybridClassificationStrategy {
  private localClassifier: LocalFoodClassifier;
  private minConfidence = 0.7; // ローカル処理の最低信頼度

  constructor() {
    this.localClassifier = new LocalFoodClassifier();
  }

  /**
   * ハイブリッド分類: ローカル優先、フォールバック
   */
  async classify(
    imageFile: File,
    strategy: ClassificationStrategy = { useLocal: true, useServer: true }
  ): Promise<{
    source: 'local' | 'server' | 'hybrid';
    result: any;
    localResult?: LocalClassificationResult;
  }> {
    // オフライン時はローカルのみ
    if (!navigator.onLine && strategy.useLocal) {
      return this.classifyLocal(imageFile);
    }

    // ローカル処理を試行
    if (strategy.useLocal) {
      try {
        const localResult = await this.classifyLocal(imageFile);
        
        // 信頼度が高い場合はローカル結果を返す
        if (localResult.localResult && this.isHighConfidence(localResult.localResult)) {
          return {
            ...localResult,
            source: 'local',
          };
        }

        // 信頼度が低い場合はサーバー処理も実行（ハイブリッド）
        if (strategy.useServer) {
          const serverResult = await this.classifyServer(imageFile);
          return {
            source: 'hybrid',
            result: this.mergeResults(localResult.localResult, serverResult),
            localResult: localResult.localResult,
          };
        }
      } catch (error) {
        console.warn('Local classification failed:', error);
        // フォールバック: サーバー処理
        if (strategy.useServer) {
          return this.classifyServer(imageFile);
        }
      }
    }

    // サーバー処理のみ
    if (strategy.useServer) {
      return this.classifyServer(imageFile);
    }

    throw new Error('No classification method available');
  }

  /**
   * ローカル分類
   */
  private async classifyLocal(imageFile: File): Promise<{
    source: 'local';
    result: any;
    localResult: LocalClassificationResult;
  }> {
    const imageElement = await this.fileToImageElement(imageFile);
    const localResult = await this.localClassifier.classify(imageElement);
    
    return {
      source: 'local',
      result: this.formatLocalResult(localResult),
      localResult,
    };
  }

  /**
   * サーバー分類
   */
  private async classifyServer(imageFile: File): Promise<{
    source: 'server';
    result: any;
  }> {
    const result = await analyzeMeal(imageFile);
    return {
      source: 'server',
      result,
    };
  }

  /**
   * 信頼度チェック
   */
  private isHighConfidence(localResult: LocalClassificationResult): boolean {
    if (localResult.ingredients.length === 0) return false;
    return localResult.ingredients[0].confidence >= this.minConfidence;
  }

  /**
   * 結果をマージ（ローカル + サーバー）
   */
  private mergeResults(
    localResult: LocalClassificationResult,
    serverResult: any
  ): any {
    // ローカルとサーバーの結果を統合
    // 優先度: サーバー > ローカル（サーバーの方が精度が高い）
    return {
      ...serverResult,
      localPredictions: localResult.ingredients,
      processingTime: {
        local: localResult.processingTime,
        server: serverResult.processingTime || 0,
      },
    };
  }

  /**
   * ファイルをImageElementに変換
   */
  private fileToImageElement(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * ローカル結果をフォーマット
   */
  private formatLocalResult(localResult: LocalClassificationResult): any {
    return {
      menu_name: null,
      ingredients: localResult.ingredients.map((ing) => ({
        name: ing.name,
        amount: null,
        confidence: ing.confidence,
        nutrition: null, // ローカルでは栄養成分は取得不可
      })),
      calories: 0,
      protein: 0,
      fat: 0,
      carbohydrate: 0,
      fiber: 0,
      sodium: 0,
      processingInfo: {
        backend: localResult.backend,
        time: localResult.processingTime,
      },
    };
  }
}

