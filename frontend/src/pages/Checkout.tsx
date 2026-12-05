import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../App'
import { createOrder, getProduct } from '../api'
import Money from '../components/Money'

const FREE_SHIPPING_THRESHOLD = 500000
const SHIPPING_FEE = 30000
const PHONE_RE = /^0\d{9}$/
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

interface FormData {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
}

interface FormErrors {
  customer_name?: string
  customer_phone?: string
  customer_email?: string
  customer_address?: string
}

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, getSubtotal, clearCart } = useCart()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<FormData>({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_address: '',
  })
  const [formErrors, setFormErrors] = useState<FormErrors>({})

  const subtotal = getSubtotal()
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  const validateForm = (): boolean => {
    const errors: FormErrors = {}

    if (!formData.customer_name.trim()) {
      errors.customer_name = 'Name is required'
    }
    if (!formData.customer_phone.trim()) {
      errors.customer_phone = 'Phone is required'
    } else if (!PHONE_RE.test(formData.customer_phone.trim())) {
      errors.customer_phone = 'Phone must be 10 digits starting with 0 (e.g. 0901234567)'
    }
    if (!formData.customer_email.trim()) {
      errors.customer_email = 'Email is required'
    } else if (!EMAIL_RE.test(formData.customer_email.trim())) {
      errors.customer_email = 'Email format is invalid (e.g. name@domain.com)'
    }
    if (!formData.customer_address.trim()) {
      errors.customer_address = 'Address is required'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    setError(null)

    try {
      for (const item of cart) {
        const product = await getProduct(item.productId)
        if (product.stock < item.quantity) {
          throw new Error(`Not enough stock for ${item.name}`)
        }
      }

      const result = await createOrder({
        customer_name: formData.customer_name.trim(),
        customer_phone: formData.customer_phone.trim(),
        customer_email: formData.customer_email.trim(),
        customer_address: formData.customer_address.trim(),
        items: cart.map(item => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
      })

      navigate(`/confirmation/${result.order_code}`, {
        state: { total: result.total, shipping_fee: result.shipping_fee },
      })
      clearCart()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="card" style={{ maxWidth: 480, margin: '2rem auto', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '0.75rem' }}>Your cart is empty</h2>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '1.5rem' }}>Checkout</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="card" style={{ display: 'grid', gap: '1rem' }}>
            <h3>Customer Information</h3>

            {error && <div className="alert-error" role="alert">{error}</div>}

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500 }}>Name *</label>
              <input
                type="text"
                name="customer_name"
                className="input"
                value={formData.customer_name}
                onChange={(e) => handleChange('customer_name', e.target.value)}
              />
              {formErrors.customer_name && (
                <p style={{ color: 'var(--color-highlight)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  {formErrors.customer_name}
                </p>
              )}
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500 }}>Phone *</label>
              <input
                type="tel"
                name="customer_phone"
                className="input"
                placeholder="0901234567"
                style={{ fontFamily: 'var(--font-mono)' }}
                value={formData.customer_phone}
                onChange={(e) => handleChange('customer_phone', e.target.value)}
              />
              {formErrors.customer_phone && (
                <p style={{ color: 'var(--color-highlight)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  {formErrors.customer_phone}
                </p>
              )}
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500 }}>Email *</label>
              <input
                type="email"
                name="customer_email"
                className="input"
                placeholder="name@domain.com"
                value={formData.customer_email}
                onChange={(e) => handleChange('customer_email', e.target.value)}
              />
              {formErrors.customer_email && (
                <p style={{ color: 'var(--color-highlight)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  {formErrors.customer_email}
                </p>
              )}
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500 }}>Address *</label>
              <textarea
                name="customer_address"
                className="textarea"
                value={formData.customer_address}
                onChange={(e) => handleChange('customer_address', e.target.value)}
                rows={3}
              />
              {formErrors.customer_address && (
                <p style={{ color: 'var(--color-highlight)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  {formErrors.customer_address}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              data-testid="place-order-btn"
            >
              {loading ? 'Placing order...' : 'Place Order (Pay on Delivery)'}
            </button>
          </div>
        </form>

        <div className="card" style={{ display: 'grid', gap: '0.6rem' }}>
          <h3 style={{ marginBottom: '0.4rem' }}>Order Summary</h3>
          {cart.map(item => (
            <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <span>{item.name} × {item.quantity}</span>
              <Money amount={item.price * item.quantity} />
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.6rem' }}>
            <span>Subtotal</span>
            <Money amount={subtotal} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Shipping</span>
            <span>{shipping === 0 ? 'Free' : <Money amount={shipping} />}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '1.15rem', paddingTop: '0.4rem' }}>
            <span>Total</span>
            <Money amount={total} />
          </div>
        </div>
      </div>
    </div>
  )
}
