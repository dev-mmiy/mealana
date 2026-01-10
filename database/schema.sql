-- Mealana データベーススキーマ
-- PostgreSQL用DDL

-- 食材テーブル
CREATE TABLE IF NOT EXISTS ingredients (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    name_kana VARCHAR(255), -- カナ名（検索用）
    category VARCHAR(100), -- カテゴリ（主食、魚介類、肉類、野菜など）
    description TEXT, -- 説明
    unit VARCHAR(50) DEFAULT '100g', -- 単位（100g、1個など）
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE -- 有効/無効フラグ
);

-- 栄養成分テーブル
CREATE TABLE IF NOT EXISTS nutrition_data (
    id SERIAL PRIMARY KEY,
    ingredient_id INTEGER NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
    calories DECIMAL(10, 2) NOT NULL DEFAULT 0, -- カロリー（kcal）
    protein DECIMAL(10, 2) NOT NULL DEFAULT 0, -- タンパク質（g）
    fat DECIMAL(10, 2) NOT NULL DEFAULT 0, -- 脂質（g）
    carbohydrate DECIMAL(10, 2) NOT NULL DEFAULT 0, -- 炭水化物（g）
    fiber DECIMAL(10, 2) NOT NULL DEFAULT 0, -- 食物繊維（g）
    sodium DECIMAL(10, 2) NOT NULL DEFAULT 0, -- ナトリウム（mg）
    -- その他の栄養成分（必要に応じて追加）
    vitamin_a DECIMAL(10, 2) DEFAULT 0, -- ビタミンA（μg）
    vitamin_c DECIMAL(10, 2) DEFAULT 0, -- ビタミンC（mg）
    calcium DECIMAL(10, 2) DEFAULT 0, -- カルシウム（mg）
    iron DECIMAL(10, 2) DEFAULT 0, -- 鉄（mg）
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(ingredient_id)
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_ingredients_name ON ingredients(name);
CREATE INDEX IF NOT EXISTS idx_ingredients_category ON ingredients(category);
CREATE INDEX IF NOT EXISTS idx_ingredients_active ON ingredients(is_active);
CREATE INDEX IF NOT EXISTS idx_nutrition_ingredient_id ON nutrition_data(ingredient_id);

-- 更新日時を自動更新するトリガー関数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- トリガー作成
CREATE TRIGGER update_ingredients_updated_at BEFORE UPDATE ON ingredients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_nutrition_data_updated_at BEFORE UPDATE ON nutrition_data
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 初期データ投入用のビュー（食材と栄養成分を結合）
CREATE OR REPLACE VIEW ingredient_nutrition_view AS
SELECT 
    i.id,
    i.name,
    i.name_kana,
    i.category,
    i.description,
    i.unit,
    i.is_active,
    n.calories,
    n.protein,
    n.fat,
    n.carbohydrate,
    n.fiber,
    n.sodium,
    n.vitamin_a,
    n.vitamin_c,
    n.calcium,
    n.iron,
    i.created_at,
    i.updated_at
FROM ingredients i
LEFT JOIN nutrition_data n ON i.id = n.ingredient_id
WHERE i.is_active = TRUE;

-- コメント追加
COMMENT ON TABLE ingredients IS '食材マスタテーブル';
COMMENT ON TABLE nutrition_data IS '栄養成分データテーブル';
COMMENT ON COLUMN ingredients.category IS 'カテゴリ: 主食, 魚介類, 肉類, 野菜, 卵・乳製品, その他';
COMMENT ON COLUMN nutrition_data.sodium IS 'ナトリウム（mg）';

