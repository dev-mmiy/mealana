"""
Pydanticモデル定義
"""
from typing import List, Optional
from pydantic import BaseModel


class IngredientNutrition(BaseModel):
    """食材の栄養成分"""
    calories: float
    protein: float
    fat: float
    carbohydrate: float
    fiber: float
    sodium: float


class Ingredient(BaseModel):
    """食材情報"""
    name: str
    amount: Optional[str] = None
    confidence: float
    nutrition: Optional[IngredientNutrition] = None


class MealAnalysis(BaseModel):
    """食事分析結果"""
    menu_name: Optional[str] = None
    ingredients: List[Ingredient]


class NutritionResponse(BaseModel):
    """栄養成分レスポンス"""
    menu_name: Optional[str] = None
    calories: float
    protein: float
    fat: float
    carbohydrate: float
    fiber: float
    sodium: float
    ingredients: List[Ingredient]
    debug: Optional['DebugInfo'] = None


class DebugInfo(BaseModel):
    """デバッグ情報"""
    request_prompt: Optional[str] = None
    response_content: Optional[str] = None
    response_preview: Optional[str] = None
    parse_success: bool
    error_message: Optional[str] = None


class IngredientNameRequest(BaseModel):
    """食材名リストリクエスト"""
    ingredient_names: List[str]


class IngredientNutritionResponse(BaseModel):
    """食材栄養成分レスポンス"""
    ingredients: List[Ingredient]


# 循環参照を解決
NutritionResponse.model_rebuild()
