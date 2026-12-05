"""Order routes."""

import re
import uuid
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, field_validator
from sqlalchemy import asc, func, select, update
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import order_items, orders, products
from ..rules import calculate_order_total, can_purchase

router = APIRouter(prefix="/api/orders", tags=["orders"])

PHONE_RE = re.compile(r"^0\d{9}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class OrderItemCreate(BaseModel):
    product_id: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: list[OrderItemCreate]

    @field_validator("customer_name", "customer_address")
    @classmethod
    def require_non_empty(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field is required")
        return cleaned

    @field_validator("customer_phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        cleaned = v.strip()
        if not PHONE_RE.match(cleaned):
            raise ValueError("Phone number must be 10 digits starting with 0")
        return cleaned

    @field_validator("customer_email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        cleaned = v.strip()
        if not EMAIL_RE.match(cleaned):
            raise ValueError("Email format is invalid")
        return cleaned


class OrderStatusUpdate(BaseModel):
    status: Literal["New", "Shipping", "Completed", "Cancelled"]


@router.post("")
def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    """Create a new order."""
    if not order.items:
        raise HTTPException(status_code=400, detail="Order must have at least one item")

    order_lines = []
    subtotal = 0

    for item in order.items:
        if item.quantity <= 0:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid quantity for product {item.product_id}",
            )

        product = db.execute(select(products).where(products.c.id == item.product_id)).fetchone()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")

        if not can_purchase(product.stock, item.quantity):
            raise HTTPException(
                status_code=400,
                detail=f"Cannot purchase {item.quantity} of {product.name}. Stock: {product.stock}",
            )

        subtotal += product.price * item.quantity
        order_lines.append(
            {
                "product_id": item.product_id,
                "quantity": item.quantity,
                "unit_price": product.price,
            }
        )

    shipping_fee, total = calculate_order_total(subtotal)
    order_code = f"ORD-{uuid.uuid4().hex[:8].upper()}"

    db.execute(
        orders.insert().values(
            id=order_code,
            customer_name=order.customer_name,
            customer_phone=order.customer_phone,
            customer_email=order.customer_email,
            customer_address=order.customer_address,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
        )
    )

    for line in order_lines:
        db.execute(
            order_items.insert().values(
                order_id=order_code,
                product_id=line["product_id"],
                quantity=line["quantity"],
                unit_price=line["unit_price"],
            )
        )
        db.execute(
            update(products)
            .where(products.c.id == line["product_id"])
            .values(stock=products.c.stock - line["quantity"])
        )

    db.commit()

    return {
        "order_code": order_code,
        "total": total,
        "shipping_fee": shipping_fee,
    }


@router.get("/overview")
def orders_overview(db: Session = Depends(get_db)):
    """Admin overview: non-cancelled revenue (with shipping), order count, and low stock (<= 3)."""
    revenue = db.execute(
        select(func.coalesce(func.sum(orders.c.total), 0)).where(orders.c.status != "Cancelled")
    ).scalar_one()
    order_count = db.execute(select(func.count()).select_from(orders)).scalar_one()
    low_stock_rows = db.execute(
        select(products).where(products.c.stock <= 3).order_by(asc(products.c.stock))
    ).fetchall()
    return {
        "revenue": int(revenue),
        "order_count": int(order_count),
        "low_stock_products": [
            {
                "id": r.id,
                "name": r.name,
                "category": r.category,
                "grade": r.grade,
                "battery": r.battery,
                "price": r.price,
                "stock": r.stock,
                "description": r.description,
                "image": r.image,
            }
            for r in low_stock_rows
        ],
    }


@router.get("")
def list_orders(phone: Optional[str] = None, db: Session = Depends(get_db)):
    """List all orders, newest first, optionally filtered by customer phone."""
    stmt = select(orders).order_by(orders.c.created_at.desc())
    if phone and phone.strip():
        stmt = stmt.where(orders.c.customer_phone == phone.strip())
    result = db.execute(stmt).fetchall()

    return [
        {
            "id": row.id,
            "customer_name": row.customer_name,
            "customer_phone": row.customer_phone,
            "customer_email": row.customer_email,
            "customer_address": row.customer_address,
            "shipping_fee": row.shipping_fee,
            "total": row.total,
            "status": row.status,
            "created_at": row.created_at.isoformat() if row.created_at else None,
        }
        for row in result
    ]


@router.get("/{order_id}")
def get_order(order_id: str, db: Session = Depends(get_db)):
    """Get a single order by ID."""
    order = db.execute(select(orders).where(orders.c.id == order_id)).fetchone()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    items_result = db.execute(
        select(order_items, products.c.name, products.c.image)
        .select_from(order_items.join(products, order_items.c.product_id == products.c.id))
        .where(order_items.c.order_id == order_id)
    ).fetchall()

    items = [
        {
            "product_id": row.product_id,
            "product_name": row.name,
            "quantity": row.quantity,
            "unit_price": row.unit_price,
            "image": row.image,
        }
        for row in items_result
    ]

    return {
        "id": order.id,
        "customer_name": order.customer_name,
        "customer_phone": order.customer_phone,
        "customer_email": order.customer_email,
        "customer_address": order.customer_address,
        "shipping_fee": order.shipping_fee,
        "total": order.total,
        "status": order.status,
        "created_at": order.created_at.isoformat() if order.created_at else None,
        "items": items,
    }


@router.patch("/{order_id}/status")
def update_order_status(
    order_id: str, payload: OrderStatusUpdate, db: Session = Depends(get_db)
):
    """Update order status; moving to Cancelled restores product stock."""
    existing = db.execute(select(orders).where(orders.c.id == order_id)).fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="Order not found")

    prev_status = existing.status
    next_status = payload.status
    if prev_status == next_status:
        return {"id": order_id, "status": next_status}

    items = db.execute(
        select(order_items).where(order_items.c.order_id == order_id)
    ).fetchall()

    if prev_status != "Cancelled" and next_status == "Cancelled":
        for item in items:
            db.execute(
                update(products)
                .where(products.c.id == item.product_id)
                .values(stock=products.c.stock + item.quantity)
            )
    elif prev_status == "Cancelled" and next_status != "Cancelled":
        for item in items:
            prod = db.execute(
                select(products).where(products.c.id == item.product_id)
            ).fetchone()
            if not prod or prod.stock < item.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Not enough stock to reopen order for {item.product_id}",
                )
            db.execute(
                update(products)
                .where(products.c.id == item.product_id)
                .values(stock=products.c.stock - item.quantity)
            )

    db.execute(update(orders).where(orders.c.id == order_id).values(status=next_status))
    db.commit()
    return {"id": order_id, "status": next_status}
