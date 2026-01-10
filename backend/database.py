"""
データベース接続とセッション管理
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv()

# データベース接続URL
# GCP Cloud SQLの場合: postgresql://user:password@/dbname?host=/cloudsql/PROJECT_ID:REGION:INSTANCE_ID
# ローカル環境の場合: postgresql://user:password@localhost:5432/dbname

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5432/mealana"
)

# Cloud SQL Unix Socket接続（GCP環境）
if os.getenv("CLOUD_SQL_CONNECTION_NAME"):
    DATABASE_URL = f"postgresql://{os.getenv('DB_USER', 'postgres')}:{os.getenv('DB_PASS', '')}@/{os.getenv('DB_NAME', 'mealana')}?host=/cloudsql/{os.getenv('CLOUD_SQL_CONNECTION_NAME')}"

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,  # 接続の有効性をチェック
    pool_size=5,  # コスト最適化: 接続プールサイズを小さく
    max_overflow=10,
    echo=os.getenv("DB_ECHO", "false").lower() == "true"  # SQLログ出力（開発時のみ）
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """データベースセッションを取得"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

