"""Database models using SQLAlchemy Core."""

from sqlalchemy import Table, Column, String, Integer, DateTime, Float, ForeignKey, Text
from sqlalchemy.sql import func
from .db import metadata

# Products table
products = Table(
    "products",
    metadata,
    Column("id", String(10), primary_key=True),
    Column("name", String(200), nullable=False),
    Column("category", String(50), nullable=False),
    Column("grade", String(10), nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("image", String(200), nullable=True),
)

# Orders table
orders = Table(
    "orders",
    metadata,
    Column("id", String(20), primary_key=True),
    Column("customer_name", String(200), nullable=False),
    Column("customer_phone", String(20), nullable=False),
    Column("customer_email", String(200), nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String(20), nullable=False, default="New"),
    Column("created_at", DateTime, server_default=func.now()),
)

# Order items table
order_items = Table(
    "order_items",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", String(20), ForeignKey("orders.id"), nullable=False),
    Column("product_id", String(10), ForeignKey("products.id"), nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)
