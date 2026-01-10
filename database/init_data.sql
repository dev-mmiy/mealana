-- 初期データ投入用SQL
-- 既存のFOOD_DATABASEから移行

-- 主食
INSERT INTO ingredients (name, category, unit) VALUES
('ご飯', '主食', '100g'),
('白米', '主食', '100g'),
('米', '主食', '100g'),
('パン', '主食', '100g'),
('うどん', '主食', '100g'),
('そば', '主食', '100g'),
('ラーメン', '主食', '100g')
ON CONFLICT (name) DO NOTHING;

-- 汁物
INSERT INTO ingredients (name, category, unit) VALUES
('味噌汁', '汁物', '100g'),
('スープ', '汁物', '100g')
ON CONFLICT (name) DO NOTHING;

-- 魚介類
INSERT INTO ingredients (name, category, unit) VALUES
('焼き魚', '魚介類', '100g'),
('サバ', '魚介類', '100g'),
('サケ', '魚介類', '100g'),
('マグロ', '魚介類', '100g'),
('エビ', '魚介類', '100g')
ON CONFLICT (name) DO NOTHING;

-- 肉類
INSERT INTO ingredients (name, category, unit) VALUES
('牛肉', '肉類', '100g'),
('豚肉', '肉類', '100g'),
('鶏肉', '肉類', '100g'),
('鶏もも肉', '肉類', '100g'),
('鶏むね肉', '肉類', '100g')
ON CONFLICT (name) DO NOTHING;

-- 野菜
INSERT INTO ingredients (name, category, unit) VALUES
('キャベツ', '野菜', '100g'),
('レタス', '野菜', '100g'),
('トマト', '野菜', '100g'),
('きゅうり', '野菜', '100g'),
('にんじん', '野菜', '100g'),
('玉ねぎ', '野菜', '100g'),
('じゃがいも', '野菜', '100g'),
('ほうれん草', '野菜', '100g')
ON CONFLICT (name) DO NOTHING;

-- 卵・乳製品
INSERT INTO ingredients (name, category, unit) VALUES
('卵', '卵・乳製品', '1個(50g)'),
('牛乳', '卵・乳製品', '100g'),
('チーズ', '卵・乳製品', '100g')
ON CONFLICT (name) DO NOTHING;

-- その他
INSERT INTO ingredients (name, category, unit) VALUES
('豆腐', 'その他', '100g'),
('納豆', 'その他', '1パック(50g)')
ON CONFLICT (name) DO NOTHING;

