import { useState, type FormEvent } from 'react'
import { getOrders, Order } from '../api'
import Money from '../components/Money'

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault()
    if (!phone.trim()) {
      setError('Please enter a phone number')
      return
    }
    setError('')
    setLoading(true)
    try {
      setOrders(await getOrders(phone.trim()))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to lookup orders')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ display: 'grid', gap: '1.25rem' }}>
      <form className="card" onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.35rem', marginRight: '0.5rem' }}>Tra cứu đơn hàng</h1>
        <input
          type="tel"
          className="input"
          placeholder="Nhập SĐT đặt hàng (vd: 0901234567)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={{ flex: '1 1 240px', width: 'auto', fontFamily: 'var(--font-mono)' }}
        />
        <button type="submit" className="btn btn-info" disabled={loading}>
          {loading ? 'Searching...' : 'Track Order'}
        </button>
      </form>

      {error && <div className="alert-error">{error}</div>}

      {orders !== null && (
        <div className="card">
          {orders.length === 0 ? (
            <p style={{ color: 'var(--color-text-light)' }}>No orders found for this phone number.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Order Code</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{o.id}</td>
                    <td>{o.customer_name}</td>
                    <td><Money amount={o.total} /></td>
                    <td>{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
