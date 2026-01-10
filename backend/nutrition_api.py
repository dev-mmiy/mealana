"""
食材名から栄養成分を取得するAPI
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from models import IngredientNameRequest, IngredientNutritionResponse, Ingredient, IngredientNutrition
from database import get_db
from db_models import Ingredient as DBIngredient

router = APIRouter(prefix="/api", tags=["nutrition"])


@router.post("/nutrition/from-names", response_model=IngredientNutritionResponse)
async def get_nutrition_from_names(
    request: IngredientNameRequest,
    db: Session = Depends(get_db)
):
    """
    食材名のリストから栄養成分を取得
    ローカル処理で検出された食材名から栄養成分を取得するために使用
    """
    ingredients: List[Ingredient] = []

    for ingredient_name in request.ingredient_names:
        # データベースから検索
        db_ingredient = None

        # 完全一致で検索
        db_ingredient = db.query(DBIngredient).filter(
            DBIngredient.name == ingredient_name,
            DBIngredient.is_active == True
        ).first()

        # 部分一致で検索
        if not db_ingredient:
            db_ingredient = db.query(DBIngredient).filter(
                DBIngredient.name.contains(ingredient_name),
                DBIngredient.is_active == True
            ).first()

        if db_ingredient and db_ingredient.nutrition:
            # データベースから取得
            nutrition = IngredientNutrition(
                calories=float(db_ingredient.nutrition.calories),
                protein=float(db_ingredient.nutrition.protein),
                fat=float(db_ingredient.nutrition.fat),
                carbohydrate=float(db_ingredient.nutrition.carbohydrate),
                fiber=float(db_ingredient.nutrition.fiber),
                sodium=float(db_ingredient.nutrition.sodium),
            )
            ingredients.append(Ingredient(
                name=db_ingredient.name,
                amount=None,
                confidence=1.0,  # DBから取得したので信頼度は高い
                nutrition=nutrition,
            ))
        else:
            # データベースに見つからない場合は、栄養成分なしで追加
            ingredients.append(Ingredient(
                name=ingredient_name,
                amount=None,
                confidence=0.5,  # 低信頼度
                nutrition=None,
            ))

    return IngredientNutritionResponse(ingredients=ingredients)

