import { useState, useEffect } from 'react'
import { AdminOverview, getOrders, getOrdersOverview, Order, updateOrderStatus } from '../api'
import Money from '../components/Money'
import FilterDropdown from '../components/FilterDropdown'

const STATUS_OPTIONS = [
  { value: 'New', label: 'New' },
  { value: 'Shipping', label: 'Shipping' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Cancelled', label: 'Cancelled' },
]

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [ords, ov] = await Promise.all([getOrders(), getOrdersOverview()])
      setOrders(ords)
      setOverview(ov)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    setError('')
    try {
      await updateOrderStatus(orderId, nextStatus)
      await fetchAll()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status')
    }
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('vi-VN')
  }

  return (
    <div className="container">
      {overview && (
        <div className="kpi-grid">
          <div className="card">
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.85rem' }}>
              Revenue (excl. Cancelled)
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: 6 }}>
              <Money amount={overview.revenue} />
            </div>
          </div>
          <div className="card">
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.85rem' }}>
              Total Orders
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', fontWeight: 700, marginTop: 6 }}>
              {overview.order_count}
            </div>
          </div>
          <div className="card">
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.85rem' }}>
              Low Stock Devices (≤ 3)
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', fontWeight: 700, marginTop: 6 }}>
              {overview.low_stock_products.length}
            </div>
          </div>
        </div>
      )}

      {error && <div className="alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="card">
        <h1 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Orders Management</h1>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p style={{ color: 'var(--color-text-light)' }}>No orders yet</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Order Code</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{order.id}</td>
                  <td>{order.customer_name}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{order.customer_phone}</td>
                  <td><Money amount={order.total} /></td>
                  <td style={{ width: 155 }}>
                    <FilterDropdown
                      label={`Status for ${order.id}`}
                      variant="field"
                      align="right"
                      value={order.status}
                      options={STATUS_OPTIONS}
                      onChange={(val) => handleStatusChange(order.id, val)}
                    />
                  </td>
                  <td>{formatDate(order.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
