"""Product routes."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import asc, delete, desc, func, select, update
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import order_items, products

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductCreate(BaseModel):
    id: str = Field(min_length=1)
    name: str = Field(min_length=1)
    category: str
    grade: str
    battery: Optional[int] = Field(default=None, ge=0, le=100)
    price: int = Field(ge=0)
    stock: int = Field(default=0, ge=0)
    description: Optional[str] = None
    image: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1)
    category: Optional[str] = None
    grade: Optional[str] = None
    battery: Optional[int] = Field(default=None, ge=0, le=100)
    price: Optional[int] = Field(default=None, ge=0)
    stock: Optional[int] = Field(default=None, ge=0)
    description: Optional[str] = None
    image: Optional[str] = None


def _serialize_product(row) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "description": row.description,
        "image": row.image,
    }


def _query_products(
    db: Session,
    q: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    min_battery: Optional[int] = None,
    sort: Optional[str] = None,
) -> list[dict]:
    query = select(products)

    if q and q.strip():
        query = query.where(func.lower(products.c.name).contains(q.strip().lower()))
    if category:
        query = query.where(products.c.category == category)
    if grade:
        query = query.where(products.c.grade == grade)
    if min_battery is not None:
        query = query.where(products.c.battery.is_not(None), products.c.battery >= min_battery)

    if sort == "price_asc":
        query = query.order_by(asc(products.c.price))
    elif sort == "price_desc":
        query = query.order_by(desc(products.c.price))
    elif sort == "battery_desc":
        query = query.order_by(desc(func.coalesce(products.c.battery, -1)), asc(products.c.price))
    else:
        query = query.order_by(asc(products.c.id))

    return [_serialize_product(row) for row in db.execute(query).fetchall()]


@router.get("")
def list_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    min_battery: Optional[int] = Query(default=None, ge=0, le=100),
    sort: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """List products with optional filtering and sorting."""
    return _query_products(db, q=q, category=category, grade=grade, min_battery=min_battery, sort=sort)


@router.get("/search")
def search_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    min_battery: Optional[int] = Query(default=None, ge=0, le=100),
    sort: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Search and filter products."""
    return _query_products(db, q=q, category=category, grade=grade, min_battery=min_battery, sort=sort)


@router.get("/{product_id}")
def get_product(product_id: str, db: Session = Depends(get_db)):
    """Get a single product by ID."""
    result = db.execute(select(products).where(products.c.id == product_id)).fetchone()
    if not result:
        raise HTTPException(status_code=404, detail="Product not found")
    return _serialize_product(result)


@router.post("")
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    """Create a new product."""
    existing = db.execute(select(products).where(products.c.id == product.id)).fetchone()
    if existing:
        raise HTTPException(status_code=400, detail="Product ID already exists")

    battery_val = None if product.category == "phu-kien" else product.battery
    db.execute(
        products.insert().values(
            id=product.id.strip(),
            name=product.name.strip(),
            category=product.category,
            grade=product.grade,
            battery=battery_val,
            price=product.price,
            stock=product.stock,
            description=product.description,
            image=product.image,
        )
    )
    db.commit()
    return {"message": "Product created", "id": product.id.strip()}


@router.put("/{product_id}")
def update_product(
    product_id: str, product: ProductUpdate, db: Session = Depends(get_db)
):
    """Update an existing product."""
    existing = db.execute(select(products).where(products.c.id == product_id)).fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")

    update_data = product.model_dump(exclude_unset=True)
    effective_category = update_data.get("category", existing.category)
    if effective_category == "phu-kien":
        update_data["battery"] = None

    if update_data:
        db.execute(update(products).where(products.c.id == product_id).values(**update_data))
        db.commit()

    return {"message": "Product updated", "id": product_id}


@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: str, db: Session = Depends(get_db)):
    """Delete a product if it is not referenced by existing orders."""
    used = db.execute(
        select(func.count()).select_from(order_items).where(order_items.c.product_id == product_id)
    ).scalar_one()
    if used > 0:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete product referenced by existing orders; set stock to 0 instead.",
        )
    res = db.execute(delete(products).where(products.c.id == product_id))
    if res.rowcount == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    db.commit()
