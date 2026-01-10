"use client";

import { useState, useEffect } from "react";
import ImageUpload from "@/components/ImageUpload";
import NutritionResult from "@/components/NutritionResult";
import ProcessingMethodBadge from "@/components/ProcessingMethodBadge";
import ProcessingMethodSelector, { ProcessingMethod } from "@/components/ProcessingMethodSelector";
import { IntelligentRouter, ProcessingResult } from "@/lib/ml/router";

export interface IngredientNutrition {
  calories: number;
  protein: number;
  fat: number;
  carbohydrate: number;
  fiber: number;
  sodium: number;
}

export interface Ingredient {
  name: string;
  amount: string | null;
  confidence: number;
  nutrition?: IngredientNutrition;
}

export interface DebugInfo {
  request_prompt?: string | null;
  response_content?: string | null;
  response_preview?: string | null;
  parse_success: boolean;
  error_message?: string | null;
}

export interface NutritionInfo {
  menu_name?: string | null;
  calories: number;
  protein: number;
  fat: number;
  carbohydrate: number;
  fiber: number;
  sodium: number;
  ingredients: Ingredient[];
  debug?: DebugInfo | null;
}

// 開発モードの設定（環境変数で制御）
// NEXT_PUBLIC_DEV_MODE=true の場合のみ表示
const DEV_MODE_ENABLED = process.env.NEXT_PUBLIC_DEV_MODE === 'true';

export default function Home() {
  const [nutritionInfo, setNutritionInfo] = useState<NutritionInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingResult, setProcessingResult] = useState<ProcessingResult | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<ProcessingMethod>('auto');
  const [router] = useState(() => new IntelligentRouter());

  const handleImageUpload = async (file: File) => {
    setLoading(true);
    setError(null);
    setNutritionInfo(null);
    setProcessingResult(null);

    try {
      // インテリジェントルーティングを使用
      const userPreferences = {
        explicitChoice: selectedMethod === 'auto' ? undefined : selectedMethod,
      };
      
      const result: ProcessingResult = await router.process(file, userPreferences);

      // 処理結果を記録
      setProcessingResult(result);

      // 結果を設定
      setNutritionInfo(result.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-2 text-gray-800 dark:text-white">
            Mealana
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-300 mb-8">
            食事の写真から食材を判定し、栄養成分を計算します
          </p>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
            <ImageUpload onUpload={handleImageUpload} loading={loading} />
            <ProcessingMethodSelector
              value={selectedMethod}
              onChange={setSelectedMethod}
              enabled={DEV_MODE_ENABLED}
            />
            {processingResult && (
              <div className="mt-4">
                <ProcessingMethodBadge
                  method={processingResult.source}
                  reason={processingResult.decision.reason}
                  processingTime={processingResult.processingTime}
                />
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          {nutritionInfo && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <NutritionResult nutritionInfo={nutritionInfo} />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

