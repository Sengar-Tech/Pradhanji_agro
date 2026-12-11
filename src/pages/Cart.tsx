import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { useCart } from '../context/Cart'
import { inr } from '../lib/format'

export function Summary() {
  const { subtotal, shipping, total } = useCart()
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
      <div className="flex justify-between"><dt>Shipping</dt><dd>{inr(shipping)}</dd></div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold text-forest"><dt>Total</dt><dd>{inr(total)}</dd></div>
    </dl>
  )
}

export default function Cart() {
  const { lines, setQty, remove } = useCart()

  if (lines.length === 0)
    return (
      <div className="container-x py-24 text-center">
        <h1 className="text-4xl">Your cart is empty</h1>
        <p className="mt-2">Add something fresh from our farms.</p>
        <Link to="/products" className="btn btn-primary mt-6">Shop products</Link>
      </div>
    )

  return (
    <section className="container-x py-12">
      <h1 className="text-4xl md:text-5xl">Shopping Cart</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-10 mt-8">
        <ul className="space-y-4">
          {lines.map((l) => (
            <li key={l.variantId} className="flex gap-4 bg-white border border-line p-4">
              <img src={l.image} alt="" className="w-24 h-24 object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <Link to={`/products/${l.slug}`} className="font-serif text-2xl text-forest leading-tight">{l.name}</Link>
                <p className="text-sm">{l.label} · {inr(l.price)} + {inr(l.shippingFee)} shipping</p>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center border border-line">
                    <button className="w-10 h-10" aria-label="Decrease" onClick={() => setQty(l.variantId, l.qty - 1)}>−</button>
                    <span className="w-8 text-center">{l.qty}</span>
                    <button className="w-10 h-10" aria-label="Increase" onClick={() => setQty(l.variantId, l.qty + 1)}>+</button>
                  </div>
                  <button className="p-2 text-earth/70 hover:text-red-700" aria-label={`Remove ${l.name}`} onClick={() => remove(l.variantId)}><Trash2 size={18} /></button>
                </div>
              </div>
              <p className="font-semibold text-forest">{inr((l.price + l.shippingFee) * l.qty)}</p>
            </li>
          ))}
        </ul>
        <aside className="bg-white border border-line p-6 h-fit lg:sticky lg:top-24">
          <h2 className="text-2xl mb-4">Order Summary</h2>
          <Summary />
          <Link to="/checkout" className="btn btn-primary w-full mt-6">Proceed to Checkout</Link>
          <p className="text-xs mt-3">Shipping is charged additionally per item. Delivery across India.</p>
        </aside>
      </div>
    </section>
  )
}
