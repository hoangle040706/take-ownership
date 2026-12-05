import { Routes, Route } from 'react-router-dom'
import { useState, useEffect, createContext, useContext } from 'react'
import Header from './components/Header'
import Home from './pages/Home'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import OrderLookup from './pages/OrderLookup'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string | null;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>, stock: number, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number, stock: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getCartCount: () => number;
  getSubtotal: () => number;
}

const CartContext = createContext<CartContextType | null>(null)

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}

const CART_KEY = 'take-ownership-cart'

function loadCartFromStorage(): CartItem[] {
  try {
    const stored = localStorage.getItem(CART_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveCartToStorage(cart: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart))
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(loadCartFromStorage)

  useEffect(() => {
    saveCartToStorage(cart)
  }, [cart])

  const addToCart = (item: Omit<CartItem, 'quantity'>, stock: number, quantity = 1) => {
    const qtyToAdd = Math.max(1, quantity)
    setCart(prev => {
      const existing = prev.find(i => i.productId === item.productId)
      if (existing) {
        const newQuantity = Math.min(existing.quantity + qtyToAdd, stock)
        if (newQuantity === existing.quantity) return prev
        return prev.map(i =>
          i.productId === item.productId
            ? { ...i, quantity: newQuantity }
            : i
        )
      }
      if (stock <= 0) return prev
      return [...prev, { ...item, quantity: Math.min(qtyToAdd, stock) }]
    })
  }

  const updateQuantity = (productId: string, quantity: number, stock: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }
    const validQuantity = Math.min(quantity, stock)
    setCart(prev => prev.map(i =>
      i.productId === productId
        ? { ...i, quantity: validQuantity }
        : i
    ))
  }

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(i => i.productId !== productId))
  }

  const clearCart = () => {
    setCart([])
  }

  const getCartCount = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0)
  }

  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getCartCount,
      getSubtotal,
    }}>
      <div className="app">
        <Header />
        <main style={{ padding: '1.5rem 0 3.5rem' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation/:orderCode" element={<Confirmation />} />
            <Route path="/orders/lookup" element={<OrderLookup />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
          </Routes>
        </main>
      </div>
    </CartContext.Provider>
  )
}
