"""Tests for extra endpoints: delete product, status cancel stock restore, phone lookup, overview."""

from fastapi.testclient import TestClient

from backend.app.main import app

client = TestClient(app)


def test_delete_product_and_order_extras():
    # Create temporary product
    res = client.post(
        "/api/products",
        json={
            "id": "ext-01",
            "name": "Extra Laptop",
            "category": "laptop",
            "grade": "A",
            "battery": 91,
            "price": 1_200_000,
            "stock": 3,
        },
    )
    assert res.status_code == 200

    # Invalid phone/email rejected
    bad_phone = client.post(
        "/api/orders",
        json={
            "customer_name": "An",
            "customer_phone": "12345",
            "customer_email": "an@example.com",
            "customer_address": "Q1",
            "items": [{"product_id": "ext-01", "quantity": 1}],
        },
    )
    assert bad_phone.status_code == 422

    bad_email = client.post(
        "/api/orders",
        json={
            "customer_name": "An",
            "customer_phone": "0901234567",
            "customer_email": "not-an-email",
            "customer_address": "Q1",
            "items": [{"product_id": "ext-01", "quantity": 1}],
        },
    )
    assert bad_email.status_code == 422

    # Valid order lowers stock from 3 -> 1
    order_res = client.post(
        "/api/orders",
        json={
            "customer_name": "An",
            "customer_phone": "0901234567",
            "customer_email": "an@example.com",
            "customer_address": "1 Le Loi",
            "items": [{"product_id": "ext-01", "quantity": 2}],
        },
    )
    assert order_res.status_code == 200
    order_code = order_res.json()["order_code"]
    assert client.get("/api/products/ext-01").json()["stock"] == 1

    # Overview reflects order revenue and low-stock product (stock <= 3)
    overview = client.get("/api/orders/overview").json()
    assert overview["revenue"] == 2_400_000
    assert overview["order_count"] == 1
    assert any(p["id"] == "ext-01" for p in overview["low_stock_products"])

    # Phone lookup returns the order
    found = client.get("/api/orders", params={"phone": "0901234567"}).json()
    assert len(found) == 1
    assert found[0]["id"] == order_code

    # Cannot delete product referenced by an order
    del_conflict = client.delete("/api/products/ext-01")
    assert del_conflict.status_code == 409

    # Cancelling order restores stock 1 -> 3 and drops revenue to 0
    cancel_res = client.patch(f"/api/orders/{order_code}/status", json={"status": "Cancelled"})
    assert cancel_res.status_code == 200
    assert client.get("/api/products/ext-01").json()["stock"] == 3
    assert client.get("/api/orders/overview").json()["revenue"] == 0

    # Standalone product can be deleted
    client.post(
        "/api/products",
        json={
            "id": "ext-02",
            "name": "Removable Item",
            "category": "phu-kien",
            "grade": "B",
            "price": 100_000,
            "stock": 5,
        },
    )
    del_ok = client.delete("/api/products/ext-02")
    assert del_ok.status_code == 204
    assert client.get("/api/products/ext-02").status_code == 404
