/**
 * インテリジェントルーティング: ローカル vs サーバー処理の自動選択
 */
import { LocalFoodClassifier, LocalClassificationResult } from './localClassifier';
import { analyzeMeal, getNutritionFromNames } from '../api/client';
import { NutritionInfo } from '../../app/page';

export interface DeviceCapability {
  gpuScore: number; // 0-1 (GPU性能スコア)
  hasWebGPU: boolean;
  hasWebGL: boolean;
  memoryEstimate: number; // MB
  processingSpeed: 'fast' | 'medium' | 'slow';
}

export interface NetworkStatus {
  online: boolean;
  speed: 'fast' | 'medium' | 'slow' | 'offline';
  latency?: number; // ms
}

export interface UserPreferences {
  privacyLevel?: 'high' | 'normal' | 'low';
  costSensitivity?: 'high' | 'medium' | 'low';
  accuracyPriority?: 'high' | 'medium' | 'low';
  explicitChoice?: 'local' | 'server' | 'hybrid' | 'auto';
}

export interface RoutingDecision {
  method: 'local' | 'server' | 'hybrid';
  reason: string;
  confidence: number;
}

export interface ProcessingResult {
  source: 'local' | 'server' | 'hybrid';
  result: NutritionInfo;
  localResult?: LocalClassificationResult;
  serverResult?: NutritionInfo;
  processingTime: number;
  decision: RoutingDecision;
}

export class IntelligentRouter {
  private localClassifier: LocalFoodClassifier;
  private deviceCapability: DeviceCapability | null = null;
  private networkStatus: NetworkStatus | null = null;

  constructor() {
    this.localClassifier = new LocalFoodClassifier();
  }

  /**
   * メインルーティング関数
   */
  async process(
    imageFile: File,
    userPreferences?: UserPreferences
  ): Promise<ProcessingResult> {
    const startTime = performance.now();

    // 1. デバイス性能を評価
    if (!this.deviceCapability) {
      this.deviceCapability = await this.assessDeviceCapability();
    }

    // 2. ネットワーク状況を確認
    this.networkStatus = this.assessNetworkStatus();

    // 3. ルーティング決定
    const decision = await this.makeDecision(
      this.deviceCapability,
      this.networkStatus,
      userPreferences
    );

    // 4. 処理実行
    let result: ProcessingResult;
    switch (decision.method) {
      case 'local':
        result = await this.executeLocal(imageFile, decision);
        break;
      case 'server':
        result = await this.executeServer(imageFile, decision);
        break;
      case 'hybrid':
        result = await this.executeHybrid(imageFile, decision);
        break;
    }

    result.processingTime = performance.now() - startTime;
    result.decision = decision;

    return result;
  }

  /**
   * デバイス性能を評価
   */
  private async assessDeviceCapability(): Promise<DeviceCapability> {
    const hasWebGPU = await LocalFoodClassifier.isWebGPUSupported();
    
    // WebGL性能を評価
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const hasWebGL = gl !== null;

    // GPU性能を推定
    let gpuScore = 0;
    if (hasWebGPU) {
      gpuScore = 0.8; // WebGPUは高性能
    } else if (hasWebGL) {
      // WebGL性能を簡易評価
      const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const renderer = gl?.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '';
        // GPU名から性能を推定（簡易版）
        if (renderer.includes('NVIDIA') || renderer.includes('AMD') || renderer.includes('Apple')) {
          gpuScore = 0.7;
        } else if (renderer.includes('Intel')) {
          gpuScore = 0.4;
        } else {
          gpuScore = 0.3;
        }
      } else {
        gpuScore = 0.3; // デフォルト（低性能）
      }
    } else {
      gpuScore = 0.1; // GPU未対応
    }

    // メモリ推定
    const memoryEstimate = (navigator as any).deviceMemory || 4; // GB

    // 処理速度を判定
    let processingSpeed: 'fast' | 'medium' | 'slow';
    if (gpuScore > 0.7) {
      processingSpeed = 'fast';
    } else if (gpuScore > 0.3) {
      processingSpeed = 'medium';
    } else {
      processingSpeed = 'slow';
    }

