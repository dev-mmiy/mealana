"""
栄養成分計算モジュール
食材名から栄養成分を計算します
データベースから読み込むか、フォールバックとして辞書を使用
"""

from typing import List, Optional
from models import Ingredient
from sqlalchemy.orm import Session
from db_models import Ingredient as DBIngredient


class NutritionCalculator:
    """栄養成分を計算するクラス"""
    
    def __init__(self, db: Optional[Session] = None):
        """データベースセッションを設定（オプション）"""
        self.db = db
    
    # フォールバック用の食品成分データベース（簡易版）
    # データベースが利用できない場合に使用
    FOOD_DATABASE = {
        # 主食
        "ご飯": {"calories": 168, "protein": 2.5, "fat": 0.3, "carbohydrate": 37.1, "fiber": 0.3, "sodium": 1, "unit": "100g"},
        "白米": {"calories": 168, "protein": 2.5, "fat": 0.3, "carbohydrate": 37.1, "fiber": 0.3, "sodium": 1, "unit": "100g"},
        "米": {"calories": 168, "protein": 2.5, "fat": 0.3, "carbohydrate": 37.1, "fiber": 0.3, "sodium": 1, "unit": "100g"},
        "パン": {"calories": 264, "protein": 9.3, "fat": 3.5, "carbohydrate": 50.6, "fiber": 2.3, "sodium": 520, "unit": "100g"},
        "うどん": {"calories": 105, "protein": 2.6, "fat": 0.4, "carbohydrate": 21.6, "fiber": 0.8, "sodium": 120, "unit": "100g"},
        "そば": {"calories": 132, "protein": 4.8, "fat": 0.5, "carbohydrate": 26.0, "fiber": 2.0, "sodium": 2, "unit": "100g"},
        "ラーメン": {"calories": 149, "protein": 4.2, "fat": 0.6, "carbohydrate": 29.2, "fiber": 1.0, "sodium": 1730, "unit": "100g"},
        
        # 汁物
        "味噌汁": {"calories": 25, "protein": 1.2, "fat": 0.4, "carbohydrate": 3.6, "fiber": 0.4, "sodium": 840, "unit": "100g"},
        "スープ": {"calories": 30, "protein": 1.0, "fat": 1.0, "carbohydrate": 4.0, "fiber": 0.5, "sodium": 500, "unit": "100g"},
        
        # 魚介類
        "焼き魚": {"calories": 200, "protein": 20.0, "fat": 12.0, "carbohydrate": 0.0, "fiber": 0.0, "sodium": 100, "unit": "100g"},
        "サバ": {"calories": 247, "protein": 20.6, "fat": 16.8, "carbohydrate": 0.3, "fiber": 0.0, "sodium": 100, "unit": "100g"},
        "サケ": {"calories": 133, "protein": 22.3, "fat": 4.1, "carbohydrate": 0.1, "fiber": 0.0, "sodium": 83, "unit": "100g"},
        "マグロ": {"calories": 108, "protein": 24.3, "fat": 0.4, "carbohydrate": 0.1, "fiber": 0.0, "sodium": 43, "unit": "100g"},
        "エビ": {"calories": 84, "protein": 18.4, "fat": 0.3, "carbohydrate": 0.1, "fiber": 0.0, "sodium": 230, "unit": "100g"},
        
        # 肉類
        "牛肉": {"calories": 259, "protein": 19.1, "fat": 19.2, "carbohydrate": 0.0, "fiber": 0.0, "sodium": 50, "unit": "100g"},
        "豚肉": {"calories": 263, "protein": 19.3, "fat": 19.2, "carbohydrate": 0.0, "fiber": 0.0, "sodium": 50, "unit": "100g"},
        "鶏肉": {"calories": 200, "protein": 19.5, "fat": 12.3, "carbohydrate": 0.0, "fiber": 0.0, "sodium": 50, "unit": "100g"},
        "鶏もも肉": {"calories": 200, "protein": 19.5, "fat": 12.3, "carbohydrate": 0.0, "fiber": 0.0, "sodium": 50, "unit": "100g"},
        "鶏むね肉": {"calories": 191, "protein": 24.4, "fat": 9.2, "carbohydrate": 0.0, "fiber": 0.0, "sodium": 50, "unit": "100g"},
        
        # 野菜
        "キャベツ": {"calories": 23, "protein": 1.3, "fat": 0.2, "carbohydrate": 5.2, "fiber": 1.8, "sodium": 5, "unit": "100g"},
        "レタス": {"calories": 12, "protein": 0.6, "fat": 0.1, "carbohydrate": 2.8, "fiber": 1.1, "sodium": 2, "unit": "100g"},
        "トマト": {"calories": 19, "protein": 0.7, "fat": 0.1, "carbohydrate": 4.7, "fiber": 1.0, "sodium": 3, "unit": "100g"},
        "きゅうり": {"calories": 14, "protein": 1.0, "fat": 0.1, "carbohydrate": 3.0, "fiber": 1.1, "sodium": 1, "unit": "100g"},
        "にんじん": {"calories": 37, "protein": 0.6, "fat": 0.1, "carbohydrate": 9.3, "fiber": 2.5, "sodium": 28, "unit": "100g"},
        "玉ねぎ": {"calories": 37, "protein": 1.0, "fat": 0.1, "carbohydrate": 8.8, "fiber": 1.6, "sodium": 2, "unit": "100g"},
        "じゃがいも": {"calories": 76, "protein": 1.6, "fat": 0.1, "carbohydrate": 17.6, "fiber": 1.3, "sodium": 1, "unit": "100g"},
        "ほうれん草": {"calories": 20, "protein": 2.2, "fat": 0.4, "carbohydrate": 2.0, "fiber": 2.8, "sodium": 16, "unit": "100g"},
        
        # 卵・乳製品
        "卵": {"calories": 151, "protein": 12.3, "fat": 10.3, "carbohydrate": 0.3, "fiber": 0.0, "sodium": 130, "unit": "1個(50g)"},
        "牛乳": {"calories": 67, "protein": 3.3, "fat": 3.8, "carbohydrate": 4.8, "fiber": 0.0, "sodium": 44, "unit": "100g"},
        "チーズ": {"calories": 356, "protein": 25.7, "fat": 26.0, "carbohydrate": 1.4, "fiber": 0.0, "sodium": 1100, "unit": "100g"},
        
        # その他
        "豆腐": {"calories": 56, "protein": 4.9, "fat": 3.0, "carbohydrate": 2.0, "fiber": 0.3, "sodium": 12, "unit": "100g"},
        "納豆": {"calories": 200, "protein": 16.5, "fat": 10.0, "carbohydrate": 12.1, "fiber": 6.7, "sodium": 2, "unit": "1パック(50g)"},
    }
    
    def parse_amount(self, amount_str: str) -> float:
        """量の文字列を数値に変換（例: "1杯" -> 150g, "100g" -> 100g）"""
        if not amount_str:
            return 100.0  # デフォルト値
        
        import re
        
        # 数値を抽出
        numbers = re.findall(r'\d+\.?\d*', amount_str)
        if not numbers:
            return 100.0
        
        value = float(numbers[0])
        
        # 単位に応じて変換
        if "杯" in amount_str or "碗" in amount_str:
            # ご飯1杯 ≈ 150g, 味噌汁1杯 ≈ 150g
            return value * 150
        elif "個" in amount_str:
            # 卵1個 ≈ 50g
            return value * 50
        elif "パック" in amount_str:
            # 納豆1パック ≈ 50g
            return value * 50
        elif "g" in amount_str.lower() or "グラム" in amount_str:
            return value
        else:
            # 単位が不明な場合は100gとして扱う
            return value * 100
    
    def find_food_in_database(self, ingredient_name: str) -> dict:
        """食材名からデータベースを検索（DB優先、フォールバックは辞書）"""
        # データベースが利用可能な場合はDBから検索
        if self.db:
            try:
                # 完全一致で検索
                db_ingredient = self.db.query(DBIngredient).filter(
                    DBIngredient.name == ingredient_name,
                    DBIngredient.is_active == True
                ).first()
                
                if db_ingredient and db_ingredient.nutrition:
                    return {
                        "calories": float(db_ingredient.nutrition.calories),
                        "protein": float(db_ingredient.nutrition.protein),
                        "fat": float(db_ingredient.nutrition.fat),
                        "carbohydrate": float(db_ingredient.nutrition.carbohydrate),
                        "fiber": float(db_ingredient.nutrition.fiber),
                        "sodium": float(db_ingredient.nutrition.sodium),
                        "unit": db_ingredient.unit
                    }
                
                # 部分一致で検索
                db_ingredient = self.db.query(DBIngredient).filter(
                    DBIngredient.name.contains(ingredient_name),
                    DBIngredient.is_active == True
                ).first()
                
                if db_ingredient and db_ingredient.nutrition:
                    return {
                        "calories": float(db_ingredient.nutrition.calories),
                        "protein": float(db_ingredient.nutrition.protein),
                        "fat": float(db_ingredient.nutrition.fat),
                        "carbohydrate": float(db_ingredient.nutrition.carbohydrate),
                        "fiber": float(db_ingredient.nutrition.fiber),
                        "sodium": float(db_ingredient.nutrition.sodium),
                        "unit": db_ingredient.unit
                    }
            except Exception as e:
                print(f"データベース検索エラー: {str(e)}")
                # エラー時はフォールバックに続行
        
        # フォールバック: 辞書から検索
        # 完全一致
        if ingredient_name in self.FOOD_DATABASE:
            return self.FOOD_DATABASE[ingredient_name]
        
        # 部分一致
        for food_name, nutrition in self.FOOD_DATABASE.items():
            if food_name in ingredient_name or ingredient_name in food_name:
                return nutrition
        
        # 見つからない場合はデフォルト値
        return {
            "calories": 100,
            "protein": 5.0,
            "fat": 3.0,
            "carbohydrate": 10.0,
            "fiber": 1.0,
            "sodium": 100,
            "unit": "100g"
        }
    
    def calculate_nutrition(self, ingredients: List[Ingredient]) -> dict:
        """食材リストから栄養成分を計算"""
        total_calories = 0.0
        total_protein = 0.0
        total_fat = 0.0
        total_carbohydrate = 0.0
        total_fiber = 0.0
        total_sodium = 0.0
        
        for ingredient in ingredients:
            # データベースから栄養情報を取得
            nutrition = self.find_food_in_database(ingredient.name)
            
            # 量を解析
            amount_g = self.parse_amount(ingredient.amount or "100g")
            
            # 100gあたりの値から実際の量に変換
            ratio = amount_g / 100.0
            
            # 信頼度を考慮して計算
            confidence = ingredient.confidence if ingredient.confidence > 0 else 0.5
            
            total_calories += nutrition["calories"] * ratio * confidence
            total_protein += nutrition["protein"] * ratio * confidence
            total_fat += nutrition["fat"] * ratio * confidence
            total_carbohydrate += nutrition["carbohydrate"] * ratio * confidence
            total_fiber += nutrition["fiber"] * ratio * confidence
            total_sodium += nutrition["sodium"] * ratio * confidence
        
        return {
            "calories": total_calories,
            "protein": total_protein,
            "fat": total_fat,
            "carbohydrate": total_carbohydrate,
            "fiber": total_fiber,
            "sodium": total_sodium,
        }

