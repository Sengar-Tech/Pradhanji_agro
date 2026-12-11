import { Link } from 'react-router-dom'
import { Sprout, ShieldCheck, Handshake, Heart, Truck } from 'lucide-react'
import { useProducts } from '../lib/useProducts'
import ProductCard from '../components/ProductCard'
import { SectionHead, Spinner } from '../components/ui'

const PILLARS = [
  { icon: Sprout, title: 'Agricultural Roots', text: 'Grown on our own farms, so we know exactly where every seed and sack comes from.' },
  { icon: ShieldCheck, title: 'Quality First', text: 'Careful sourcing, traditional processing and checks at every step.' },
  { icon: Handshake, title: 'Honest Practices', text: 'Clear labelling, fair pricing and nothing hidden from the customer.' },
  { icon: Heart, title: 'Family Trust', text: 'Food we are proud to serve in our own homes — and yours.' },
]

export default function Home() {
  const { products, loading } = useProducts()
  const featured = products.slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[78vh] flex items-center text-white">
        <img src="/images/hero-mustard.jpg" alt="Golden mustard field in bloom" className="absolute inset-0 w-full h-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/85 via-forest-dark/55 to-transparent" />
        <div className="relative container-x py-20">
          <p className="eyebrow !text-gold-soft fade-up">Pradhanji Agro Products</p>
          <h1 className="fade-up text-5xl sm:text-6xl md:text-7xl !text-white max-w-3xl mt-3">Goodness That Begins With The Land.</h1>
          <p className="fade-up text-lg md:text-xl max-w-xl mt-6 text-ivory/95">
            From our agricultural roots to your family's kitchen, discover the PRADHANJI commitment to quality, authenticity and trust.
          </p>
          <div className="fade-up flex flex-wrap gap-3 mt-9">
            <Link to="/products" className="btn btn-gold">Explore Our Products</Link>
            <Link to="/our-story" className="btn btn-light">Discover Our Story</Link>
          </div>
        </div>
      </section>

      {/* Brand promise */}
      <section className="container-x pt-20 md:pt-28">
        <SectionHead eyebrow="Our promise" title="Rooted in Agriculture. Built on Trust." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {PILLARS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-white border border-line p-7 text-center">
              <Icon className="mx-auto text-gold" size={34} strokeWidth={1.5} aria-hidden />
              <h3 className="text-2xl mt-4">{title}</h3>
              <p className="text-sm mt-2">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container-x pt-20 md:pt-28">
        <SectionHead eyebrow="From our farms" title="Our Products">Pure, honest food — straight from our fields and gaushala to your home.</SectionHead>
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {featured.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
        <div className="text-center mt-10">
          <Link to="/products" className="btn btn-outline">View All Products</Link>
        </div>
      </section>

      {/* Farm to home story */}
      <section className="container-x pt-20 md:pt-28 grid md:grid-cols-2 gap-10 items-center">
        <img src="/images/mustard-flowers.jpg" alt="Mustard flowers in bloom" loading="lazy" className="w-full aspect-[4/3] object-cover" />
        <div>
          <p className="eyebrow">Khet se ghar tak</p>
          <h2 className="text-4xl md:text-5xl mt-2">From the field to your kitchen</h2>
          <div className="gold-rule" />
          <p className="text-lg">
            We grow, press and pack with our own hands. Our own farms provide the mustard and potatoes, and our own gaushala provides the milk for our traditional ghee.
          </p>
          <ul className="mt-5 space-y-2">
            <li className="flex gap-3"><Sprout className="text-gold shrink-0 mt-1" size={20} />Our own farms</li>
            <li className="flex gap-3"><Heart className="text-gold shrink-0 mt-1" size={20} />Our own gaushala</li>
            <li className="flex gap-3"><Truck className="text-gold shrink-0 mt-1" size={20} />Delivered across India</li>
          </ul>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/our-farms" className="btn btn-primary">Visit Our Farms</Link>
            <Link to="/our-gaushala" className="btn btn-outline">Our Gaushala</Link>
          </div>
        </div>
      </section>

      {/* Trust band */}
      <section className="mt-20 md:mt-28 bg-forest text-white">
        <div className="container-x py-14 grid sm:grid-cols-3 gap-8 text-center">
          {[
            ['Pan-India delivery', 'We deliver to every state in India.'],
            ['Own farm & gaushala', 'Complete control from seed to bottle.'],
            ['Easy support', 'Call, WhatsApp or write to us any time.'],
          ].map(([t, d]) => (
            <div key={t}>
              <h3 className="!text-white text-2xl">{t}</h3>
              <p className="text-ivory/85 mt-1 text-sm">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