    return {
      gpuScore,
      hasWebGPU,
      hasWebGL,
      memoryEstimate: memoryEstimate * 1024, // MB
      processingSpeed,
    };
  }

  /**
   * ネットワーク状況を評価
   */
  private assessNetworkStatus(): NetworkStatus {
    const online = navigator.onLine;
    
    if (!online) {
      return {
        online: false,
        speed: 'offline',
      };
    }

    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;

    if (connection) {
      const effectiveType = connection.effectiveType;
      let speed: 'fast' | 'medium' | 'slow';
      
      if (effectiveType === '4g') {
        speed = connection.downlink > 1.5 ? 'fast' : 'medium';
      } else if (effectiveType === '3g') {
        speed = 'medium';
      } else {
        speed = 'slow';
      }

      return {
        online: true,
        speed,
        latency: connection.rtt,
      };
    }

    // 接続情報が取得できない場合は中速と仮定
    return {
      online: true,
      speed: 'medium',
    };
  }

  /**
   * ルーティング決定
   */
  private async makeDecision(
    device: DeviceCapability,
    network: NetworkStatus,
    userPrefs?: UserPreferences
  ): Promise<RoutingDecision> {
    // ユーザーが明示的に選択している場合
    if (userPrefs?.explicitChoice && userPrefs.explicitChoice !== 'auto') {
      return {
        method: userPrefs.explicitChoice as 'local' | 'server' | 'hybrid',
        reason: 'ユーザー指定',
        confidence: 1.0,
      };
    }

    // オフライン時はローカルのみ
    if (!network.online) {
      return {
        method: 'local',
        reason: 'オフラインのためローカル処理を使用',
        confidence: 1.0,
      };
    }

    // スコア計算
    const scores = {
      local: 0,
      server: 0,
      hybrid: 0,
    };

    // デバイス性能スコア
    if (device.gpuScore > 0.7) {
      scores.local += 3;
      scores.hybrid += 2;
    } else if (device.gpuScore > 0.3) {
      scores.hybrid += 3;
      scores.local += 1;
      scores.server += 1;
    } else {
      scores.server += 3;
      scores.hybrid += 1;
    }

    // ネットワーク状況スコア
    if (network.speed === 'slow') {
      scores.local += 2;
      scores.hybrid += 1;
    } else if (network.speed === 'fast') {
      scores.server += 1;
      scores.hybrid += 2;
    }

    // プライバシーレベルスコア
    const privacyLevel = userPrefs?.privacyLevel || 'normal';
    if (privacyLevel === 'high') {
      scores.local += 3;
      scores.hybrid += 1;
    } else if (privacyLevel === 'low') {
      scores.server += 2;
    }

    // コスト感度スコア
    const costSensitivity = userPrefs?.costSensitivity || 'medium';
    if (costSensitivity === 'high') {
      scores.local += 2;
      scores.hybrid += 1;
    }

    // 精度優先度スコア
    const accuracyPriority = userPrefs?.accuracyPriority || 'medium';
    if (accuracyPriority === 'high') {
      scores.server += 2;
      scores.hybrid += 1;
    }

    // 最終決定
    const maxScore = Math.max(scores.local, scores.server, scores.hybrid);
    const totalScore = scores.local + scores.server + scores.hybrid;

    let method: 'local' | 'server' | 'hybrid';
    let reason: string;

    if (maxScore === scores.local) {
      method = 'local';
      reason = 'デバイス性能とネットワーク状況からローカル処理が最適';
    } else if (maxScore === scores.hybrid) {
      method = 'hybrid';
      reason = 'バランスの取れたハイブリッド処理';
    } else {
      method = 'server';
      reason = 'サーバー処理が最適（高精度・安定性）';
    }

    return {
      method,
      reason,
      confidence: totalScore > 0 ? maxScore / totalScore : 0.5,
    };
  }

  /**
   * ローカル処理を実行
   */
  private async executeLocal(
    imageFile: File,
    decision: RoutingDecision
  ): Promise<ProcessingResult> {
    const imageElement = await this.fileToImageElement(imageFile);
    
    // 1. ローカルで画像から食材を検出
    const localResult = await this.localClassifier.classify(imageElement);

    // 2. 検出された食材名をサーバーに送信して栄養成分を取得
    const ingredientNames = localResult.ingredients.map(ing => ing.name);
    let nutritionData;
    let serverRequest: string | null = null;
    let serverResponse: string | null = null;
    let serverError: string | null = null;
    
    try {
      serverRequest = JSON.stringify({
        ingredient_names: ingredientNames,
      }, null, 2);
      
      nutritionData = await getNutritionFromNames(ingredientNames);
      serverResponse = JSON.stringify(nutritionData, null, 2);
    } catch (error) {
      console.warn('Failed to fetch nutrition from server:', error);
      serverError = error instanceof Error ? error.message : String(error);
      // フォールバック: 栄養成分なしで返す
      nutritionData = {
        ingredients: localResult.ingredients.map(ing => ({
          name: ing.name,
          amount: null,
          confidence: ing.confidence,
          nutrition: null,
        })),
      };
    }

    return {
      source: 'local',
      result: this.formatLocalResult(localResult, nutritionData, {
        serverRequest,
        serverResponse,
        serverError,
      }),
      localResult,
      processingTime: localResult.processingTime,
      decision,
    };
  }

  /**
   * サーバー処理を実行
   */
  private async executeServer(
    imageFile: File,
    decision: RoutingDecision
  ): Promise<ProcessingResult> {
    const serverResult = await analyzeMeal(imageFile);

    return {
      source: 'server',
      result: serverResult,
      serverResult,
      processingTime: 0, // API側で計測
      decision,
    };
  }

  /**
   * ハイブリッド処理を実行
   */
  private async executeHybrid(
    imageFile: File,
    decision: RoutingDecision
  ): Promise<ProcessingResult> {
    const startTime = performance.now();

    // 並列処理: ローカルとサーバーを同時に実行
    const [localPromise, serverPromise] = [
      this.executeLocal(imageFile, decision).catch(err => {
        console.warn('Local processing failed:', err);
        return null;
      }),
      this.executeServer(imageFile, decision).catch(err => {
        console.warn('Server processing failed:', err);
        return null;
      }),
    ];

    const [localResult, serverResult] = await Promise.all([
      localPromise,
      serverPromise,
    ]);

    // 結果を統合
    if (localResult && serverResult) {
      // 両方成功: サーバー結果を優先（精度が高い）
      return {
        ...serverResult,
        source: 'hybrid',
        localResult: localResult.localResult,
        result: this.mergeResults(localResult, serverResult),
        processingTime: performance.now() - startTime,
        decision,
      };
    } else if (localResult) {
      // ローカルのみ成功
      return localResult;
    } else if (serverResult) {
      // サーバーのみ成功
      return serverResult;
    } else {
      throw new Error('Both local and server processing failed');
    }
  }

  /**
   * 結果をマージ
   */
  private mergeResults(
    local: ProcessingResult,
    server: ProcessingResult
  ): NutritionInfo {
    // サーバー結果をベースに、ローカル結果を補完
    return {
      ...server.result,
      // ローカル予測も含める（デバッグ用）
      debug: {
        ...server.result.debug,
        localPredictions: local.localResult?.ingredients,
      } as any,
    };
  }

  /**
   * ローカル結果をフォーマット
   */
  private formatLocalResult(
    localResult: LocalClassificationResult,
    nutritionData: {
      ingredients: Array<{
        name: string;
        amount: string | null;
        confidence: number;
        nutrition: {
          calories: number;
          protein: number;
          fat: number;
          carbohydrate: number;
          fiber: number;
          sodium: number;
        } | null;
      }>;
    },
    serverInfo?: {
      serverRequest: string | null;
      serverResponse: string | null;
      serverError: string | null;
    }
  ): NutritionInfo {
    // サーバーから取得した栄養成分データを使用
    const ingredients = nutritionData.ingredients.map((ing, index) => {
      // ローカル検出の信頼度を保持
      const localIng = localResult.ingredients[index];
      return {
        name: ing.name,
        amount: ing.amount,
        confidence: localIng ? localIng.confidence : ing.confidence,
        nutrition: ing.nutrition,
      };
    });

    // 総栄養成分を計算
    const totalNutrition = ingredients.reduce(
      (acc, ing) => {
        if (ing.nutrition) {
          acc.calories += ing.nutrition.calories;
          acc.protein += ing.nutrition.protein;
          acc.fat += ing.nutrition.fat;
          acc.carbohydrate += ing.nutrition.carbohydrate;
          acc.fiber += ing.nutrition.fiber;
          acc.sodium += ing.nutrition.sodium;
        }
        return acc;
      },
      { calories: 0, protein: 0, fat: 0, carbohydrate: 0, fiber: 0, sodium: 0 }
    );

    // デバッグ情報を構築
    const debugContent: string[] = [];
    
    debugContent.push('=== ローカル画像分析 ===');
    debugContent.push(`バックエンド: ${localResult.backend}`);
    debugContent.push(`処理時間: ${localResult.processingTime.toFixed(0)}ms`);
    
    if (localResult.imageFeatures) {
      debugContent.push('\n--- 画像特徴 ---');
      debugContent.push(`明度: ${(localResult.imageFeatures.brightness * 100).toFixed(1)}%`);
      debugContent.push(`コントラスト: ${(localResult.imageFeatures.contrast * 100).toFixed(1)}%`);
      debugContent.push(`テクスチャ: ${localResult.imageFeatures.texture}`);
      debugContent.push('\n主要色:');
      localResult.imageFeatures.dominantColors.forEach((color, i) => {
        debugContent.push(`  ${i + 1}. RGB(${color.r}, ${color.g}, ${color.b}) - ${(color.ratio * 100).toFixed(1)}%`);
      });
    }
    
    debugContent.push('\n--- 検出された食材 ---');
    localResult.ingredients.forEach((ing, i) => {
      debugContent.push(`${i + 1}. ${ing.name} (信頼度: ${(ing.confidence * 100).toFixed(0)}%)`);
      if (ing.reason) {
        debugContent.push(`   理由: ${ing.reason}`);
      }
    });
    
    if (serverInfo) {
      debugContent.push('\n=== サーバーAPI呼び出し ===');
      debugContent.push('--- リクエスト ---');
      debugContent.push(serverInfo.serverRequest || 'なし');
      
      if (serverInfo.serverResponse) {
        debugContent.push('\n--- レスポンス ---');
        debugContent.push(serverInfo.serverResponse);
      }
      
      if (serverInfo.serverError) {
        debugContent.push('\n--- エラー ---');
        debugContent.push(serverInfo.serverError);
      }
    }
    
    if (localResult.analysisDetails) {
      debugContent.push('\n=== 詳細分析 ===');
      debugContent.push(localResult.analysisDetails);
    }

    return {
      menu_name: localResult.ingredients.length > 0 ? 
        `${localResult.ingredients[0].name}${localResult.ingredients.length > 1 ? 'など' : ''}` : 
        null,
      ingredients,
      calories: totalNutrition.calories,
      protein: totalNutrition.protein,
      fat: totalNutrition.fat,
      carbohydrate: totalNutrition.carbohydrate,
      fiber: totalNutrition.fiber,
      sodium: totalNutrition.sodium,
      debug: {
        request_prompt: 'ローカル処理: 画像特徴分析による食材検出',
        response_content: debugContent.join('\n'),
        response_preview: debugContent.slice(0, 10).join('\n') + (debugContent.length > 10 ? '\n...' : ''),
        parse_success: !serverInfo?.serverError,
        error_message: serverInfo?.serverError || null,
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
}

