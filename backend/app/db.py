"""Database configuration using SQLAlchemy Core."""

from pathlib import Path
from sqlalchemy import create_engine, MetaData
from sqlalchemy.orm import sessionmaker

# Database path
DB_PATH = Path(__file__).parent.parent.parent / "data" / "shop.db"
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

# Engine and metadata
engine = create_engine(f"sqlite:///{DB_PATH}")
metadata = MetaData()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """Get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
