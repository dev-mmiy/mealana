"""
SQLAlchemyデータベースモデル
"""
from sqlalchemy import Column, Integer, String, Text, Boolean, DECIMAL, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class Ingredient(Base):
    """食材テーブル"""
    __tablename__ = "ingredients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False, index=True)
    name_kana = Column(String(255), nullable=True)
    category = Column(String(100), nullable=True, index=True)
    description = Column(Text, nullable=True)
    unit = Column(String(50), default="100g")
    is_active = Column(Boolean, default=True, index=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    # リレーション
    nutrition = relationship("NutritionData", back_populates="ingredient", uselist=False)


class NutritionData(Base):
    """栄養成分テーブル"""
    __tablename__ = "nutrition_data"

    id = Column(Integer, primary_key=True, index=True)
    ingredient_id = Column(Integer, ForeignKey("ingredients.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    
    # 基本栄養成分
    calories = Column(DECIMAL(10, 2), nullable=False, default=0)
    protein = Column(DECIMAL(10, 2), nullable=False, default=0)
    fat = Column(DECIMAL(10, 2), nullable=False, default=0)
    carbohydrate = Column(DECIMAL(10, 2), nullable=False, default=0)
    fiber = Column(DECIMAL(10, 2), nullable=False, default=0)
    sodium = Column(DECIMAL(10, 2), nullable=False, default=0)  # mg単位
    
    # その他の栄養成分（オプション）
    vitamin_a = Column(DECIMAL(10, 2), default=0)
    vitamin_c = Column(DECIMAL(10, 2), default=0)
    calcium = Column(DECIMAL(10, 2), default=0)
    iron = Column(DECIMAL(10, 2), default=0)
    
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    # リレーション
    ingredient = relationship("Ingredient", back_populates="nutrition")

