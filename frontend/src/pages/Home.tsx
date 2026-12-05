import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProductsSearch, Product as ProductType, getProducts } from '../api'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import Money from '../components/Money'
import FilterDropdown from '../components/FilterDropdown'

const CATEGORIES = [
  { value: '', label: 'Tất cả danh mục' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'dien-thoai', label: 'Điện thoại' },
  { value: 'may-tinh-bang', label: 'Máy tính bảng' },
  { value: 'phu-kien', label: 'Phụ kiện' },
]

const GRADES = [
  { value: '', label: 'Tất cả hạng' },
  { value: 'A', label: 'A · Like new' },
  { value: 'B', label: 'B · Light wear' },
  { value: 'C', label: 'C · Visible wear' },
  { value: 'Parts', label: 'Parts · For parts' },
]

const BATTERY_FILTERS = [
  { value: '', label: 'Pin: Tất cả' },
  { value: '85', label: 'Pin ≥ 85%' },
  { value: '90', label: 'Pin ≥ 90%' },
]

const SORTS = [
  { value: '', label: 'Sắp xếp: Mặc định' },
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'battery_desc', label: 'Pin cao nhất' },
]

export default function Home() {
  const [products, setProducts] = useState<ProductType[]>([])
  const [featured, setFeatured] = useState<ProductType | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [minBattery, setMinBattery] = useState('')
  const [sort, setSort] = useState('')

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      try {
        const hasFilter = search || category || grade || minBattery || sort
        const data = hasFilter
          ? await getProductsSearch({ q: search, category, grade, min_battery: minBattery, sort })
          : await getProducts()
        setProducts(data)
        setFeatured((prev) => prev ?? data.find((p) => p.stock > 0 && p.image) ?? data[0] ?? null)
      } catch (error) {
        console.error('Failed to fetch products:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [search, category, grade, minBattery, sort])

  return (
    <div className="container">
      <section className="hero-grid">
        <div>
          <p className="hero-eyebrow">Kiểm định ngoại hình &amp; pin thực tế</p>
          <h1 className="hero-title">Thiết bị tân trang chọn lọc, rõ từng phần trăm pin.</h1>
          <p className="hero-sub">
            Laptop, điện thoại và máy tính bảng đã kiểm tra kỹ từng chi tiết. Hạng máy rõ ràng, giá niêm yết, giao tận nơi.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a href="#san-pham" className="btn btn-dark">
              Xem thiết bị
            </a>
            {featured && (
              <Link to={`/product/${featured.id}`} className="btn btn-primary">
                Xem {featured.name}
              </Link>
            )}
          </div>
        </div>

        <Link
          to={featured ? `/product/${featured.id}` : '#san-pham'}
          className="hero-media"
          aria-label={featured ? `Xem ${featured.name}` : 'Sản phẩm nổi bật'}
        >
          {featured?.image ? (
            <img src={`/${featured.image}`} alt={featured.name} />
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Take Ownership
            </div>
          )}
          {featured && (
            <div className="hero-caption">
              <GradeBadge grade={featured.grade} />
              <span>{featured.name}</span>
              <span style={{ color: 'var(--color-primary-dark)' }}>
                <Money amount={featured.price} />
              </span>
            </div>
          )}
        </Link>
      </section>

      <section id="san-pham" style={{ scrollMarginTop: 84 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.45rem' }}>Thiết bị đang bán</h2>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: 'var(--color-text-light)' }}>
            {products.length} sản phẩm
          </span>
        </div>

        <div className="card" style={{ marginBottom: 20, padding: 14, position: 'relative', zIndex: 20 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="input"
              placeholder="Tìm theo tên thiết bị..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search by name"
              style={{ flex: '1 1 220px', width: 'auto' }}
            />
            <FilterDropdown label="Category" value={category} options={CATEGORIES} onChange={setCategory} />
            <FilterDropdown label="Grade" value={grade} options={GRADES} onChange={setGrade} />
            <FilterDropdown label="Battery" value={minBattery} options={BATTERY_FILTERS} onChange={setMinBattery} />
            <FilterDropdown label="Sort" value={sort} options={SORTS} onChange={setSort} />
          </div>
        </div>

        {loading ? (
          <p>Đang tải danh sách thiết bị...</p>
        ) : products.length === 0 ? (
          <div className="card">Không tìm thấy thiết bị phù hợp.</div>
        ) : (
          <div className="grid-products" data-testid="product-grid">
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className={`card product-card ${product.stock === 0 ? 'sold-out' : ''}`}
                data-testid={`product-card-${product.id}`}
              >
                <div className="product-thumb-wrap">
                  {product.image ? (
                    <img className="product-thumb" src={`/${product.image}`} alt={product.name} />
                  ) : (
                    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-light)' }}>
                      No image
                    </div>
                  )}
                  {product.stock === 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        left: 10,
                        top: 10,
                        background: 'var(--color-midnight)',
                        color: 'white',
                        padding: '3px 9px',
                        borderRadius: '999px',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                      }}
                    >
                      Sold out
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <GradeBadge grade={product.grade} />
                  {product.battery !== null && <BatteryBar battery={product.battery} />}
                </div>

                <h3 style={{ fontSize: '1.02rem' }}>{product.name}</h3>

                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--color-primary-dark)' }}>
                    <Money amount={product.price} />
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-text-light)' }}>
                    {product.stock > 0 ? `Còn ${product.stock}` : 'Sold out'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
