/**
 * APIクライアント
 */
import { NutritionInfo } from "@/app/page";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function analyzeMeal(imageFile: File): Promise<NutritionInfo> {
  const formData = new FormData();
  formData.append("image", imageFile);

  const response = await fetch(`${API_URL}/api/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("分析に失敗しました");
  }

  return await response.json();
}

/**
 * 食材名リストから栄養成分を取得
 */
export async function getNutritionFromNames(ingredientNames: string[]): Promise<{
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
}> {
  const response = await fetch(`${API_URL}/api/nutrition/from-names`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ingredient_names: ingredientNames,
    }),
  });

  if (!response.ok) {
    throw new Error("栄養成分の取得に失敗しました");
  }

  return await response.json();
}

