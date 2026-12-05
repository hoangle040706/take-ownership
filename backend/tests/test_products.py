"""Tests for product endpoints."""

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.db import SessionLocal
from backend.app.models import products
from sqlalchemy import delete

client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_db():
    """Setup and teardown database for each test."""
    # Clear products before each test
    with SessionLocal() as db:
        db.execute(delete(products))
        db.commit()
    
    yield
    
    # Cleanup after test
    with SessionLocal() as db:
        db.execute(delete(products))
        db.commit()


def test_create_product():
    """Test creating a new product."""
    response = client.post("/api/products", json={
        "id": "test-01",
        "name": "Test Laptop",
        "category": "laptop",
        "grade": "A",
        "battery": 90,
        "price": 10000000,
        "stock": 5,
        "description": "A test laptop",
        "image": "images/test.jpg"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == "test-01"


def test_list_products():
    """Test listing products."""
    # Create a product first
    client.post("/api/products", json={
        "id": "test-02",
        "name": "Test Phone",
        "category": "dien-thoai",
        "grade": "B",
        "battery": 85,
        "price": 5000000,
        "stock": 10
    })
    
    response = client.get("/api/products")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Test Phone"


def test_get_product():
    """Test getting a single product."""
    client.post("/api/products", json={
        "id": "test-03",
        "name": "Test Tablet",
        "category": "may-tinh-bang",
        "grade": "A",
        "battery": 95,
        "price": 8000000,
        "stock": 3
    })
    
    response = client.get("/api/products/test-03")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Tablet"
    assert data["battery"] == 95


def test_update_product():
    """Test updating a product."""
    client.post("/api/products", json={
        "id": "test-04",
        "name": "Old Name",
        "category": "laptop",
        "grade": "A",
        "price": 10000000,
        "stock": 5
    })
    
    response = client.put("/api/products/test-04", json={
        "name": "New Name",
        "price": 12000000
    })
    assert response.status_code == 200
    
    # Verify update
    get_response = client.get("/api/products/test-04")
    data = get_response.json()
    assert data["name"] == "New Name"
    assert data["price"] == 12000000


def test_product_with_null_battery():
    """Test creating a product with null battery (accessory)."""
    response = client.post("/api/products", json={
        "id": "test-05",
        "name": "USB Charger",
        "category": "phu-kien",
        "grade": "A",
        "battery": None,
        "price": 190000,
        "stock": 30
    })
    assert response.status_code == 200
    
    get_response = client.get("/api/products/test-05")
    data = get_response.json()
    assert data["battery"] is None
