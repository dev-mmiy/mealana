"use client";

import { useState, useEffect } from "react";
import { Ingredient } from "@/app/page";

interface IngredientFormProps {
  ingredient: Ingredient | null;
  onClose: () => void;
}

const CATEGORIES = [
  "主食",
  "汁物",
  "魚介類",
  "肉類",
  "野菜",
  "卵・乳製品",
  "その他",
];

export default function IngredientForm({ ingredient, onClose }: IngredientFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    name_kana: "",
    category: "",
    description: "",
    unit: "100g",
    calories: 0,
    protein: 0,
    fat: 0,
    carbohydrate: 0,
    fiber: 0,
    sodium: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ingredient) {
      setFormData({
        name: ingredient.name,
        name_kana: ingredient.name_kana || "",
        category: ingredient.category || "",
        description: ingredient.description || "",
        unit: ingredient.unit,
        calories: ingredient.nutrition?.calories || 0,
        protein: ingredient.nutrition?.protein || 0,
        fat: ingredient.nutrition?.fat || 0,
        carbohydrate: ingredient.nutrition?.carbohydrate || 0,
        fiber: ingredient.nutrition?.fiber || 0,
        sodium: ingredient.nutrition?.sodium || 0,
      });
    }
  }, [ingredient]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const url = ingredient
        ? `${apiUrl}/admin/ingredients/${ingredient.id}`
        : `${apiUrl}/admin/ingredients`;

      const response = await fetch(url, {
        method: ingredient ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onClose();
      } else {
        const error = await response.json();
        alert(`保存に失敗しました: ${error.detail || "不明なエラー"}`);
      }
    } catch (error) {
      console.error("保存エラー:", error);
      alert("保存に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">
            {ingredient ? "食材を編集" : "新規食材を追加"}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                食材名 *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                カナ名
              </label>
              <input
                type="text"
                value={formData.name_kana}
                onChange={(e) => setFormData({ ...formData, name_kana: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                カテゴリ
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="">選択してください</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                単位
              </label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="100g"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              説明
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              rows={2}
            />
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">栄養成分（{formData.unit}あたり）</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  カロリー (kcal)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.calories}
                  onChange={(e) =>
                    setFormData({ ...formData, calories: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  タンパク質 (g)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.protein}
                  onChange={(e) =>
                    setFormData({ ...formData, protein: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  脂質 (g)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.fat}
                  onChange={(e) =>
                    setFormData({ ...formData, fat: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  炭水化物 (g)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.carbohydrate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      carbohydrate: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  食物繊維 (g)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.fiber}
                  onChange={(e) =>
                    setFormData({ ...formData, fiber: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ナトリウム (mg)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.sodium}
                  onChange={(e) =>
                    setFormData({ ...formData, sodium: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "保存中..." : "保存"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

