"""Database configuration using SQLAlchemy Core."""

import json
import os
from pathlib import Path

from sqlalchemy import MetaData, create_engine, func, select
from sqlalchemy.orm import sessionmaker

BASE_DIR = Path(__file__).parent.parent.parent


def _resolve_db_path() -> Path:
    env_path = os.environ.get("TAKE_OWNERSHIP_DB")
    if env_path:
        return Path(env_path)
    return BASE_DIR / "data" / "shop.db"


DB_PATH = _resolve_db_path()
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

engine = create_engine(
    f"sqlite:///{DB_PATH}",
    connect_args={"check_same_thread": False},
)
metadata = MetaData()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """Get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def seed_if_empty() -> None:
    """Populate initial sample products when the database has none."""
    from .models import products

    metadata.create_all(engine)
    with SessionLocal() as db:
        count = db.execute(select(func.count()).select_from(products)).scalar_one()
        if count > 0:
            return
        seed_path = BASE_DIR / "seed" / "seed-products.json"
        if not seed_path.exists():
            return
        data = json.loads(seed_path.read_text(encoding="utf-8"))
        for product in data["products"]:
            db.execute(
                products.insert().values(
                    id=product["id"],
                    name=product["name"],
                    category=product["category"],
                    grade=product["grade"],
                    battery=product.get("battery"),
                    price=product["price"],
                    stock=product["stock"],
                    description=product.get("description"),
                    image=product.get("image"),
                )
            )
        db.commit()
