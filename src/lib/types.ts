export interface Variant {
  id: string
  product_id: string
  label: string
  price: number
  mrp: number | null
  shipping_fee: number
  stock: number
  is_active: boolean
  sort_order: number
}

export interface Product {
  id: string
  slug: string
  name: string
  category: string
  short_description: string
  description: string
  image_url: string
  gallery: string[]
  is_active: boolean
  is_featured: boolean
  sort_order: number
  product_variants: Variant[]
}

export interface OrderItem {
  id: string
  product_name: string
  variant_label: string
  unit_price: number
  shipping_fee: number
  quantity: number
}

export interface Order {
  id: string
  order_no: number
  customer_name: string
  phone: string
  email: string | null
  address_line: string
  city: string
  state: string
  pincode: string
  notes: string | null
  subtotal: number
  shipping: number
  total: number
  payment_method: string
  status: string
  tracking_info: string | null
  created_at: string
  order_items: OrderItem[]
}

export const CATEGORY_LABELS: Record<string, string> = {
  'edible-oils': 'Edible Oils',
  ghee: 'Ghee',
  'farm-produce': 'Farm Produce',
  general: 'General',
}
export const categoryLabel = (c: string) =>
  CATEGORY_LABELS[c] ?? c.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())
