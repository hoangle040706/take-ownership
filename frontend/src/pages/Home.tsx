import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProductsSearch, Product as ProductType, getProducts } from '../api'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import Money from '../components/Money'

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'dien-thoai', label: 'Điện thoại' },
  { value: 'may-tinh-bang', label: 'Máy tính bảng' },
  { value: 'phu-kien', label: 'Phụ kiện' },
]

const GRADES = [
  { value: '', label: 'All Grades' },
  { value: 'A', label: 'A - Like new' },
  { value: 'B', label: 'B - Light wear' },
  { value: 'C', label: 'C - Visible wear' },
  { value: 'Parts', label: 'Parts - For parts' },
]

export default function Home() {
  const [products, setProducts] = useState<ProductType[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      try {
        if (search || category || grade) {
          const data = await getProductsSearch({ q: search, category, grade })
          setProducts(data)
        } else {
          const data = await getProducts()
          setProducts(data)
        }
      } catch (error) {
        console.error('Failed to fetch products:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [search, category, grade])

  return (
    <div className="container">
      <h1 style={{ marginBottom: '1.5rem' }}>Products</h1>
      
      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
      }}>
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: '1px solid rgba(0,0,0,0.1)',
            minWidth: '200px',
          }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: '1px solid rgba(0,0,0,0.1)',
          }}
        >
          {CATEGORIES.map(c => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: '1px solid rgba(0,0,0,0.1)',
          }}
        >
          {GRADES.map(g => (
            <option key={g.value} value={g.value}>{g.label}</option>
          ))}
        </select>
      </div>

      {/* Products Grid */}
      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '1.5rem',
        }}>
          {products.map(product => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className={`card ${product.stock === 0 ? 'sold-out' : ''}`}
              style={{ textDecoration: 'none' }}
            >
              {product.image && (
                <img
                  src={`/${product.image}`}
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    marginBottom: '0.75rem',
                  }}
                />
              )}
              <h3 style={{ marginBottom: '0.5rem' }}>{product.name}</h3>
              <div style={{ marginBottom: '0.5rem' }}>
                <Money amount={product.price} />
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <GradeBadge grade={product.grade} />
              </div>
              {product.battery !== null && (
                <div style={{ marginBottom: '0.5rem' }}>
                  <BatteryBar battery={product.battery} />
                </div>
              )}
              {product.stock === 0 && (
                <div style={{
                  color: 'var(--color-highlight)',
                  fontWeight: 600,
                  marginTop: '0.5rem',
                }}>
                  Sold out
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
