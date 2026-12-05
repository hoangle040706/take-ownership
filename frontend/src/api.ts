const API_BASE = '/api';

export interface Product {
  id: string;
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  description: string | null;
  image: string | null;
}

export interface OrderItem {
  product_id: string;
  quantity: number;
  unit_price: number;
}

export interface OrderCreate {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  items: OrderItemCreate[];
}

export interface OrderItemCreate {
  product_id: string;
  quantity: number;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
  items?: {
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
    image: string | null;
  }[];
}

export interface CreateOrderResponse {
  order_code: string;
  total: number;
  shipping_fee: number;
}

// Products API
export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/products`);
  if (!response.ok) throw new Error('Failed to fetch products');
  return response.json();
}

export async function getProductsSearch(params: {
  q?: string;
  category?: string;
  grade?: string;
}): Promise<Product[]> {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set('q', params.q);
  if (params.category) searchParams.set('category', params.category);
  if (params.grade) searchParams.set('grade', params.grade);
  
  const response = await fetch(`${API_BASE}/products/search?${searchParams}`);
  if (!response.ok) throw new Error('Failed to search products');
  return response.json();
}

export async function getProduct(id: string): Promise<Product> {
  const response = await fetch(`${API_BASE}/products/${id}`);
  if (!response.ok) throw new Error('Failed to fetch product');
  return response.json();
}

export async function createProduct(product: Omit<Product, 'id'> & { id: string }): Promise<{ message: string; id: string }> {
  const response = await fetch(`${API_BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create product');
  }
  return response.json();
}

export async function updateProduct(id: string, product: Partial<Product>): Promise<{ message: string; id: string }> {
  const response = await fetch(`${API_BASE}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to update product');
  }
  return response.json();
}

// Orders API
export async function createOrder(order: OrderCreate): Promise<CreateOrderResponse> {
  const response = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create order');
  }
  return response.json();
}

export async function getOrders(): Promise<Order[]> {
  const response = await fetch(`${API_BASE}/orders`);
  if (!response.ok) throw new Error('Failed to fetch orders');
  return response.json();
}

export async function getOrder(id: string): Promise<Order> {
  const response = await fetch(`${API_BASE}/orders/${id}`);
  if (!response.ok) throw new Error('Failed to fetch order');
  return response.json();
}

// Utility functions
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function getGradeLabel(grade: string): string {
  const labels: Record<string, string> = {
    'A': 'Like new',
    'B': 'Light wear',
    'C': 'Visible wear',
    'Parts': 'For parts',
  };
  return labels[grade] || grade;
}
