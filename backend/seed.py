"""Seed script to load sample products and clear orders."""

import json
from pathlib import Path
from sqlalchemy import delete
from backend.app.db import engine, metadata, SessionLocal
from backend.app.models import products, orders, order_items


def seed_database():
    """Load sample data into the database."""
    # Create tables
    metadata.create_all(engine)
    
    # Clear existing data
    with SessionLocal() as db:
        db.execute(delete(order_items))
        db.execute(delete(orders))
        db.execute(delete(products))
        db.commit()
    
    # Load seed data
    seed_path = Path(__file__).parent.parent / "seed" / "seed-products.json"
    with open(seed_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    
    # Insert products
    with SessionLocal() as db:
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
    
    print(f"Seeded {len(data['products'])} products")
    print("Cleared all orders")


if __name__ == "__main__":
    seed_database()
