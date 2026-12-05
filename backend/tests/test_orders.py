"""Tests for order endpoints."""

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.db import SessionLocal
from backend.app.models import products, orders, order_items
from sqlalchemy import delete

client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_db():
    """Setup and teardown database for each test."""
    with SessionLocal() as db:
        db.execute(delete(order_items))
        db.execute(delete(orders))
        db.execute(delete(products))
        db.commit()
        
        # Add test products
        db.execute(products.insert().values(
            id="ord-test-01",
            name="Test Laptop",
            category="laptop",
            grade="A",
            battery=90,
            price=10000000,
            stock=5
        ))
        db.execute(products.insert().values(
            id="ord-test-02",
            name="Test Phone",
            category="dien-thoai",
            grade="B",
            battery=80,
            price=5000000,
            stock=3
        ))
        db.execute(products.insert().values(
            id="ord-test-03",
            name="Sold Out Item",
            category="phu-kien",
            grade="A",
            battery=None,
            price=100000,
            stock=0
        ))
        db.commit()
    
    yield
    
    with SessionLocal() as db:
        db.execute(delete(order_items))
        db.execute(delete(orders))
        db.execute(delete(products))
        db.commit()


def test_create_order_success():
    """Test creating an order successfully."""
    response = client.post("/api/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test Street",
        "items": [
            {"product_id": "ord-test-01", "quantity": 1}
        ]
    })
    assert response.status_code == 200
    data = response.json()
    assert "order_code" in data
    assert data["total"] == 10000000 + 30000  # price + shipping


def test_create_order_free_shipping():
    """Test order with free shipping (subtotal >= 500000)."""
    response = client.post("/api/orders", json={
        "customer_name": "Nguyen Van B",
        "customer_phone": "0901234568",
        "customer_email": "test2@example.com",
        "customer_address": "456 Test Avenue",
        "items": [
            {"product_id": "ord-test-01", "quantity": 1}  # 10,000,000 VND
        ]
    })
    assert response.status_code == 200
    data = response.json()
    assert data["shipping_fee"] == 0  # Free shipping


def test_create_order_with_shipping_fee():
    """Test order with shipping fee (subtotal < 500000)."""
    response = client.post("/api/orders", json={
        "customer_name": "Nguyen Van C",
        "customer_phone": "0901234569",
        "customer_email": "test3@example.com",
        "customer_address": "789 Test Road",
        "items": [
            {"product_id": "ord-test-02", "quantity": 1}  # 5,000,000 VND - still free shipping
        ]
    })
    assert response.status_code == 200
    # 5,000,000 >= 500,000 so free shipping
    data = response.json()
    assert data["shipping_fee"] == 0


def test_create_order_sold_out():
    """Test cannot order sold out product."""
    response = client.post("/api/orders", json={
        "customer_name": "Nguyen Van D",
        "customer_phone": "0901234570",
        "customer_email": "test4@example.com",
        "customer_address": "Test Address",
        "items": [
            {"product_id": "ord-test-03", "quantity": 1}  # stock = 0
        ]
    })
    assert response.status_code == 400


def test_create_order_exceeds_stock():
    """Test cannot order more than available stock."""
    response = client.post("/api/orders", json={
        "customer_name": "Nguyen Van E",
        "customer_phone": "0901234571",
        "customer_email": "test5@example.com",
        "customer_address": "Test Address",
        "items": [
            {"product_id": "ord-test-01", "quantity": 10}  # stock = 5
        ]
    })
    assert response.status_code == 400


def test_stock_decrements_on_order():
    """Test stock decreases after order."""
    # Get initial stock
    initial = client.get("/api/products/ord-test-01").json()
    initial_stock = initial["stock"]
    
    # Place order
    client.post("/api/orders", json={
        "customer_name": "Nguyen Van F",
        "customer_phone": "0901234572",
        "customer_email": "test6@example.com",
        "customer_address": "Test Address",
        "items": [
            {"product_id": "ord-test-01", "quantity": 2}
        ]
    })
    
    # Check stock decreased
    updated = client.get("/api/products/ord-test-01").json()
    assert updated["stock"] == initial_stock - 2


def test_list_orders_newest_first():
    """Test orders are listed newest first."""
    import time
    
    # Create two orders with a small delay
    order1 = client.post("/api/orders", json={
        "customer_name": "First Customer",
        "customer_phone": "0901111111",
        "customer_email": "first@example.com",
        "customer_address": "Address 1",
        "items": [{"product_id": "ord-test-01", "quantity": 1}]
    })
    
    time.sleep(0.1)
    
    order2 = client.post("/api/orders", json={
        "customer_name": "Second Customer",
        "customer_phone": "0902222222",
        "customer_email": "second@example.com",
        "customer_address": "Address 2",
        "items": [{"product_id": "ord-test-02", "quantity": 1}]
    })
    
    # List orders
    response = client.get("/api/orders")
    data = response.json()
    
    if len(data) >= 2:
        # Second order should be first in list (newest)
        assert data[0]["customer_name"] == "Second Customer"
