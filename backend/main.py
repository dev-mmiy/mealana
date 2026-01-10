import os
import io
from typing import List, Tuple
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import google.generativeai as genai
from PIL import Image
from models import (
    Ingredient, NutritionResponse, MealAnalysis, IngredientNutrition, DebugInfo,
    IngredientNameRequest, IngredientNutritionResponse
)
from nutrition_calculator import NutritionCalculator
from admin_api import router as admin_router
from nutrition_api import router as nutrition_router
from database import get_db

load_dotenv()

app = FastAPI(title="Mealana API")

# CORS設定
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",  # 管理画面
        "http://127.0.0.1:3001",  # 管理画面
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 管理画面用APIを追加
app.include_router(admin_router)

# 栄養成分取得APIを追加
app.include_router(nutrition_router)

# Gemini APIキーの設定
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    # 利用可能なモデルを確認
    try:
        models = genai.list_models()
        available_models = [m.name for m in models if 'generateContent' in m.supported_generation_methods]
        print(f"利用可能なモデル: {available_models}")
        
        # 優先順位に従ってモデルを選択
        preferred_models = [
            'models/gemini-1.5-flash-latest',
            'models/gemini-1.5-flash',
            'models/gemini-1.5-pro-latest',
            'models/gemini-1.5-pro',
            'models/gemini-pro-vision',
            'models/gemini-pro'
        ]
        
        selected_model = None
        for model_name in preferred_models:
            if model_name in available_models:
                selected_model = model_name
                break
        
        if selected_model:
            print(f"選択したモデル: {selected_model}")
            gemini_model = genai.GenerativeModel(selected_model)
        else:
            # フォールバック: 最初の利用可能なモデルを使用
            if available_models:
                selected_model = available_models[0]
                print(f"フォールバック: {selected_model} を使用")
                gemini_model = genai.GenerativeModel(selected_model)
            else:
                print("警告: 利用可能なモデルが見つかりません")
                gemini_model = None
    except Exception as e:
        print(f"モデルリスト取得エラー: {str(e)}")
        # デフォルトモデルを試す
        try:
            gemini_model = genai.GenerativeModel('models/gemini-1.5-flash-latest')
            print("デフォルトモデル (gemini-1.5-flash-latest) を使用")
        except:
            try:
                gemini_model = genai.GenerativeModel('models/gemini-pro-vision')
                print("デフォルトモデル (gemini-pro-vision) を使用")
            except:
                gemini_model = None
                print("警告: モデルの初期化に失敗しました")
else:
    gemini_model = None
    print("警告: GEMINI_API_KEYが設定されていません。環境変数を確認してください。")

# 栄養成分計算機の初期化（データベースセッションはリクエストごとに設定）
def get_nutrition_calculator(db=None):
    """栄養成分計算機を取得（データベースセッション付き）"""
    return NutritionCalculator(db=db)


def load_image_from_file(image_file) -> Image.Image:
    """ファイルからPIL Imageを読み込む"""
    image_file.seek(0)
    return Image.open(io.BytesIO(image_file.read()))


