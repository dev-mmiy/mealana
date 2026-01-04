from typing import Optional
from pydantic import BaseModel


class IngredientNutrition(BaseModel):
    """各食材の栄養成分"""
    calories: float
    protein: float
    fat: float
    carbohydrate: float
    fiber: float
    sodium: float


class Ingredient(BaseModel):
    name: str
    amount: Optional[str] = None
    confidence: float
    nutrition: Optional[IngredientNutrition] = None


class MealAnalysis(BaseModel):
    """食事分析結果（Gemini APIからのレスポンス）"""
    menu_name: Optional[str] = None  # メニュー名（例: カレー、ハンバーグなど）
    ingredients: list[Ingredient]


class DebugInfo(BaseModel):
    """デバッグ情報"""
    request_prompt: Optional[str] = None
    response_content: Optional[str] = None
    response_preview: Optional[str] = None  # 最初の500文字
    parse_success: bool = False
    error_message: Optional[str] = None


class NutritionResponse(BaseModel):
    menu_name: Optional[str] = None
    calories: float
    protein: float
    fat: float
    carbohydrate: float
    fiber: float
    sodium: float
    ingredients: list[Ingredient]
    debug: Optional[DebugInfo] = None

