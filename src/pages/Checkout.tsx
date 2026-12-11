import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/Cart'
import { supabase } from '../lib/supabase'
import { inr } from '../lib/format'
import { Notice } from '../components/ui'
import { Summary } from './Cart'

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry']

export default function Checkout() {
  const { lines, clear } = useCart()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ order_no: number; total: number } | null>(null)

  if (done)
    return (
      <div className="container-x py-24 text-center max-w-xl">
        <h1 className="text-4xl md:text-5xl">Thank you for your order</h1>
        <div className="gold-rule mx-auto" />
        <p className="text-lg">Order <strong>#{done.order_no}</strong> has been placed. Amount payable on delivery: <strong>{inr(done.total)}</strong>.</p>
        <p className="mt-2">We will call or message you shortly to confirm your order.</p>
        <Link to="/products" className="btn btn-primary mt-8">Continue shopping</Link>
      </div>
    )

  if (lines.length === 0)
    return (
      <div className="container-x py-24 text-center">
        <h1 className="text-4xl">Nothing to checkout</h1>
        <Link to="/products" className="btn btn-primary mt-6">Shop products</Link>
      </div>
    )

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (!/^[6-9]\d{9}$/.test(f.phone.trim())) return setError('Please enter a valid 10-digit mobile number.')
    if (!/^\d{6}$/.test(f.pincode.trim())) return setError('Please enter a valid 6-digit pincode.')
    setBusy(true)
    const { data, error: err } = await supabase.rpc('place_order', {
      p_customer: f,
      p_items: lines.map((l) => ({ variant_id: l.variantId, quantity: l.qty })),
    })
    setBusy(false)
    if (err) return setError(err.message)
    clear()
    setDone({ order_no: data.order_no, total: Number(data.total) })
  }

  return (
    <section className="container-x py-12">
      <h1 className="text-4xl md:text-5xl">Checkout</h1>
      <form onSubmit={submit} className="grid lg:grid-cols-[1fr_360px] gap-10 mt-8">
        <div className="bg-white border border-line p-6 grid sm:grid-cols-2 gap-4 h-fit">
          <h2 className="text-2xl sm:col-span-2">Delivery details</h2>
          <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" className="field" /></div>
          <div><label className="label" htmlFor="phone">Mobile number</label><input id="phone" name="phone" required inputMode="numeric" maxLength={10} autoComplete="tel-national" className="field" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="email">Email (optional)</label><input id="email" name="email" type="email" autoComplete="email" className="field" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="address">Address</label><textarea id="address" name="address" required rows={3} autoComplete="street-address" className="field" /></div>
          <div><label className="label" htmlFor="city">City</label><input id="city" name="city" required autoComplete="address-level2" className="field" /></div>
          <div><label className="label" htmlFor="pincode">Pincode</label><input id="pincode" name="pincode" required inputMode="numeric" maxLength={6} autoComplete="postal-code" className="field" /></div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="state">State</label>
            <select id="state" name="state" required defaultValue="" className="field">
              <option value="" disabled>Select state</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2"><label className="label" htmlFor="notes">Order notes (optional)</label><textarea id="notes" name="notes" rows={2} className="field" /></div>
          <div className="sm:col-span-2 border border-line bg-ivory p-4 text-sm">
            <strong>Payment:</strong> Cash on Delivery for now. Online payment will be available soon.
          </div>
        </div>

        <aside className="bg-white border border-line p-6 h-fit lg:sticky lg:top-24">
          <h2 className="text-2xl mb-4">Your order</h2>
          <ul className="text-sm space-y-2 mb-4">
            {lines.map((l) => <li key={l.variantId} className="flex justify-between gap-3"><span>{l.name} ({l.label}) × {l.qty}</span><span>{inr(l.price * l.qty)}</span></li>)}
          </ul>
          <Summary />
          {error && <div className="mt-4"><Notice>{error}</Notice></div>}
          <button className="btn btn-primary w-full mt-6" disabled={busy}>{busy ? 'Placing order…' : 'Place Order'}</button>
        </aside>
      </form>
    </section>
  )
}