async def detect_ingredients_from_image(image_file) -> Tuple[MealAnalysis, DebugInfo]:
    """Gemini APIを使用して画像からメニュー名、食材、推定量、栄養成分を検出"""
    if not gemini_model:
        # APIキーがない場合はモックデータを返す
        debug_info = DebugInfo(
            request_prompt="モックデータを使用（APIキー未設定）",
            response_content="モックデータ",
            response_preview="モックデータ",
            parse_success=True,
            error_message=None
        )
        return (
            MealAnalysis(
                menu_name="和食定食",
                ingredients=[
                    Ingredient(
                        name="ご飯",
                        amount="1杯（約150g）",
                        confidence=0.9,
                        nutrition=IngredientNutrition(
                            calories=252.0,
                            protein=3.75,
                            fat=0.45,
                            carbohydrate=55.65,
                            fiber=0.45,
                            sodium=1.5
                        )
                    ),
                    Ingredient(
                        name="味噌汁",
                        amount="1杯（約150g）",
                        confidence=0.85,
                        nutrition=IngredientNutrition(
                            calories=37.5,
                            protein=1.8,
                            fat=0.6,
                            carbohydrate=5.4,
                            fiber=0.6,
                            sodium=1260.0
                        )
                    ),
                    Ingredient(
                        name="焼き魚",
                        amount="1切れ（約100g）",
                        confidence=0.8,
                        nutrition=IngredientNutrition(
                            calories=200.0,
                            protein=20.0,
                            fat=12.0,
                            carbohydrate=0.0,
                            fiber=0.0,
                            sodium=100.0
                        )
                    ),
                ]
            ),
            debug_info
        )
    
    try:
        # 画像を読み込む
        image = load_image_from_file(image_file)
        
        # Gemini APIに送信するプロンプト
        prompt = """この食事の写真を分析して、以下の情報をJSON形式で返してください。

1. メニュー名: この食事のメニュー名を日本語で（例: カレーライス、ハンバーグ定食、和食定食など）
2. 食材リスト: 写真に写っている全ての食材をリストアップ
3. 各食材について:
   - 食材名（日本語、一般的な名称）
   - 推定量（例: 1杯、100g、1切れなど。可能な限り具体的に）
   - 信頼度（0.0-1.0の数値）
   - 栄養成分（100gあたりの値から推定量に換算した値）:
     * カロリー（kcal）
     * タンパク質（g）
     * 脂質（g）
     * 炭水化物（g）
     * 食物繊維（g）
     * ナトリウム（mg）

以下のJSON形式で返してください：
{
  "menu_name": "メニュー名",
  "ingredients": [
    {
      "name": "食材名",
      "amount": "推定量",
      "confidence": 0.0-1.0の数値,
      "nutrition": {
        "calories": 数値,
        "protein": 数値,
        "fat": 数値,
        "carbohydrate": 数値,
        "fiber": 数値,
        "sodium": 数値
      }
    }
  ]
}

注意事項:
- 栄養成分は推定量に基づいた実際の値（100gあたりの値から換算）を返してください
- 推定量が分からない場合は、一般的な量を推定してください（例: ご飯1杯=150g、味噌汁1杯=150g）
- 信頼度は、写真からどれだけ確実にその食材を識別できたかを示す数値です
- JSONのみを返してください。他の説明文やマークダウン記号は不要です。"""
        
        # Gemini APIを呼び出し
        response = gemini_model.generate_content([prompt, image])
        
        # レスポンスからテキストを取得
        content = response.text
        print(f"Gemini API レスポンス（最初の500文字）: {content[:500]}")
        
        # JSONをパース（```json や ``` で囲まれている可能性がある）
        import json
        import re
        
        # マークダウンコードブロックを削除
        content_cleaned = re.sub(r'```json\s*', '', content)
        content_cleaned = re.sub(r'```\s*', '', content_cleaned)
        content_cleaned = content_cleaned.strip()
        
        # JSON部分を抽出（{}で囲まれたJSONオブジェクトを探す）
        json_match = re.search(r'\{.*\}', content_cleaned, re.DOTALL)
        if json_match:
            json_str = json_match.group(0)
            try:
                data = json.loads(json_str)
                print(f"パース成功: menu_name={data.get('menu_name')}, ingredients数={len(data.get('ingredients', []))}")
                
                # MealAnalysisオブジェクトを作成
                ingredients = []
                for item in data.get("ingredients", []):
                    try:
                        nutrition_data = item.get("nutrition", {})
                        nutrition = None
                        if nutrition_data and isinstance(nutrition_data, dict):
                            nutrition = IngredientNutrition(
                                calories=float(nutrition_data.get("calories", 0) or 0),
                                protein=float(nutrition_data.get("protein", 0) or 0),
                                fat=float(nutrition_data.get("fat", 0) or 0),
                                carbohydrate=float(nutrition_data.get("carbohydrate", 0) or 0),
                                fiber=float(nutrition_data.get("fiber", 0) or 0),
                                sodium=float(nutrition_data.get("sodium", 0) or 0)
                            )
                        
                        ingredient = Ingredient(
                            name=item.get("name", ""),
                            amount=item.get("amount"),
                            confidence=float(item.get("confidence", 0.5) or 0.5),
                            nutrition=nutrition
                        )
                        ingredients.append(ingredient)
                    except Exception as e:
                        print(f"食材データのパースエラー: {item}, エラー: {str(e)}")
                        # エラーがあってもスキップして続行
                        continue
                
                if not ingredients:
                    raise ValueError("食材が1つも抽出できませんでした")
                
                debug_info = DebugInfo(
                    request_prompt=prompt,
                    response_content=content,
                    response_preview=content[:500],
                    parse_success=True,
                    error_message=None
                )
                
                return (
                    MealAnalysis(
                        menu_name=data.get("menu_name"),
                        ingredients=ingredients
                    ),
                    debug_info
                )
            except json.JSONDecodeError as e:
                print(f"JSONパースエラー: {str(e)}")
                print(f"パースしようとしたJSON: {json_str[:500]}")
                debug_info = DebugInfo(
                    request_prompt=prompt,
                    response_content=content,
                    response_preview=content[:500],
                    parse_success=False,
                    error_message=f"JSONパースエラー: {str(e)}"
                )
                return (
                    MealAnalysis(
                        menu_name=None,
                        ingredients=[
                            Ingredient(name="JSONパースエラー", amount=None, confidence=0.0)
                        ]
                    ),
                    debug_info
                )
        else:
            # JSONが見つからない場合、フォールバック処理
            print(f"JSONが見つかりませんでした。レスポンス内容: {content[:500]}")
            debug_info = DebugInfo(
                request_prompt=prompt,
                response_content=content,
                response_preview=content[:500],
                parse_success=False,
                error_message="JSONが見つかりませんでした"
            )
            return (
                MealAnalysis(
                    menu_name=None,
                    ingredients=[
                        Ingredient(name="食材判定に失敗しました", amount=None, confidence=0.0)
                    ]
                ),
                debug_info
            )
            
    except Exception as e:
        print(f"Gemini API エラー: {str(e)}")
        import traceback
        error_trace = traceback.format_exc()
        traceback.print_exc()
        
        debug_info = DebugInfo(
            request_prompt=prompt if 'prompt' in locals() else "エラー: プロンプト未設定",
            response_content=None,
            response_preview=None,
            parse_success=False,
            error_message=f"{str(e)}\n\n{error_trace}"
        )
        
        return (
            MealAnalysis(
                menu_name=None,
                ingredients=[
                    Ingredient(name="エラー: 食材判定に失敗しました", amount=None, confidence=0.0)
                ]
            ),
            debug_info
        )


