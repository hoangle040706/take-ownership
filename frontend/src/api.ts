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

export interface AdminOverview {
  revenue: number;
  order_count: number;
  low_stock_products: Product[];
}

async function extractError(response: Response, fallback: string): Promise<string> {
  try {
    const error = await response.json();
    if (typeof error.detail === 'string') return error.detail;
    if (Array.isArray(error.detail) && error.detail[0]?.msg) return error.detail[0].msg;
  } catch {
    // keep fallback
  }
  return fallback;
}

// Products API
export async function getProducts(params?: {
  q?: string;
  category?: string;
  grade?: string;
  min_battery?: string;
  sort?: string;
}): Promise<Product[]> {
  const searchParams = new URLSearchParams();
  if (params?.q) searchParams.set('q', params.q);
  if (params?.category) searchParams.set('category', params.category);
  if (params?.grade) searchParams.set('grade', params.grade);
  if (params?.min_battery) searchParams.set('min_battery', params.min_battery);
  if (params?.sort) searchParams.set('sort', params.sort);
  const qs = searchParams.toString();
  const response = await fetch(`${API_BASE}/products${qs ? `?${qs}` : ''}`);
  if (!response.ok) throw new Error('Failed to fetch products');
  return response.json();
}

export async function getProductsSearch(params: {
  q?: string;
  category?: string;
  grade?: string;
  min_battery?: string;
  sort?: string;
}): Promise<Product[]> {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set('q', params.q);
  if (params.category) searchParams.set('category', params.category);
  if (params.grade) searchParams.set('grade', params.grade);
  if (params.min_battery) searchParams.set('min_battery', params.min_battery);
  if (params.sort) searchParams.set('sort', params.sort);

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
  if (!response.ok) throw new Error(await extractError(response, 'Failed to create product'));
  return response.json();
}

export async function updateProduct(id: string, product: Partial<Product>): Promise<{ message: string; id: string }> {
  const response = await fetch(`${API_BASE}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });
  if (!response.ok) throw new Error(await extractError(response, 'Failed to update product'));
  return response.json();
}

export async function deleteProduct(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error(await extractError(response, 'Failed to delete product'));
}

// Orders API
export async function createOrder(order: OrderCreate): Promise<CreateOrderResponse> {
  const response = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  });
  if (!response.ok) throw new Error(await extractError(response, 'Failed to create order'));
  return response.json();
}

export async function getOrders(phone?: string): Promise<Order[]> {
  const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
  const response = await fetch(`${API_BASE}/orders${qs}`);
  if (!response.ok) throw new Error('Failed to fetch orders');
  return response.json();
}

export async function getOrder(id: string): Promise<Order> {
  const response = await fetch(`${API_BASE}/orders/${id}`);
  if (!response.ok) throw new Error('Failed to fetch order');
  return response.json();
}

export async function updateOrderStatus(id: string, status: string): Promise<{ id: string; status: string }> {
  const response = await fetch(`${API_BASE}/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error(await extractError(response, 'Failed to update status'));
  return response.json();
}

export async function getOrdersOverview(): Promise<AdminOverview> {
  const response = await fetch(`${API_BASE}/orders/overview`);
  if (!response.ok) throw new Error('Failed to fetch overview');
  return response.json();
}

// Utility functions
export function formatPrice(price: number): string {
  const rounded = Math.round(price);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted} ₫`;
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
