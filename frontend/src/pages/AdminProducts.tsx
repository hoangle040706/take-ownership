import { useState, useEffect } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct, Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import Money from '../components/Money'
import FilterDropdown from '../components/FilterDropdown'

const CATEGORIES = [
  { value: 'laptop', label: 'Laptop' },
  { value: 'dien-thoai', label: 'Điện thoại' },
  { value: 'may-tinh-bang', label: 'Máy tính bảng' },
  { value: 'phu-kien', label: 'Phụ kiện' },
]

const GRADES = [
  { value: 'A', label: 'A · Like new' },
  { value: 'B', label: 'B · Light wear' },
  { value: 'C', label: 'C · Visible wear' },
  { value: 'Parts', label: 'Parts · For parts' },
]

const AVAILABLE_IMAGES = [
  { value: '', label: 'No image' },
  { value: 'images/airpods-pro.jpg', label: 'airpods-pro.jpg' },
  { value: 'images/dell-xps-13.jpg', label: 'dell-xps-13.jpg' },
  { value: 'images/fairphone-4.jpg', label: 'fairphone-4.jpg' },
  { value: 'images/galaxy-tab-s8-ultra.jpg', label: 'galaxy-tab-s8-ultra.jpg' },
  { value: 'images/ipad-9th-generation.jpg', label: 'ipad-9th-generation.jpg' },
  { value: 'images/iphone-13-pro.jpg', label: 'iphone-13-pro.jpg' },
  { value: 'images/macbook-air-m1.jpg', label: 'macbook-air-m1.jpg' },
  { value: 'images/pixel-6.jpg', label: 'pixel-6.jpg' },
  { value: 'images/thinkpad-t14.jpg', label: 'thinkpad-t14.jpg' },
  { value: 'images/usb-c-charger-20w.jpg', label: 'usb-c-charger-20w.jpg' },
]

interface FormData {
  id: string
  name: string
  category: string
  grade: string
  battery: string
  price: string
  stock: string
  description: string
  image: string
}

const INITIAL_FORM: FormData = {
  id: '',
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: '90',
  price: '1000000',
  stock: '1',
  description: '',
  image: '',
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      setProducts(await getProducts())
    } catch (err) {
      console.error('Failed to fetch products:', err)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData(INITIAL_FORM)
    setEditing(null)
    setError(null)
  }

  const handleEdit = (product: Product) => {
    setFormData({
      id: product.id,
      name: product.name,
      category: product.category,
      grade: product.grade,
      battery: product.battery?.toString() ?? '',
      price: product.price.toString(),
      stock: product.stock.toString(),
      description: product.description ?? '',
      image: product.image ?? '',
    })
    setEditing(product.id)
    setError(null)
    setSuccess(null)
  }

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Confirm delete "${product.name}"?`)) return
    setError(null)
    setSuccess(null)
    try {
      await deleteProduct(product.id)
      setSuccess(`Deleted "${product.name}"`)
      if (editing === product.id) resetForm()
      fetchProducts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const isAccessory = formData.category === 'phu-kien'
    const productData = {
      id: formData.id.trim(),
      name: formData.name.trim(),
      category: formData.category,
      grade: formData.grade,
      battery: isAccessory ? null : formData.battery ? parseInt(formData.battery) : null,
      price: parseInt(formData.price) || 0,
      stock: parseInt(formData.stock) || 0,
      description: formData.description || null,
      image: formData.image || null,
    }

    try {
      if (editing) {
        await updateProduct(editing, productData)
        setSuccess('Product updated successfully')
      } else {
        await createProduct(productData)
        setSuccess('Product created successfully')
      }
      resetForm()
      fetchProducts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed')
    }
  }

  return (
    <div className="container">
      <div className="admin-split">
        <div className="card">
          <h1 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
            Products Management ({products.length})
          </h1>

          {loading ? (
            <p>Loading products...</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Grade</th>
                  <th>Battery</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{product.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--color-text-light)' }}>
                        {product.id}
                      </div>
                    </td>
                    <td><GradeBadge grade={product.grade} /></td>
                    <td>
                      {product.battery !== null ? (
                        <BatteryBar battery={product.battery} />
                      ) : (
                        <span style={{ color: 'var(--color-text-light)' }}>N/A</span>
                      )}
                    </td>
                    <td><Money amount={product.price} /></td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{product.stock}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button type="button" className="btn btn-ghost" onClick={() => handleEdit(product)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-ghost-danger" onClick={() => handleDelete(product)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form className="card" onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.2rem' }}>{editing ? 'Edit Product' : 'Add Product'}</h2>
            {editing && (
              <button type="button" className="btn btn-ghost" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>

          {error && <div className="alert-error">{error}</div>}
          {success && <div className="alert-ok">{success}</div>}

          <div>
            <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
              Product ID *
            </label>
            <input
              type="text"
              className="input"
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              disabled={!!editing}
              required
              placeholder="e.g. d11"
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
              Name *
            </label>
            <input
              type="text"
              className="input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
                Category *
              </label>
              <FilterDropdown
                label="Category"
                variant="field"
                value={formData.category}
                options={CATEGORIES}
                onChange={(val) => setFormData({ ...formData, category: val })}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
                Grade *
              </label>
              <FilterDropdown
                label="Grade"
                variant="field"
                align="right"
                value={formData.grade}
                options={GRADES}
                onChange={(val) => setFormData({ ...formData, grade: val })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
                Price (VND) *
              </label>
              <input
                type="number"
                className="input"
                min="0"
                style={{ fontFamily: 'var(--font-mono)' }}
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
                Stock *
              </label>
              <input
                type="number"
                className="input"
                min="0"
                style={{ fontFamily: 'var(--font-mono)' }}
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                required
              />
            </div>
          </div>

          {formData.category !== 'phu-kien' && (
            <div>
              <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
                Battery % *
              </label>
              <input
                type="number"
                className="input"
                min="0"
                max="100"
                required
                style={{ fontFamily: 'var(--font-mono)' }}
                value={formData.battery}
                onChange={(e) => setFormData({ ...formData, battery: e.target.value })}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
              Image
            </label>
            <FilterDropdown
              label="Image"
              variant="field"
              value={formData.image}
              options={AVAILABLE_IMAGES}
              onChange={(val) => setFormData({ ...formData, image: val })}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500, fontSize: '0.85rem' }}>
              Description
            </label>
            <textarea
              className="textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <button type="submit" className="btn btn-dark" style={{ width: '100%' }}>
            {editing ? 'Update Product' : 'Create Product'}
          </button>
        </form>
      </div>
    </div>
  )
}
