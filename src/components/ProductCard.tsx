import { Link } from 'react-router-dom'
import type { Product } from '../lib/types'
import { categoryLabel } from '../lib/types'
import { inr } from '../lib/format'

export default function ProductCard({ p }: { p: Product }) {
  const prices = p.product_variants.map((v) => Number(v.price))
  const from = prices.length ? Math.min(...prices) : null
  return (
    <Link to={`/products/${p.slug}`} className="group block bg-white border border-line hover:border-gold transition-colors">
      <div className="aspect-[4/3] overflow-hidden bg-ivory">
        {p.image_url ? (
          <img src={p.image_url} alt={p.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="w-full h-full grid place-items-center text-earth/40">No image</div>
        )}
      </div>
      <div className="p-5">
        <p className="eyebrow">{categoryLabel(p.category)}</p>
        <h3 className="text-2xl mt-1">{p.name}</h3>
        <p className="text-sm mt-2 line-clamp-2 min-h-[2.8em]">{p.short_description}</p>
        <p className="mt-4 text-forest font-semibold">{from !== null ? `From ${inr(from)}` : 'Coming soon'}</p>
      </div>
    </Link>
  )
}
