import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Product } from '../lib/types'
import { categoryLabel } from '../lib/types'
import { inr } from '../lib/format'
import { useCart } from '../context/Cart'
import { Notice, Spinner } from '../components/ui'

export default function ProductDetail() {
  const { slug } = useParams()
  const [p, setP] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [variantId, setVariantId] = useState('')
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState('')
  const [added, setAdded] = useState(false)
  const { add } = useCart()
  const nav = useNavigate()

  useEffect(() => {
    let live = true
    setLoading(true)
    supabase
      .from('products')
      .select('*, product_variants(*)')
      .eq('slug', slug ?? '')
      .eq('is_active', true)
      .maybeSingle()
      .then(({ data }) => {
        if (!live) return
        const prod = data as Product | null
        if (prod) {
          prod.product_variants = (prod.product_variants ?? []).filter((v) => v.is_active).sort((a, b) => a.sort_order - b.sort_order)
          setVariantId(prod.product_variants[0]?.id ?? '')
          setImg(prod.image_url)
          document.title = `${prod.name} — PRADHANJI Agro Products`
        }
        setP(prod)
        setLoading(false)
      })
    return () => {
      live = false
    }
  }, [slug])

  if (loading) return <Spinner />
  if (!p)
    return (
      <div className="container-x py-24 text-center">
        <h1 className="text-4xl">Product not found</h1>
        <Link to="/products" className="btn btn-primary mt-6">Back to products</Link>
      </div>
    )

  const v = p.product_variants.find((x) => x.id === variantId)
  const gallery = [p.image_url, ...(p.gallery ?? [])].filter(Boolean)
  const outOfStock = !v || v.stock < 1

  const addToCart = () => {
    if (!v) return
    add({ variantId: v.id, productId: p.id, slug: p.slug, name: p.name, label: v.label, price: Number(v.price), shippingFee: Number(v.shipping_fee), image: p.image_url }, qty)
    setAdded(true)
  }

  return (
    <section className="container-x py-10 md:py-16">
      <nav className="text-sm mb-6" aria-label="Breadcrumb">
        <Link to="/products" className="hover:text-forest">Products</Link> / <Link to={`/collections/${p.category}`} className="hover:text-forest">{categoryLabel(p.category)}</Link> / <span>{p.name}</span>
      </nav>
      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <div className="aspect-square bg-white border border-line overflow-hidden">
            {img ? <img src={img} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center">No image</div>}
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto">
              {gallery.map((g) => (
                <button key={g} onClick={() => setImg(g)} aria-label="Show image" className={`w-20 h-20 shrink-0 border ${img === g ? 'border-gold' : 'border-line'}`}>
                  <img src={g} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="eyebrow">{categoryLabel(p.category)}</p>
          <h1 className="text-4xl md:text-5xl mt-2">{p.name}</h1>
          <div className="gold-rule" />
          {v && (
            <p className="text-3xl text-forest font-semibold">
              {inr(Number(v.price))}
              {v.mrp && Number(v.mrp) > Number(v.price) && <span className="text-lg text-earth/60 line-through ml-3 font-normal">{inr(Number(v.mrp))}</span>}
            </p>
          )}
          {v && <p className="text-sm mt-1">+ {inr(Number(v.shipping_fee))} shipping per unit · Delivered across India</p>}

          <p className="mt-6 whitespace-pre-line">{p.description}</p>

          {p.product_variants.length > 0 ? (
            <>
              <fieldset className="mt-8">
                <legend className="label">Size</legend>
                <div className="flex flex-wrap gap-2">
                  {p.product_variants.map((x) => (
                    <button
                      key={x.id}
                      onClick={() => { setVariantId(x.id); setAdded(false) }}
                      aria-pressed={x.id === variantId}
                      className={`px-4 min-h-[44px] border ${x.id === variantId ? 'bg-forest text-white border-forest' : 'bg-white border-line hover:border-forest'} ${x.stock < 1 ? 'opacity-50' : ''}`}
                    >
                      {x.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-wrap items-center gap-4 mt-6">
                <div className="flex items-center border border-line bg-white">
                  <button className="w-11 h-11" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                  <span className="w-10 text-center" aria-live="polite">{qty}</span>
                  <button className="w-11 h-11" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(50, q + 1))}>+</button>
                </div>
                <button className="btn btn-primary flex-1 sm:flex-none sm:min-w-[200px]" disabled={outOfStock} onClick={addToCart}>
                  {outOfStock ? 'Out of stock' : 'Add to Cart'}
                </button>
                <button className="btn btn-gold" disabled={outOfStock} onClick={() => { addToCart(); nav('/checkout') }}>Buy Now</button>
              </div>
              {added && (
                <div className="mt-4"><Notice kind="ok">Added to cart. <Link to="/cart" className="underline font-medium">View cart</Link></Notice></div>
              )}
            </>
          ) : (
            <p className="mt-8">Currently unavailable.</p>
          )}
        </div>
      </div>
    </section>
  )
}
