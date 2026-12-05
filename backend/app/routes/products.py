"""Product routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from ..db import get_db
from ..models import products

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductCreate(BaseModel):
    id: str
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int = 0
    description: Optional[str] = None
    image: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    grade: Optional[str] = None
    battery: Optional[int] = None
    price: Optional[int] = None
    stock: Optional[int] = None
    description: Optional[str] = None
    image: Optional[str] = None


@router.get("")
def list_products(db: Session = Depends(get_db)):
    """List all products."""
    result = db.execute(select(products)).fetchall()
    return [
        {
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
        for row in result
    ]


@router.get("/search")
def search_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Search and filter products."""
    query = select(products)
    
    if q:
        query = query.where(products.c.name.ilike(f"%{q}%"))
    if category:
        query = query.where(products.c.category == category)
    if grade:
        query = query.where(products.c.grade == grade)
    
    result = db.execute(query).fetchall()
    return [
        {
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
        for row in result
    ]


@router.get("/{product_id}")
def get_product(product_id: str, db: Session = Depends(get_db)):
    """Get a single product by ID."""
    result = db.execute(
        select(products).where(products.c.id == product_id)
    ).fetchone()
    
    if not result:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return {
        "id": result.id,
        "name": result.name,
        "category": result.category,
        "grade": result.grade,
        "battery": result.battery,
        "price": result.price,
        "stock": result.stock,
        "description": result.description,
        "image": result.image,
    }


@router.post("")
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    """Create a new product."""
    existing = db.execute(
        select(products).where(products.c.id == product.id)
    ).fetchone()
    
    if existing:
        raise HTTPException(status_code=400, detail="Product ID already exists")
    
    db.execute(
        products.insert().values(
            id=product.id,
            name=product.name,
            category=product.category,
            grade=product.grade,
            battery=product.battery,
            price=product.price,
            stock=product.stock,
            description=product.description,
            image=product.image,
        )
    )
    db.commit()
    
    return {"message": "Product created", "id": product.id}


@router.put("/{product_id}")
def update_product(
    product_id: str, product: ProductUpdate, db: Session = Depends(get_db)
):
    """Update an existing product."""
    existing = db.execute(
        select(products).where(products.c.id == product_id)
    ).fetchone()
    
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    
    update_data = {k: v for k, v in product.model_dump().items() if v is not None}
    
    if update_data:
        db.execute(
            update(products).where(products.c.id == product_id).values(**update_data)
        )
        db.commit()
    
    return {"message": "Product updated", "id": product_id}
