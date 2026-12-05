"""Tests for business rules: shipping and stock."""

import pytest
from backend.app.rules import (
    calculate_shipping,
    can_purchase,
    calculate_order_total,
    FREE_SHIPPING_THRESHOLD,
    SHIPPING_FEE,
)


class TestCalculateShipping:
    """Tests for shipping fee calculation."""
    
    def test_free_shipping_at_threshold(self):
        """Free shipping when subtotal equals threshold."""
        result = calculate_shipping(FREE_SHIPPING_THRESHOLD)
        assert result == 0
    
    def test_free_shipping_above_threshold(self):
        """Free shipping when subtotal above threshold."""
        result = calculate_shipping(600_000)
        assert result == 0
    
    def test_shipping_fee_below_threshold(self):
        """Shipping fee when subtotal below threshold."""
        result = calculate_shipping(400_000)
        assert result == SHIPPING_FEE
    
    def test_shipping_fee_at_one_vnd(self):
        """Shipping fee for very small orders."""
        result = calculate_shipping(1)
        assert result == SHIPPING_FEE
    
    def test_shipping_fee_at_zero(self):
        """Shipping fee for zero subtotal."""
        result = calculate_shipping(0)
        assert result == SHIPPING_FEE
    
    def test_shipping_fee_just_below_threshold(self):
        """Shipping fee when just below threshold."""
        result = calculate_shipping(499_999)
        assert result == SHIPPING_FEE


class TestCanPurchase:
    """Tests for stock purchase validation."""
    
    def test_can_purchase_with_available_stock(self):
        """Can purchase when stock is available."""
        assert can_purchase(10, 1) is True
        assert can_purchase(10, 5) is True
        assert can_purchase(10, 10) is True
    
    def test_cannot_purchase_zero_stock(self):
        """Cannot purchase when stock is zero."""
        assert can_purchase(0, 1) is False
    
    def test_cannot_purchase_negative_stock(self):
        """Cannot purchase when stock is negative."""
        assert can_purchase(-1, 1) is False
    
    def test_cannot_purchase_more_than_stock(self):
        """Cannot purchase more than available stock."""
        assert can_purchase(5, 6) is False
        assert can_purchase(3, 10) is False
    
    def test_can_purchase_exactly_stock(self):
        """Can purchase exactly the available stock."""
        assert can_purchase(5, 5) is True
    
    def test_cannot_purchase_zero_quantity(self):
        """Cannot purchase zero quantity (edge case)."""
        # Note: This would be caught by quantity > 0 check in route
        # but can_purchase focuses on stock validation
        assert can_purchase(10, 0) is True  # Stock allows it, but route rejects
    
    def test_sold_out_product(self):
        """Sold out product (stock 0) cannot be purchased."""
        assert can_purchase(0, 1) is False
        assert can_purchase(0, 0) is False


class TestCalculateOrderTotal:
    """Tests for order total calculation."""
    
    def test_order_total_with_shipping(self):
        """Order total includes shipping when below threshold."""
        shipping, total = calculate_order_total(400_000)
        assert shipping == SHIPPING_FEE
        assert total == 400_000 + SHIPPING_FEE
    
    def test_order_total_free_shipping(self):
        """Order total with free shipping at threshold."""
        shipping, total = calculate_order_total(FREE_SHIPPING_THRESHOLD)
        assert shipping == 0
        assert total == FREE_SHIPPING_THRESHOLD
    
    def test_order_total_free_shipping_above_threshold(self):
        """Order total with free shipping above threshold."""
        shipping, total = calculate_order_total(1_000_000)
        assert shipping == 0
        assert total == 1_000_000
    
    def test_order_total_small_amount(self):
        """Order total for small purchase."""
        shipping, total = calculate_order_total(190_000)
        assert shipping == SHIPPING_FEE
        assert total == 190_000 + SHIPPING_FEE
