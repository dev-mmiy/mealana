"use client";

import { NutritionInfo } from "@/app/page";
import DebugPanel from "./DebugPanel";

interface NutritionResultProps {
  nutritionInfo: NutritionInfo;
}

export default function NutritionResult({ nutritionInfo }: NutritionResultProps) {
  // ナトリウムをmgからgに変換（小数点第2位まで）
  const sodiumInGrams = (nutritionInfo.sodium / 1000).toFixed(2);
  
  const nutritionItems = [
    { label: "カロリー", value: nutritionInfo.calories, unit: "kcal", color: "bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200" },
    { label: "タンパク質", value: nutritionInfo.protein, unit: "g", color: "bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200" },
    { label: "脂質", value: nutritionInfo.fat, unit: "g", color: "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200" },
    { label: "炭水化物", value: nutritionInfo.carbohydrate, unit: "g", color: "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200" },
    { label: "食物繊維", value: nutritionInfo.fiber, unit: "g", color: "bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-200" },
    { label: "ナトリウム", value: sodiumInGrams, unit: "g", color: "bg-indigo-100 dark:bg-indigo-900/20 text-indigo-800 dark:text-indigo-200", isString: true },
  ];

  return (
    <div className="space-y-6">
      {nutritionInfo.menu_name && (
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-4 text-white">
          <h2 className="text-xl font-semibold mb-1">メニュー名</h2>
          <p className="text-3xl font-bold">{nutritionInfo.menu_name}</p>
        </div>
      )}
      
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
        栄養成分分析結果
      </h2>

      {/* 栄養成分カード */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {nutritionItems.map((item) => (
          <div
            key={item.label}
            className={`${item.color} rounded-lg p-4 text-center`}
          >
            <div className="text-sm font-medium mb-1">{item.label}</div>
            <div className="text-2xl font-bold">
              {item.isString ? item.value : item.value.toFixed(1)}
              <span className="text-sm font-normal ml-1">{item.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 検出された食材 */}
      <div>
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">
          検出された食材
        </h3>
        <div className="space-y-3">
          {nutritionInfo.ingredients.map((ingredient, index) => (
            <div
              key={index}
              className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex-1">
                  <span className="font-medium text-gray-800 dark:text-white text-lg">
                    {ingredient.name}
                  </span>
                  {ingredient.amount && (
                    <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                      ({ingredient.amount})
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  信頼度: {(ingredient.confidence * 100).toFixed(0)}%
                </div>
              </div>
              
              {ingredient.nutrition && (
                <div className="mt-3 pt-3 border-t border-gray-300 dark:border-gray-600">
                  <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    栄養成分（この食材）:
                  </div>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
                    <div className="text-center">
                      <div className="text-gray-600 dark:text-gray-400">カロリー</div>
                      <div className="font-semibold text-gray-800 dark:text-white">
                        {ingredient.nutrition.calories.toFixed(0)}kcal
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-600 dark:text-gray-400">タンパク質</div>
                      <div className="font-semibold text-gray-800 dark:text-white">
                        {ingredient.nutrition.protein.toFixed(1)}g
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-600 dark:text-gray-400">脂質</div>
                      <div className="font-semibold text-gray-800 dark:text-white">
                        {ingredient.nutrition.fat.toFixed(1)}g
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-600 dark:text-gray-400">炭水化物</div>
                      <div className="font-semibold text-gray-800 dark:text-white">
                        {ingredient.nutrition.carbohydrate.toFixed(1)}g
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-600 dark:text-gray-400">食物繊維</div>
                      <div className="font-semibold text-gray-800 dark:text-white">
                        {ingredient.nutrition.fiber.toFixed(1)}g
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-600 dark:text-gray-400">ナトリウム</div>
                      <div className="font-semibold text-gray-800 dark:text-white">
                        {(ingredient.nutrition.sodium / 1000).toFixed(2)}g
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* デバッグパネル */}
      <DebugPanel debugInfo={nutritionInfo.debug} />
    </div>
  );
}