-- 栄養成分データの投入
INSERT INTO nutrition_data (ingredient_id, calories, protein, fat, carbohydrate, fiber, sodium)
SELECT i.id, 
    CASE i.name
        WHEN 'ご飯' THEN 168 WHEN '白米' THEN 168 WHEN '米' THEN 168
        WHEN 'パン' THEN 264 WHEN 'うどん' THEN 105 WHEN 'そば' THEN 132
        WHEN 'ラーメン' THEN 149 WHEN '味噌汁' THEN 25 WHEN 'スープ' THEN 30
        WHEN '焼き魚' THEN 200 WHEN 'サバ' THEN 247 WHEN 'サケ' THEN 133
        WHEN 'マグロ' THEN 108 WHEN 'エビ' THEN 84 WHEN '牛肉' THEN 259
        WHEN '豚肉' THEN 263 WHEN '鶏肉' THEN 200 WHEN '鶏もも肉' THEN 200
        WHEN '鶏むね肉' THEN 191 WHEN 'キャベツ' THEN 23 WHEN 'レタス' THEN 12
        WHEN 'トマト' THEN 19 WHEN 'きゅうり' THEN 14 WHEN 'にんじん' THEN 37
        WHEN '玉ねぎ' THEN 37 WHEN 'じゃがいも' THEN 76 WHEN 'ほうれん草' THEN 20
        WHEN '卵' THEN 151 WHEN '牛乳' THEN 67 WHEN 'チーズ' THEN 356
        WHEN '豆腐' THEN 56 WHEN '納豆' THEN 200 ELSE 0
    END,
    CASE i.name
        WHEN 'ご飯' THEN 2.5 WHEN '白米' THEN 2.5 WHEN '米' THEN 2.5
        WHEN 'パン' THEN 9.3 WHEN 'うどん' THEN 2.6 WHEN 'そば' THEN 4.8
        WHEN 'ラーメン' THEN 4.2 WHEN '味噌汁' THEN 1.2 WHEN 'スープ' THEN 1.0
        WHEN '焼き魚' THEN 20.0 WHEN 'サバ' THEN 20.6 WHEN 'サケ' THEN 22.3
        WHEN 'マグロ' THEN 24.3 WHEN 'エビ' THEN 18.4 WHEN '牛肉' THEN 19.1
        WHEN '豚肉' THEN 19.3 WHEN '鶏肉' THEN 19.5 WHEN '鶏もも肉' THEN 19.5
        WHEN '鶏むね肉' THEN 24.4 WHEN 'キャベツ' THEN 1.3 WHEN 'レタス' THEN 0.6
        WHEN 'トマト' THEN 0.7 WHEN 'きゅうり' THEN 1.0 WHEN 'にんじん' THEN 0.6
        WHEN '玉ねぎ' THEN 1.0 WHEN 'じゃがいも' THEN 1.6 WHEN 'ほうれん草' THEN 2.2
        WHEN '卵' THEN 12.3 WHEN '牛乳' THEN 3.3 WHEN 'チーズ' THEN 25.7
        WHEN '豆腐' THEN 4.9 WHEN '納豆' THEN 16.5 ELSE 0
    END,
    CASE i.name
        WHEN 'ご飯' THEN 0.3 WHEN '白米' THEN 0.3 WHEN '米' THEN 0.3
        WHEN 'パン' THEN 3.5 WHEN 'うどん' THEN 0.4 WHEN 'そば' THEN 0.5
        WHEN 'ラーメン' THEN 0.6 WHEN '味噌汁' THEN 0.4 WHEN 'スープ' THEN 1.0
        WHEN '焼き魚' THEN 12.0 WHEN 'サバ' THEN 16.8 WHEN 'サケ' THEN 4.1
        WHEN 'マグロ' THEN 0.4 WHEN 'エビ' THEN 0.3 WHEN '牛肉' THEN 19.2
        WHEN '豚肉' THEN 19.2 WHEN '鶏肉' THEN 12.3 WHEN '鶏もも肉' THEN 12.3
        WHEN '鶏むね肉' THEN 9.2 WHEN 'キャベツ' THEN 0.2 WHEN 'レタス' THEN 0.1
        WHEN 'トマト' THEN 0.1 WHEN 'きゅうり' THEN 0.1 WHEN 'にんじん' THEN 0.1
        WHEN '玉ねぎ' THEN 0.1 WHEN 'じゃがいも' THEN 0.1 WHEN 'ほうれん草' THEN 0.4
        WHEN '卵' THEN 10.3 WHEN '牛乳' THEN 3.8 WHEN 'チーズ' THEN 26.0
        WHEN '豆腐' THEN 3.0 WHEN '納豆' THEN 10.0 ELSE 0
    END,
    CASE i.name
        WHEN 'ご飯' THEN 37.1 WHEN '白米' THEN 37.1 WHEN '米' THEN 37.1
        WHEN 'パン' THEN 50.6 WHEN 'うどん' THEN 21.6 WHEN 'そば' THEN 26.0
        WHEN 'ラーメン' THEN 29.2 WHEN '味噌汁' THEN 3.6 WHEN 'スープ' THEN 4.0
        WHEN '焼き魚' THEN 0.0 WHEN 'サバ' THEN 0.3 WHEN 'サケ' THEN 0.1
        WHEN 'マグロ' THEN 0.1 WHEN 'エビ' THEN 0.1 WHEN '牛肉' THEN 0.0
        WHEN '豚肉' THEN 0.0 WHEN '鶏肉' THEN 0.0 WHEN '鶏もも肉' THEN 0.0
        WHEN '鶏むね肉' THEN 0.0 WHEN 'キャベツ' THEN 5.2 WHEN 'レタス' THEN 2.8
        WHEN 'トマト' THEN 4.7 WHEN 'きゅうり' THEN 3.0 WHEN 'にんじん' THEN 9.3
        WHEN '玉ねぎ' THEN 8.8 WHEN 'じゃがいも' THEN 17.6 WHEN 'ほうれん草' THEN 2.0
        WHEN '卵' THEN 0.3 WHEN '牛乳' THEN 4.8 WHEN 'チーズ' THEN 1.4
        WHEN '豆腐' THEN 2.0 WHEN '納豆' THEN 12.1 ELSE 0
    END,
    CASE i.name
        WHEN 'ご飯' THEN 0.3 WHEN '白米' THEN 0.3 WHEN '米' THEN 0.3
        WHEN 'パン' THEN 2.3 WHEN 'うどん' THEN 0.8 WHEN 'そば' THEN 2.0
        WHEN 'ラーメン' THEN 1.0 WHEN '味噌汁' THEN 0.4 WHEN 'スープ' THEN 0.5
        WHEN '焼き魚' THEN 0.0 WHEN 'サバ' THEN 0.0 WHEN 'サケ' THEN 0.0
        WHEN 'マグロ' THEN 0.0 WHEN 'エビ' THEN 0.0 WHEN '牛肉' THEN 0.0
        WHEN '豚肉' THEN 0.0 WHEN '鶏肉' THEN 0.0 WHEN '鶏もも肉' THEN 0.0
        WHEN '鶏むね肉' THEN 0.0 WHEN 'キャベツ' THEN 1.8 WHEN 'レタス' THEN 1.1
        WHEN 'トマト' THEN 1.0 WHEN 'きゅうり' THEN 1.1 WHEN 'にんじん' THEN 2.5
        WHEN '玉ねぎ' THEN 1.6 WHEN 'じゃがいも' THEN 1.3 WHEN 'ほうれん草' THEN 2.8
        WHEN '卵' THEN 0.0 WHEN '牛乳' THEN 0.0 WHEN 'チーズ' THEN 0.0
        WHEN '豆腐' THEN 0.3 WHEN '納豆' THEN 6.7 ELSE 0
    END,
    CASE i.name
        WHEN 'ご飯' THEN 1 WHEN '白米' THEN 1 WHEN '米' THEN 1
        WHEN 'パン' THEN 520 WHEN 'うどん' THEN 120 WHEN 'そば' THEN 2
        WHEN 'ラーメン' THEN 1730 WHEN '味噌汁' THEN 840 WHEN 'スープ' THEN 500
        WHEN '焼き魚' THEN 100 WHEN 'サバ' THEN 100 WHEN 'サケ' THEN 83
        WHEN 'マグロ' THEN 43 WHEN 'エビ' THEN 230 WHEN '牛肉' THEN 50
        WHEN '豚肉' THEN 50 WHEN '鶏肉' THEN 50 WHEN '鶏もも肉' THEN 50
        WHEN '鶏むね肉' THEN 50 WHEN 'キャベツ' THEN 5 WHEN 'レタス' THEN 2
        WHEN 'トマト' THEN 3 WHEN 'きゅうり' THEN 1 WHEN 'にんじん' THEN 28
        WHEN '玉ねぎ' THEN 2 WHEN 'じゃがいも' THEN 1 WHEN 'ほうれん草' THEN 16
        WHEN '卵' THEN 130 WHEN '牛乳' THEN 44 WHEN 'チーズ' THEN 1100
        WHEN '豆腐' THEN 12 WHEN '納豆' THEN 2 ELSE 0
    END
FROM ingredients i
WHERE NOT EXISTS (SELECT 1 FROM nutrition_data WHERE ingredient_id = i.id)
ON CONFLICT (ingredient_id) DO NOTHING;

