import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, ShoppingBag, User, X, Phone, Mail, MapPin } from 'lucide-react'
import { useCart } from '../context/Cart'
import { useAuth } from '../context/Auth'
import { CONTACT } from '../lib/format'

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Our Products' },
  { to: '/our-farms', label: 'Our Farms' },
  { to: '/our-gaushala', label: 'Our Gaushala' },
  { to: '/our-story', label: 'Our Story' },
  { to: '/quality-and-trust', label: 'Quality & Trust' },
]

export function Logo({ className = 'h-12' }: { className?: string }) {
  // mix-blend-multiply lets the logo's cream background melt into the ivory page
  return <img src="/images/logo.jpeg" alt="PRADHANJI Agro Products" className={`${className} w-auto mix-blend-multiply`} />
}

function Header() {
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState('')
  const { count } = useCart()
  const { user, isAdmin } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()

  useEffect(() => {
    setOpen(false)
    setSearching(false)
    window.scrollTo(0, 0)
  }, [loc.pathname])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    nav(`/products?q=${encodeURIComponent(q.trim())}`)
  }

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-1 py-2 text-[15px] font-medium border-b-2 transition-colors ${
      isActive ? 'border-gold text-forest' : 'border-transparent text-earth hover:text-forest'
    }`

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur border-b border-line">
      <div className="container-x flex items-center justify-between gap-4 h-[72px]">
        <Link to="/" aria-label="PRADHANJI home" className="shrink-0">
          <Logo className="h-14" />
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button className="p-3 text-forest" aria-label="Search" onClick={() => setSearching((s) => !s)}>
            <Search size={20} />
          </button>
          <Link to={user ? (isAdmin ? '/admin' : '/account') : '/login'} className="p-3 text-forest" aria-label="Account">
            <User size={20} />
          </Link>
          <Link to="/cart" className="relative p-3 text-forest" aria-label={`Cart, ${count} items`}>
            <ShoppingBag size={20} />
            {count > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-white text-[11px] grid place-items-center font-semibold">
                {count}
              </span>
            )}
          </Link>
          <button className="p-3 text-forest lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {searching && (
        <form onSubmit={submit} className="border-t border-line bg-white">
          <div className="container-x py-3 flex gap-2">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} className="field" placeholder="Search mustard oil, ghee, potato…" aria-label="Search products" />
            <button className="btn btn-primary">Search</button>
          </div>
        </form>
      )}

      {open && (
        <nav className="lg:hidden border-t border-line bg-ivory" aria-label="Mobile">
          <div className="container-x py-3 flex flex-col">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `py-3 border-b border-line ${isActive ? 'text-forest font-semibold' : ''}`}>
                {n.label}
              </NavLink>
            ))}
            <NavLink to="/contact" className="py-3 border-b border-line">Contact Us</NavLink>
            <NavLink to="/business-enquiry" className="py-3">Business / Distributor Enquiry</NavLink>
          </div>
        </nav>
      )}
    </header>
  )
}

function Footer() {
  const col = 'text-sm space-y-2'
  const a = 'hover:text-gold-soft transition-colors'
  return (
    <footer className="bg-forest text-ivory mt-24">
      <div className="container-x py-14 grid gap-10 md:grid-cols-4">
        <div>
          <p className="font-serif text-3xl text-white">PRADHANJI</p>
          <p className="eyebrow !text-gold-soft mt-1">Agro Products</p>
          <p className="mt-4 text-ivory/80 italic font-serif text-lg">Khet Se Ghar Tak, Bharose Ke Saath.</p>
        </div>
        <div>
          <h4 className="!text-white text-xl mb-3">Shop</h4>
          <ul className={col}>
            <li><Link className={a} to="/products">All Products</Link></li>
            <li><Link className={a} to="/collections/edible-oils">Edible Oils</Link></li>
            <li><Link className={a} to="/collections/ghee">Ghee</Link></li>
            <li><Link className={a} to="/collections/farm-produce">Farm Produce</Link></li>
            <li><Link className={a} to="/account/orders">Order History</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="!text-white text-xl mb-3">Company</h4>
          <ul className={col}>
            <li><Link className={a} to="/our-story">Our Story</Link></li>
            <li><Link className={a} to="/our-manufacturing">Our Manufacturing</Link></li>
            <li><Link className={a} to="/quality-and-trust">Quality & Trust</Link></li>
            <li><Link className={a} to="/faq">FAQ</Link></li>
            <li><Link className={a} to="/business-enquiry">Business / Distributor Enquiry</Link></li>
            <li><Link className={a} to="/contact">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="!text-white text-xl mb-3">Get in touch</h4>
          <ul className={`${col} text-ivory/85`}>
            <li className="flex gap-2"><Phone size={16} className="mt-1 shrink-0" />{CONTACT.phone}</li>
            <li className="flex gap-2"><Mail size={16} className="mt-1 shrink-0" />{CONTACT.email}</li>
            <li className="flex gap-2"><MapPin size={16} className="mt-1 shrink-0" />{CONTACT.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-x py-5 flex flex-wrap gap-x-6 gap-y-2 justify-between text-xs text-ivory/70">
          <p>© {new Date().getFullYear()} PRADHANJI Agro Products. All rights reserved.</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link className={a} to="/shipping-policy">Shipping</Link>
            <Link className={a} to="/returns-and-refunds">Returns & Refunds</Link>
            <Link className={a} to="/privacy-policy">Privacy</Link>
            <Link className={a} to="/terms">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:top-2 focus:left-2 focus:bg-white focus:p-3">Skip to content</a>
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
    </>
  )
}
