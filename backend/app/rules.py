"""Business rules for shipping and stock management.

All money values are integers representing Vietnamese Dong (VND).
"""

# Shipping constants
FREE_SHIPPING_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000  # VND


def calculate_shipping(subtotal: int) -> int:
    """Calculate shipping fee based on subtotal.
    
    Args:
        subtotal: Subtotal in VND (integer)
        
    Returns:
        Shipping fee in VND (0 if free shipping, 30000 otherwise)
    """
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return 0
    return SHIPPING_FEE


def can_purchase(stock: int, requested_quantity: int) -> bool:
    """Check if a product can be purchased with the requested quantity.
    
    Args:
        stock: Current stock available
        requested_quantity: Quantity requested by customer
        
    Returns:
        True if purchase is allowed, False otherwise
    """
    if stock <= 0:
        return False
    if requested_quantity > stock:
        return False
    return True


def calculate_order_total(subtotal: int) -> tuple[int, int]:
    """Calculate shipping fee and total for an order.
    
    Args:
        subtotal: Subtotal in VND (integer)
        
    Returns:
        Tuple of (shipping_fee, total)
    """
    shipping = calculate_shipping(subtotal)
    total = subtotal + shipping
    return shipping, total
