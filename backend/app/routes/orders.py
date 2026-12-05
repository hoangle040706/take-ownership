"""Order routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import uuid
from ..db import get_db
from ..models import orders, order_items, products
from ..rules import calculate_order_total, can_purchase

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderItemCreate(BaseModel):
    product_id: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: list[OrderItemCreate]


@router.post("")
def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    """Create a new order."""
    if not order.items:
        raise HTTPException(status_code=400, detail="Order must have at least one item")
    
    # Validate all items and check stock
    order_lines = []
    subtotal = 0
    
    for item in order.items:
        if item.quantity <= 0:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid quantity for product {item.product_id}"
            )
        
        product = db.execute(
            select(products).where(products.c.id == item.product_id)
        ).fetchone()
        
        if not product:
            raise HTTPException(
                status_code=404, 
                detail=f"Product {item.product_id} not found"
            )
        
        if not can_purchase(product.stock, item.quantity):
            raise HTTPException(
                status_code=400,
                detail=f"Cannot purchase {item.quantity} of {product.name}. Stock: {product.stock}"
            )
        
        line_total = product.price * item.quantity
        subtotal += line_total
        order_lines.append({
            "product_id": item.product_id,
            "quantity": item.quantity,
            "unit_price": product.price,
        })
    
    # Calculate shipping and total
    shipping_fee, total = calculate_order_total(subtotal)
    
    # Generate order code
    order_code = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    
    # Create order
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
    
    # Create order items and decrement stock
    for line in order_lines:
        db.execute(
            order_items.insert().values(
                order_id=order_code,
                product_id=line["product_id"],
                quantity=line["quantity"],
                unit_price=line["unit_price"],
            )
        )
        
        # Decrement stock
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


@router.get("")
def list_orders(db: Session = Depends(get_db)):
    """List all orders, newest first."""
    result = db.execute(
        select(orders).order_by(orders.c.created_at.desc())
    ).fetchall()
    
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
    order = db.execute(
        select(orders).where(orders.c.id == order_id)
    ).fetchone()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Get order items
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
