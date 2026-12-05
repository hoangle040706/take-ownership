import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../App'

export default function Header() {
  const { getCartCount } = useCart()
  const location = useLocation()
  const cartCount = getCartCount()
  
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <header style={{
      backgroundColor: 'var(--color-card)',
      borderBottom: '1px solid rgba(0,0,0,0.1)',
      padding: '1rem',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <Link to="/" style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          color: 'var(--color-primary)',
          fontFamily: 'var(--font-accent)',
        }}>
          Take Ownership
        </Link>
        
        <nav style={{
          display: 'flex',
          gap: '1.5rem',
          alignItems: 'center',
        }}>
          {isAdmin ? (
            <>
              <Link 
                to="/admin/products" 
                style={{ 
                  fontWeight: location.pathname === '/admin/products' ? 600 : 400,
                  color: location.pathname === '/admin/products' ? 'var(--color-primary)' : 'inherit',
                }}
              >
                Products
              </Link>
              <Link 
                to="/admin/orders"
                style={{ 
                  fontWeight: location.pathname === '/admin/orders' ? 600 : 400,
                  color: location.pathname === '/admin/orders' ? 'var(--color-primary)' : 'inherit',
                }}
              >
                Orders
              </Link>
              <Link to="/" style={{ color: 'var(--color-text-light)' }}>
                ← Back to Store
              </Link>
            </>
          ) : (
            <>
              <Link 
                to="/admin/products"
                style={{ color: 'var(--color-text-light)', fontSize: '0.9rem' }}
              >
                Admin
              </Link>
              <Link to="/cart" style={{ position: 'relative' }}>
                🛒 Cart
                {cartCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-8px',
                    right: '-12px',
                    backgroundColor: 'var(--color-highlight)',
                    color: 'white',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}>
                    {cartCount}
                  </span>
                )}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
