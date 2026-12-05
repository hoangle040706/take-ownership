import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, Product as ProductType } from '../api'
import { useCart } from '../App'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import Money from '../components/Money'

export default function Product() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addToCart, cart } = useCart()
  const [product, setProduct] = useState<ProductType | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchProduct() {
      if (!id) return
      setLoading(true)
      try {
        const data = await getProduct(id)
        setProduct(data)
        setQuantity(1)
      } catch (err) {
        console.error('Failed to fetch product:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  if (loading) {
    return <div className="container"><p>Loading product...</p></div>
  }

  if (!product) {
    return <div className="container"><p>Product not found</p></div>
  }

  const inCart = cart.find(i => i.productId === product.id)
  const availableStock = product.stock - (inCart?.quantity || 0)
  const isSoldOut = product.stock === 0

  const handleAddToCart = () => {
    if (isSoldOut) return
    if (availableStock <= 0) {
      setError('No more stock available')
      return
    }
    const boundedQty = Math.min(availableStock, Math.max(1, quantity))
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    }, product.stock, boundedQty)
    navigate('/cart')
  }

  return (
    <div className="container">
      <button
        onClick={() => navigate(-1)}
        className="btn btn-ghost"
        style={{ marginBottom: '1rem' }}
      >
        ← Back
      </button>

      <div className="card" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '2rem',
      }}>
        <div>
          {product.image ? (
            <img
              src={`/${product.image}`}
              alt={product.name}
              style={{ width: '100%', borderRadius: '12px', objectFit: 'cover' }}
            />
          ) : (
            <div style={{
              backgroundColor: 'var(--color-bg)',
              borderRadius: '12px',
              height: '320px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-light)',
            }}>
              No image
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <h1 style={{ fontSize: '1.6rem' }}>{product.name}</h1>

          <div style={{ fontSize: '1.45rem', color: 'var(--color-primary-dark)' }}>
            <Money amount={product.price} />
          </div>

          <div>
            <GradeBadge grade={product.grade} />
          </div>

          {product.battery !== null && (
            <div>
              <p style={{ marginBottom: '0.4rem', fontWeight: 500 }}>Battery Health</p>
              <BatteryBar battery={product.battery} />
            </div>
          )}

          <p style={{ fontWeight: 500 }}>
            Stock: <span data-testid="product-stock">{product.stock > 0 ? product.stock : 'Sold out'}</span>
          </p>

          {product.description && (
            <p style={{ color: 'var(--color-text-light)' }}>{product.description}</p>
          )}

          {error && <div className="alert-error">{error}</div>}

          {!isSoldOut ? (
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ fontWeight: 500 }}>Quantity:</label>
              <input
                type="number"
                className="input"
                min="1"
                max={Math.max(1, availableStock)}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                style={{ width: '84px', fontFamily: 'var(--font-mono)' }}
              />
              <button
                onClick={handleAddToCart}
                disabled={availableStock <= 0}
                className="btn btn-primary"
                data-testid="add-to-cart-btn"
              >
                {availableStock <= 0 ? 'Max in Cart' : 'Add to Cart'}
              </button>
            </div>
          ) : (
            <div className="alert-error" style={{ textAlign: 'center' }}>
              Sold out - This item is no longer available
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
