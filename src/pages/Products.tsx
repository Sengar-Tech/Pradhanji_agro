import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useProducts } from '../lib/useProducts'
import ProductCard from '../components/ProductCard'
import { Notice, PageHero, Spinner } from '../components/ui'
import { categoryLabel } from '../lib/types'

export default function Products() {
  const { category } = useParams()
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim().toLowerCase()
  const { products, loading, error } = useProducts()

  const cats = Array.from(new Set(products.map((p) => p.category)))
  let list = category ? products.filter((p) => p.category === category) : products
  if (q) list = list.filter((p) => `${p.name} ${p.short_description} ${p.category}`.toLowerCase().includes(q))

  const chip = (active: boolean) =>
    `px-4 py-2 border text-sm min-h-[44px] inline-flex items-center ${active ? 'bg-forest text-white border-forest' : 'bg-white border-line hover:border-forest'}`

  return (
    <>
      <PageHero title={category ? categoryLabel(category) : 'Our Products'} intro="Pure and traditional — from our farms and gaushala." />
      <section className="container-x py-12">
        <div className="flex flex-wrap gap-2 mb-8" aria-label="Categories">
          <Link to="/products" className={chip(!category)}>All</Link>
          {cats.map((c) => (
            <Link key={c} to={`/collections/${c}`} className={chip(category === c)}>{categoryLabel(c)}</Link>
          ))}
        </div>
        {q && <p className="mb-6">Results for “{params.get('q')}”</p>}
        {error && <Notice>{error}</Notice>}
        {loading ? (
          <Spinner />
        ) : list.length === 0 ? (
          <p className="py-16 text-center">No products found.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {list.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </section>
    </>
  )
}
