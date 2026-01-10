"use client";

import { useState, useEffect } from "react";
import IngredientList from "@/components/IngredientList";
import IngredientForm from "@/components/IngredientForm";

export interface Ingredient {
  id: number;
  name: string;
  name_kana?: string;
  category?: string;
  description?: string;
  unit: string;
  is_active: boolean;
  nutrition?: {
    calories: number;
    protein: number;
    fat: number;
    carbohydrate: number;
    fiber: number;
    sodium: number;
  };
}

export default function AdminPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchIngredients = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/admin/ingredients`);
      if (response.ok) {
        const data = await response.json();
        setIngredients(data);
      }
    } catch (error) {
      console.error("食材の取得に失敗しました:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIngredients();
  }, []);

  const handleEdit = (ingredient: Ingredient) => {
    setEditingIngredient(ingredient);
    setShowForm(true);
  };

  const handleCreate = () => {
    setEditingIngredient(null);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingIngredient(null);
    fetchIngredients();
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Mealana 食材管理</h1>
            <button
              onClick={handleCreate}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
            >
              + 新規食材を追加
            </button>
          </div>

          {showForm && (
            <IngredientForm
              ingredient={editingIngredient}
              onClose={handleFormClose}
            />
          )}

          <IngredientList
            ingredients={ingredients}
            loading={loading}
            onEdit={handleEdit}
            onRefresh={fetchIngredients}
          />
        </div>
      </div>
    </main>
  );
}

