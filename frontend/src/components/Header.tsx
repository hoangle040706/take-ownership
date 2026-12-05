import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../App'

export default function Header() {
  const { getCartCount } = useCart()
  const location = useLocation()
  const cartCount = getCartCount()

  const active = (path: string) => (location.pathname === path ? 'nav-link active' : 'nav-link')

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-title">
          Take <span style={{ color: 'var(--color-primary-dark)' }}>Ownership</span>
        </Link>

        <nav className="nav-links">
          <Link to="/" className={active('/')}>
            Cửa hàng
          </Link>
          <Link to="/orders/lookup" className={active('/orders/lookup')}>
            Tra cứu đơn
          </Link>
          <Link to="/admin/products" className={active('/admin/products')}>
            Admin Products
          </Link>
          <Link to="/admin/orders" className={active('/admin/orders')}>
            Admin Orders
          </Link>
          <Link to="/cart" className="cart-pill" data-testid="header-cart-link">
            <span>Cart</span>
            <span className="cart-count" data-testid="header-cart-count">
              {cartCount}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
