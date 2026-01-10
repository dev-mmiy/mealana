"""
食材管理用のAPIエンドポイント
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from database import get_db
from db_models import Ingredient, NutritionData

router = APIRouter(prefix="/admin", tags=["admin"])


class IngredientCreate(BaseModel):
    name: str
    name_kana: str | None = None
    category: str | None = None
    description: str | None = None
    unit: str = "100g"
    calories: float = 0
    protein: float = 0
    fat: float = 0
    carbohydrate: float = 0
    fiber: float = 0
    sodium: float = 0


class IngredientUpdate(BaseModel):
    name: str | None = None
    name_kana: str | None = None
    category: str | None = None
    description: str | None = None
    unit: str | None = None
    is_active: bool | None = None
    calories: float | None = None
    protein: float | None = None
    fat: float | None = None
    carbohydrate: float | None = None
    fiber: float | None = None
    sodium: float | None = None


class IngredientResponse(BaseModel):
    id: int
    name: str
    name_kana: str | None
    category: str | None
    description: str | None
    unit: str
    is_active: bool
    nutrition: dict | None = None

    class Config:
        from_attributes = True


@router.get("/ingredients", response_model=List[IngredientResponse])
async def get_ingredients(
    category: str | None = None,
    is_active: bool | None = None,
    db: Session = Depends(get_db),
):
    """食材一覧を取得"""
    query = db.query(Ingredient)
    
    if category:
        query = query.filter(Ingredient.category == category)
    if is_active is not None:
        query = query.filter(Ingredient.is_active == is_active)
    
    ingredients = query.order_by(Ingredient.name).all()
    
    result = []
    for ing in ingredients:
        nutrition = None
        if ing.nutrition:
            nutrition = {
                "calories": float(ing.nutrition.calories),
                "protein": float(ing.nutrition.protein),
                "fat": float(ing.nutrition.fat),
                "carbohydrate": float(ing.nutrition.carbohydrate),
                "fiber": float(ing.nutrition.fiber),
                "sodium": float(ing.nutrition.sodium),
            }
        
        result.append(
            IngredientResponse(
                id=ing.id,
                name=ing.name,
                name_kana=ing.name_kana,
                category=ing.category,
                description=ing.description,
                unit=ing.unit,
                is_active=ing.is_active,
                nutrition=nutrition,
            )
        )
    
    return result


@router.get("/ingredients/{ingredient_id}", response_model=IngredientResponse)
async def get_ingredient(ingredient_id: int, db: Session = Depends(get_db)):
    """食材詳細を取得"""
    ingredient = db.query(Ingredient).filter(Ingredient.id == ingredient_id).first()
    if not ingredient:
        raise HTTPException(status_code=404, detail="食材が見つかりません")
    
    nutrition = None
    if ingredient.nutrition:
        nutrition = {
            "calories": float(ingredient.nutrition.calories),
            "protein": float(ingredient.nutrition.protein),
            "fat": float(ingredient.nutrition.fat),
            "carbohydrate": float(ingredient.nutrition.carbohydrate),
            "fiber": float(ingredient.nutrition.fiber),
            "sodium": float(ingredient.nutrition.sodium),
        }
    
    return IngredientResponse(
        id=ingredient.id,
        name=ingredient.name,
        name_kana=ingredient.name_kana,
        category=ingredient.category,
        description=ingredient.description,
        unit=ingredient.unit,
        is_active=ingredient.is_active,
        nutrition=nutrition,
    )


@router.post("/ingredients", response_model=IngredientResponse)
async def create_ingredient(data: IngredientCreate, db: Session = Depends(get_db)):
    """新規食材を作成"""
    # 既存チェック
    existing = db.query(Ingredient).filter(Ingredient.name == data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="この食材名は既に存在します")
    
    # 食材作成
    ingredient = Ingredient(
        name=data.name,
        name_kana=data.name_kana,
        category=data.category,
        description=data.description,
        unit=data.unit,
    )
    db.add(ingredient)
    db.flush()
    
    # 栄養成分作成
    nutrition = NutritionData(
        ingredient_id=ingredient.id,
        calories=data.calories,
        protein=data.protein,
        fat=data.fat,
        carbohydrate=data.carbohydrate,
        fiber=data.fiber,
        sodium=data.sodium,
    )
    db.add(nutrition)
    db.commit()
    db.refresh(ingredient)
    
    return IngredientResponse(
        id=ingredient.id,
        name=ingredient.name,
        name_kana=ingredient.name_kana,
        category=ingredient.category,
        description=ingredient.description,
        unit=ingredient.unit,
        is_active=ingredient.is_active,
        nutrition={
            "calories": float(nutrition.calories),
            "protein": float(nutrition.protein),
            "fat": float(nutrition.fat),
            "carbohydrate": float(nutrition.carbohydrate),
            "fiber": float(nutrition.fiber),
            "sodium": float(nutrition.sodium),
        },
    )


@router.put("/ingredients/{ingredient_id}", response_model=IngredientResponse)
async def update_ingredient(
    ingredient_id: int, data: IngredientUpdate, db: Session = Depends(get_db)
):
    """食材を更新"""
    ingredient = db.query(Ingredient).filter(Ingredient.id == ingredient_id).first()
    if not ingredient:
        raise HTTPException(status_code=404, detail="食材が見つかりません")
    
    # 食材情報を更新
    if data.name is not None:
        ingredient.name = data.name
    if data.name_kana is not None:
        ingredient.name_kana = data.name_kana
    if data.category is not None:
        ingredient.category = data.category
    if data.description is not None:
        ingredient.description = data.description
    if data.unit is not None:
        ingredient.unit = data.unit
    if data.is_active is not None:
        ingredient.is_active = data.is_active
    
    # 栄養成分を更新
    if ingredient.nutrition:
        nutrition = ingredient.nutrition
    else:
        nutrition = NutritionData(ingredient_id=ingredient.id)
        db.add(nutrition)
    
    if data.calories is not None:
        nutrition.calories = data.calories
    if data.protein is not None:
        nutrition.protein = data.protein
    if data.fat is not None:
        nutrition.fat = data.fat
    if data.carbohydrate is not None:
        nutrition.carbohydrate = data.carbohydrate
    if data.fiber is not None:
        nutrition.fiber = data.fiber
    if data.sodium is not None:
        nutrition.sodium = data.sodium
    
    db.commit()
    db.refresh(ingredient)
    
    nutrition_dict = None
    if ingredient.nutrition:
        nutrition_dict = {
            "calories": float(ingredient.nutrition.calories),
            "protein": float(ingredient.nutrition.protein),
            "fat": float(ingredient.nutrition.fat),
            "carbohydrate": float(ingredient.nutrition.carbohydrate),
            "fiber": float(ingredient.nutrition.fiber),
            "sodium": float(ingredient.nutrition.sodium),
        }
    
    return IngredientResponse(
        id=ingredient.id,
        name=ingredient.name,
        name_kana=ingredient.name_kana,
        category=ingredient.category,
        description=ingredient.description,
        unit=ingredient.unit,
        is_active=ingredient.is_active,
        nutrition=nutrition_dict,
    )


@router.patch("/ingredients/{ingredient_id}")
async def patch_ingredient(
    ingredient_id: int, data: IngredientUpdate, db: Session = Depends(get_db)
):
    """食材を部分更新（主にis_activeの切り替え用）"""
    return await update_ingredient(ingredient_id, data, db)


@router.delete("/ingredients/{ingredient_id}")
async def delete_ingredient(ingredient_id: int, db: Session = Depends(get_db)):
    """食材を削除"""
    ingredient = db.query(Ingredient).filter(Ingredient.id == ingredient_id).first()
    if not ingredient:
        raise HTTPException(status_code=404, detail="食材が見つかりません")
    
    db.delete(ingredient)
    db.commit()
    
    return {"message": "食材を削除しました"}