@app.get("/")
async def root():
    return {"message": "Mealana API is running"}


@app.post("/api/analyze", response_model=NutritionResponse)
async def analyze_meal(image: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    食事の写真をアップロードして、メニュー名、食材、推定量、栄養成分を判定する
    """
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="画像ファイルをアップロードしてください")
    
    try:
        # 画像からメニュー名、食材、栄養成分を検出
        image.file.seek(0)  # ファイルポインタをリセット
        meal_analysis, debug_info = await detect_ingredients_from_image(image.file)
        
        # Gemini APIから栄養成分が取得できている場合はそれを使用
        # 取得できていない場合は、栄養成分計算機で補完
        total_calories = 0.0
        total_protein = 0.0
        total_fat = 0.0
        total_carbohydrate = 0.0
        total_fiber = 0.0
        total_sodium = 0.0
        
        ingredients = meal_analysis.ingredients
        for ingredient in ingredients:
            if ingredient.nutrition:
                # Gemini APIから取得した栄養成分を使用
                total_calories += ingredient.nutrition.calories
                total_protein += ingredient.nutrition.protein
                total_fat += ingredient.nutrition.fat
                total_carbohydrate += ingredient.nutrition.carbohydrate
                total_fiber += ingredient.nutrition.fiber
                total_sodium += ingredient.nutrition.sodium
            else:
                # 栄養成分が取得できていない場合は計算機で補完
                calculator = NutritionCalculator(db=db)
                nutrition = calculator.calculate_nutrition([ingredient])
                total_calories += nutrition["calories"]
                total_protein += nutrition["protein"]
                total_fat += nutrition["fat"]
                total_carbohydrate += nutrition["carbohydrate"]
                total_fiber += nutrition["fiber"]
                total_sodium += nutrition["sodium"]
        
        return NutritionResponse(
            menu_name=meal_analysis.menu_name,
            calories=total_calories,
            protein=total_protein,
            fat=total_fat,
            carbohydrate=total_carbohydrate,
            fiber=total_fiber,
            sodium=total_sodium,
            ingredients=ingredients,
            debug=debug_info
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"分析中にエラーが発生しました: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

