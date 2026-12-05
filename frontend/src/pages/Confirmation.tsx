import { useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { getOrder } from '../api'
import Money from '../components/Money'

export default function Confirmation() {
  const { orderCode } = useParams<{ orderCode: string }>()
  const location = useLocation()
  const stateData = location.state as { total?: number; shipping_fee?: number } | null
  const [total, setTotal] = useState<number | null>(stateData?.total ?? null)

  useEffect(() => {
    if (total !== null || !orderCode) return
    getOrder(orderCode)
      .then((order) => setTotal(order.total))
      .catch(() => {})
  }, [orderCode, total])

  return (
    <div className="container" style={{ textAlign: 'center', paddingTop: '2.5rem', maxWidth: '600px' }}>
      <div className="card">
        <div style={{
          width: '72px',
          height: '72px',
          backgroundColor: 'var(--color-primary)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem',
          fontSize: '2.2rem',
          color: 'var(--color-midnight)',
        }}>
          ✓
        </div>

        <h1 style={{ marginBottom: '0.5rem' }}>Order Confirmed!</h1>
        <p style={{ color: 'var(--color-text-light)', marginBottom: '1.5rem' }}>
          Thank you for your purchase
        </p>

        <div style={{
          backgroundColor: 'var(--color-bg)',
          padding: '1.25rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          display: 'grid',
          gap: '0.75rem',
        }}>
          <div>
            <p style={{ marginBottom: '0.25rem', color: 'var(--color-text-light)', fontSize: '0.9rem' }}>
              Order Code
            </p>
            <p
              data-testid="confirmation-order-code"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '1.45rem', fontWeight: 600 }}
            >
              {orderCode}
            </p>
          </div>
          {total !== null && (
            <div>
              <p style={{ marginBottom: '0.25rem', color: 'var(--color-text-light)', fontSize: '0.9rem' }}>
                Total Amount
              </p>
              <p data-testid="confirmation-total" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                <Money amount={total} />
              </p>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Continue Shopping
          </Link>
          <Link to="/orders/lookup" className="btn btn-secondary">
            Track Order
          </Link>
        </div>
      </div>
    </div>
  )
}
