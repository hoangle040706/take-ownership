import { Link } from 'react-router-dom'
import { useCart } from '../App'
import { getProduct } from '../api'
import { useState, useEffect } from 'react'
import Money from '../components/Money'

const FREE_SHIPPING_THRESHOLD = 500000
const SHIPPING_FEE = 30000

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, getSubtotal } = useCart()
  const [productStock, setProductStock] = useState<Record<string, number>>({})
  const subtotal = getSubtotal()
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  useEffect(() => {
    async function fetchStock() {
      const stock: Record<string, number> = {}
      for (const item of cart) {
        try {
          const product = await getProduct(item.productId)
          stock[item.productId] = product.stock
        } catch {
          stock[item.productId] = 0
        }
      }
      setProductStock(stock)
    }
    if (cart.length > 0) {
      fetchStock()
    }
  }, [cart])

  if (cart.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: '3rem' }}>
        <div className="card" style={{ maxWidth: 480, margin: '0 auto' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Your cart is empty</h2>
          <p style={{ marginBottom: '1.5rem', color: 'var(--color-text-light)' }}>
            Browse our products and add items to your cart
          </p>
          <Link to="/" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '1.5rem' }}>Shopping Cart</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        <div>
          {cart.map(item => {
            const stock = productStock[item.productId] ?? item.quantity
            return (
              <div
                key={item.productId}
                className="card"
                style={{ marginBottom: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}
              >
                {item.image && (
                  <img
                    src={`/${item.image}`}
                    alt={item.name}
                    style={{
                      width: '92px',
                      height: '92px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                    }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <h3 style={{ marginBottom: '0.35rem', fontSize: '1.05rem' }}>{item.name}</h3>
                  <p style={{ marginBottom: '0.5rem', color: 'var(--color-text-light)' }}>
                    <Money amount={item.price} /> × {item.quantity}
                  </p>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <label>Qty:</label>
                    <input
                      type="number"
                      className="input"
                      min="1"
                      max={stock}
                      value={item.quantity}
                      aria-label={`Quantity for ${item.name}`}
                      onChange={(e) => updateQuantity(
                        item.productId,
                        parseInt(e.target.value) || 1,
                        stock
                      )}
                      style={{ width: '74px', fontFamily: 'var(--font-mono)' }}
                    />
                    <button
                      type="button"
                      className="btn btn-ghost-danger"
                      onClick={() => removeFromCart(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <strong><Money amount={item.price * item.quantity} /></strong>
                </div>
              </div>
            )
          })}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>Subtotal</span>
            <span data-testid="cart-subtotal"><Money amount={subtotal} /></span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '0.5rem',
            color: shipping === 0 ? 'var(--color-primary-dark)' : 'inherit',
          }}>
            <span>Shipping</span>
            <span data-testid="cart-shipping">{shipping === 0 ? 'Free' : <Money amount={shipping} />}</span>
          </div>

          {subtotal < FREE_SHIPPING_THRESHOLD && (
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-light)', marginBottom: '0.75rem' }}>
              Add <Money amount={FREE_SHIPPING_THRESHOLD - subtotal} /> more for free shipping
            </p>
          )}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontWeight: 600,
            fontSize: '1.2rem',
            margin: '1rem 0',
          }}>
            <span>Total</span>
            <span data-testid="cart-total"><Money amount={total} /></span>
          </div>

          <Link
            to="/checkout"
            className="btn btn-primary"
            style={{ width: '100%' }}
            data-testid="proceed-checkout-btn"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  )
}
