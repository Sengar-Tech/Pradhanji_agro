import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Product } from './types'

export function useProducts(onlyActive = true) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    let q = supabase.from('products').select('*, product_variants(*)').order('sort_order').order('created_at')
    if (onlyActive) q = q.eq('is_active', true)
    q.then(({ data, error }) => {
      if (!live) return
      if (error) setError(error.message)
      else
        setProducts(
          ((data ?? []) as Product[]).map((p) => ({
            ...p,
            product_variants: [...(p.product_variants ?? [])]
              .filter((v) => !onlyActive || v.is_active)
              .sort((a, b) => a.sort_order - b.sort_order),
          })),
        )
      setLoading(false)
    })
    return () => {
      live = false
    }
  }, [onlyActive])

  return { products, loading, error }
}
