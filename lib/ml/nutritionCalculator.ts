/**
 * フロントエンド用栄養成分計算機
 * ローカル処理で使用
 */

// 簡易的な栄養成分データベース（100gあたり）
const FOOD_DATABASE: Record<string, {
  calories: number;
  protein: number;
  fat: number;
  carbohydrate: number;
  fiber: number;
  sodium: number; // mg
}> = {
  'ご飯': { calories: 168, protein: 2.5, fat: 0.3, carbohydrate: 37.1, fiber: 0.3, sodium: 1 },
  '白米': { calories: 168, protein: 2.5, fat: 0.3, carbohydrate: 37.1, fiber: 0.3, sodium: 1 },
  '米': { calories: 168, protein: 2.5, fat: 0.3, carbohydrate: 37.1, fiber: 0.3, sodium: 1 },
  'パン': { calories: 264, protein: 9.3, fat: 3.5, carbohydrate: 50.6, fiber: 2.3, sodium: 520 },
  'うどん': { calories: 105, protein: 2.6, fat: 0.4, carbohydrate: 21.6, fiber: 0.8, sodium: 120 },
  'そば': { calories: 132, protein: 4.8, fat: 0.5, carbohydrate: 26.0, fiber: 2.0, sodium: 2 },
  'ラーメン': { calories: 149, protein: 4.2, fat: 0.6, carbohydrate: 29.2, fiber: 1.0, sodium: 1730 },
  '味噌汁': { calories: 19, protein: 0.9, fat: 0.3, carbohydrate: 2.8, fiber: 0.3, sodium: 600 },
  'スープ': { calories: 15, protein: 0.5, fat: 0.2, carbohydrate: 2.5, fiber: 0.2, sodium: 400 },
  '焼き魚': { calories: 200, protein: 20.0, fat: 11.0, carbohydrate: 0.0, fiber: 0.0, sodium: 500 },
  '魚': { calories: 200, protein: 20.0, fat: 11.0, carbohydrate: 0.0, fiber: 0.0, sodium: 500 },
  '肉': { calories: 250, protein: 18.0, fat: 19.0, carbohydrate: 0.0, fiber: 0.0, sodium: 60 },
  '野菜': { calories: 20, protein: 1.0, fat: 0.1, carbohydrate: 4.0, fiber: 2.0, sodium: 5 },
  'サラダ': { calories: 15, protein: 0.8, fat: 0.1, carbohydrate: 3.0, fiber: 1.5, sodium: 3 },
  'トマト': { calories: 19, protein: 0.7, fat: 0.1, carbohydrate: 4.7, fiber: 1.0, sodium: 3 },
  '卵': { calories: 151, protein: 12.3, fat: 10.3, carbohydrate: 0.3, fiber: 0.0, sodium: 420 },
  '定食': { calories: 600, protein: 25.0, fat: 15.0, carbohydrate: 80.0, fiber: 3.0, sodium: 2000 },
};

/**
 * 食材名から栄養成分を取得
 */
export function getNutritionForFood(foodName: string): {
  calories: number;
  protein: number;
  fat: number;
  carbohydrate: number;
  fiber: number;
  sodium: number;
} | null {
  // 完全一致
  if (FOOD_DATABASE[foodName]) {
    return FOOD_DATABASE[foodName];
  }

  // 部分一致
  for (const [key, value] of Object.entries(FOOD_DATABASE)) {
    if (foodName.includes(key) || key.includes(foodName)) {
      return value;
    }
  }

  return null;
}

/**
 * 食材リストから総栄養成分を計算
 */
export function calculateTotalNutrition(ingredients: Array<{
  name: string;
  confidence: number;
  amount?: string | null;
}>): {
  calories: number;
  protein: number;
  fat: number;
  carbohydrate: number;
  fiber: number;
  sodium: number;
} {
  let totalCalories = 0;
  let totalProtein = 0;
  let totalFat = 0;
  let totalCarbohydrate = 0;
  let totalFiber = 0;
  let totalSodium = 0;

  for (const ingredient of ingredients) {
    const nutrition = getNutritionForFood(ingredient.name);
    if (!nutrition) continue;

    // 推定量を解析（簡易版）
    const amount = parseAmount(ingredient.amount || '100g');
    const ratio = amount / 100; // 100gあたりの値から換算
    const confidence = ingredient.confidence || 0.5;

    // 信頼度を考慮して計算
    totalCalories += nutrition.calories * ratio * confidence;
    totalProtein += nutrition.protein * ratio * confidence;
    totalFat += nutrition.fat * ratio * confidence;
    totalCarbohydrate += nutrition.carbohydrate * ratio * confidence;
    totalFiber += nutrition.fiber * ratio * confidence;
    totalSodium += nutrition.sodium * ratio * confidence;
  }

  return {
    calories: totalCalories,
    protein: totalProtein,
    fat: totalFat,
    carbohydrate: totalCarbohydrate,
    fiber: totalFiber,
    sodium: totalSodium,
  };
}

/**
 * 推定量を解析（簡易版）
 */
function parseAmount(amountStr: string): number {
  // 数値と単位を抽出
  const match = amountStr.match(/(\d+(?:\.\d+)?)\s*(g|グラム|kg|キロ|杯|個|枚|切れ)/);
  if (match) {
    const value = parseFloat(match[1]);
    const unit = match[2];

    if (unit === 'g' || unit === 'グラム') {
      return value;
    } else if (unit === 'kg' || unit === 'キロ') {
      return value * 1000;
    } else if (unit === '杯') {
      return value * 150; // 1杯 ≈ 150g
    } else if (unit === '個' || unit === '枚') {
      return value * 50; // 1個 ≈ 50g
    } else if (unit === '切れ') {
      return value * 30; // 1切れ ≈ 30g
    }
  }

  // デフォルト: 100g
  return 100;
}

