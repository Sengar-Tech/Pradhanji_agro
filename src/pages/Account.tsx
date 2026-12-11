import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/Auth'
import type { Order } from '../lib/types'
import { inr } from '../lib/format'
import { Notice, Spinner } from '../components/ui'

export function Login() {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const { user } = useAuth()
  const nav = useNavigate()

  if (user) return <Navigate to="/account" replace />

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setInfo('')
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setBusy(true)
    if (mode === 'in') {
      const { error: err } = await supabase.auth.signInWithPassword({ email: f.email, password: f.password })
      if (err) setError(err.message)
      else nav('/account')
    } else {
      const { data, error: err } = await supabase.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.name } } })
      if (err) setError(err.message)
      else if (!data.session) setInfo('Account created. Please check your email to confirm, then sign in.')
      else nav('/account')
    }
    setBusy(false)
  }

  return (
    <section className="container-x py-16 max-w-md">
      <h1 className="text-4xl text-center">{mode === 'in' ? 'Sign in' : 'Create account'}</h1>
      <div className="gold-rule mx-auto" />
      <form onSubmit={submit} className="bg-white border border-line p-6 space-y-4">
        {mode === 'up' && (
          <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" className="field" /></div>
        )}
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required minLength={6} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} className="field" /></div>
        {error && <Notice>{error}</Notice>}
        {info && <Notice kind="ok">{info}</Notice>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}</button>
      </form>
      <p className="text-center mt-4 text-sm">
        {mode === 'in' ? 'New here?' : 'Already have an account?'}{' '}
        <button className="underline text-forest font-medium" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setError(''); setInfo('') }}>
          {mode === 'in' ? 'Create an account' : 'Sign in'}
        </button>
      </p>
    </section>
  )
}

export function Account() {
  const { user, loading, signOut, isAdmin } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  return (
    <section className="container-x py-14 max-w-2xl">
      <h1 className="text-4xl md:text-5xl">My Account</h1>
      <div className="gold-rule" />
      <p>Signed in as <strong>{user.email}</strong></p>
      <div className="flex flex-wrap gap-3 mt-6">
        <Link to="/account/orders" className="btn btn-primary">Order history & tracking</Link>
        {isAdmin && <Link to="/admin" className="btn btn-gold">Admin panel</Link>}
        <button className="btn btn-outline" onClick={signOut}>Sign out</button>
      </div>
    </section>
  )
}

const STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'delivered']

export function Orders() {
  const { user, loading } = useAuth()
  const [orders, setOrders] = useState<Order[] | null>(null)

  useEffect(() => {
    if (!user) return
    supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
      .then(({ data }) => setOrders((data ?? []) as Order[]))
  }, [user])

  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />

  return (
    <section className="container-x py-14 max-w-3xl">
      <h1 className="text-4xl md:text-5xl">Order History</h1>
      <div className="gold-rule" />
      {!orders ? <Spinner /> : orders.length === 0 ? (
        <p>No orders yet. <Link className="underline text-forest" to="/products">Start shopping</Link></p>
      ) : (
        <ul className="space-y-5">
          {orders.map((o) => {
            const idx = STEPS.indexOf(o.status)
            return (
              <li key={o.id} className="bg-white border border-line p-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-semibold text-forest">Order #{o.order_no}</p>
                  <p className="text-sm">{new Date(o.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
                </div>
                {o.status === 'cancelled' ? (
                  <p className="mt-3 text-red-700 font-medium">Cancelled</p>
                ) : (
                  <ol className="flex mt-4 text-xs" aria-label="Order progress">
                    {STEPS.map((s, i) => (
                      <li key={s} className={`flex-1 text-center capitalize ${i <= idx ? 'text-forest font-semibold' : 'text-earth/50'}`}>
                        <div className={`h-1.5 mb-1 ${i <= idx ? 'bg-forest' : 'bg-line'}`} />{s}
                      </li>
                    ))}
                  </ol>
                )}
                {o.tracking_info && <p className="mt-3 text-sm"><strong>Tracking:</strong> {o.tracking_info}</p>}
                <ul className="mt-4 text-sm space-y-1">
                  {o.order_items.map((i) => <li key={i.id}>{i.product_name} ({i.variant_label}) × {i.quantity}</li>)}
                </ul>
                <p className="mt-3 font-semibold">Total {inr(Number(o.total))} <span className="font-normal text-sm">(incl. {inr(Number(o.shipping))} shipping, {o.payment_method})</span></p>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
