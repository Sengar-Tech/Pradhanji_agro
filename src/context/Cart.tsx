import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export interface CartLine {
  variantId: string
  productId: string
  slug: string
  name: string
  label: string
  price: number
  shippingFee: number
  image: string
  qty: number
}

interface CartCtx {
  lines: CartLine[]
  count: number
  subtotal: number
  shipping: number
  total: number
  add: (line: Omit<CartLine, 'qty'>, qty?: number) => void
  setQty: (variantId: string, qty: number) => void
  remove: (variantId: string) => void
  clear: () => void
}

const Ctx = createContext<CartCtx | null>(null)
const KEY = 'pradhanji-cart-v1'

function load(): CartLine[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines))
    } catch {
      /* storage unavailable */
    }
  }, [lines])

  const add = useCallback((line: Omit<CartLine, 'qty'>, qty = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.variantId === line.variantId)
      if (found) return prev.map((l) => (l.variantId === line.variantId ? { ...l, ...line, qty: Math.min(50, l.qty + qty) } : l))
      return [...prev, { ...line, qty }]
    })
  }, [])
  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) => prev.map((l) => (l.variantId === id ? { ...l, qty: Math.max(1, Math.min(50, qty)) } : l)))
  }, [])
  const remove = useCallback((id: string) => setLines((prev) => prev.filter((l) => l.variantId !== id)), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo<CartCtx>(() => {
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
    const shipping = lines.reduce((s, l) => s + l.shippingFee * l.qty, 0)
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      add,
      setQty,
      remove,
      clear,
    }
  }, [lines, add, setQty, remove, clear])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart outside provider')
  return c
}
