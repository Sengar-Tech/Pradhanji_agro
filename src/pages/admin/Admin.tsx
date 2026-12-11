import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Plus, Trash2, Upload } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/Auth'
import { useProducts } from '../../lib/useProducts'
import type { Order, Product, Variant } from '../../lib/types'
import { categoryLabel } from '../../lib/types'
import { inr, slugify } from '../../lib/format'
import { Notice, Spinner } from '../../components/ui'

export function AdminLayout() {
  const { user, isAdmin, loading } = useAuth()
  const [waited, setWaited] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 1200) // give the profile lookup time to resolve
    return () => clearTimeout(t)
  }, [])
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin && !waited) return <Spinner />
  if (!isAdmin)
    return (
      <div className="container-x py-20 max-w-xl text-center">
        <h1 className="text-4xl">Admin access required</h1>
        <p className="mt-3">This account is not an admin. Run the “make yourself admin” SQL from <code>supabase/schema.sql</code> for <strong>{user.email}</strong>, then refresh.</p>
      </div>
    )
  const tab = ({ isActive }: { isActive: boolean }) => `px-4 py-3 border-b-2 min-h-[44px] ${isActive ? 'border-gold text-forest font-semibold' : 'border-transparent'}`
  return (
    <section className="container-x py-10">
      <h1 className="text-4xl">Admin</h1>
      <nav className="flex gap-2 border-b border-line mt-4 mb-8 overflow-x-auto" aria-label="Admin">
        <NavLink to="/admin" end className={tab}>Products</NavLink>
        <NavLink to="/admin/orders" className={tab}>Orders</NavLink>
        <NavLink to="/admin/enquiries" className={tab}>Enquiries</NavLink>
      </nav>
      <Outlet />
    </section>
  )
}

// ---------------------------------------------------------------- products list
export function AdminProducts() {
  const { products, loading, error } = useProducts(false)
  if (loading) return <Spinner />
  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl">Products</h2>
        <Link to="/admin/products/new" className="btn btn-primary"><Plus size={18} />Add product</Link>
      </div>
      {error && <Notice>{error}</Notice>}
      <ul className="space-y-3">
        {products.map((p) => (
          <li key={p.id} className="bg-white border border-line p-4 flex gap-4 items-center">
            <img src={p.image_url} alt="" className="w-16 h-16 object-cover bg-ivory shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-forest">{p.name} {!p.is_active && <span className="text-xs bg-line px-2 py-0.5 ml-2">Hidden</span>}</p>
              <p className="text-sm">{categoryLabel(p.category)} · {p.product_variants.map((v) => `${v.label} ${inr(Number(v.price))}`).join(' · ') || 'No sizes yet'}</p>
            </div>
            <Link to={`/admin/products/${p.id}`} className="btn btn-outline">Edit</Link>
          </li>
        ))}
      </ul>
    </>
  )
}

// ---------------------------------------------------------------- product editor
type VariantDraft = Omit<Variant, 'id' | 'product_id'> & { id?: string }
const emptyVariant = (n: number): VariantDraft => ({ label: '', price: 0, mrp: null, shipping_fee: 0, stock: 100, is_active: true, sort_order: n })

async function uploadImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from('product-images').upload(path, file, { cacheControl: '31536000', contentType: file.type })
  if (error) throw error
  return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl
}

export function ProductEditor() {
  const { id } = useParams()
  const isNew = id === 'new'
  const nav = useNavigate()
  const [loading, setLoading] = useState(!isNew)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [f, setF] = useState({ name: '', slug: '', category: 'edible-oils', short_description: '', description: '', image_url: '', gallery: [] as string[], is_active: true, is_featured: false, sort_order: 0 })
  const [variants, setVariants] = useState<VariantDraft[]>([emptyVariant(1)])
  const [removed, setRemoved] = useState<string[]>([])
  const [slugTouched, setSlugTouched] = useState(!isNew)

  const load = useCallback(async () => {
    if (isNew) return
    const { data, error: err } = await supabase.from('products').select('*, product_variants(*)').eq('id', id!).maybeSingle()
    if (err || !data) { setError(err?.message ?? 'Product not found'); setLoading(false); return }
    const p = data as Product
    setF({ name: p.name, slug: p.slug, category: p.category, short_description: p.short_description ?? '', description: p.description ?? '', image_url: p.image_url ?? '', gallery: p.gallery ?? [], is_active: p.is_active, is_featured: p.is_featured, sort_order: p.sort_order })
    setVariants([...p.product_variants].sort((a, b) => a.sort_order - b.sort_order))
    setLoading(false)
  }, [id, isNew])
  useEffect(() => { load() }, [load])

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF((s) => ({ ...s, [k]: v })); setSaved(false) }
  const setV = (i: number, patch: Partial<VariantDraft>) => { setVariants((vs) => vs.map((v, j) => (j === i ? { ...v, ...patch } : v))); setSaved(false) }

  const onUpload = async (files: FileList | null, target: 'main' | 'gallery') => {
    if (!files?.length) return
    setError('')
    setBusy(true)
    try {
      const urls = await Promise.all(Array.from(files).map(uploadImage))
      if (target === 'main') set('image_url', urls[0])
      else set('gallery', [...f.gallery, ...urls])
    } catch (e) {
      setError(`Image upload failed: ${(e as Error).message}`)
    }
    setBusy(false)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!f.name.trim()) return setError('Name is required.')
    const slug = slugify(f.slug || f.name)
    if (!slug) return setError('Slug is required.')
    if (variants.some((v) => !v.label.trim())) return setError('Every size/variant needs a label (e.g. “1 Litre”).')
    setBusy(true)
    const row = { name: f.name.trim(), slug, category: slugify(f.category) || 'general', short_description: f.short_description, description: f.description, image_url: f.image_url, gallery: f.gallery, is_active: f.is_active, is_featured: f.is_featured, sort_order: Number(f.sort_order) || 0, updated_at: new Date().toISOString() }
    let pid = id!
    if (isNew) {
      const { data, error: err } = await supabase.from('products').insert(row).select('id').single()
      if (err) { setBusy(false); return setError(err.message) }
      pid = data.id
    } else {
      const { error: err } = await supabase.from('products').update(row).eq('id', pid)
      if (err) { setBusy(false); return setError(err.message) }
    }
    if (removed.length) {
      const { error: err } = await supabase.from('product_variants').delete().in('id', removed)
      if (err) { setBusy(false); return setError(err.message) }
    }
    const payload = variants.map((v, i) => ({ ...(v.id ? { id: v.id } : {}), product_id: pid, label: v.label.trim(), price: Number(v.price) || 0, mrp: v.mrp === null || v.mrp === ('' as unknown) ? null : Number(v.mrp), shipping_fee: Number(v.shipping_fee) || 0, stock: Math.max(0, Math.floor(Number(v.stock) || 0)), is_active: v.is_active, sort_order: i + 1 }))
    if (payload.length) {
      const { error: err } = await supabase.from('product_variants').upsert(payload)
      if (err) { setBusy(false); return setError(err.message) }
    }
    setBusy(false)
    if (isNew) nav(`/admin/products/${pid}`, { replace: true })
    else { setRemoved([]); setSaved(true); load() }
  }

  const del = async () => {
    if (!confirm(`Delete “${f.name}” permanently? (To just hide it, untick “Visible in shop” instead.)`)) return
    const { error: err } = await supabase.from('products').delete().eq('id', id!)
    if (err) setError(err.message)
    else nav('/admin')
  }

  if (loading) return <Spinner />
  const cell = 'field !min-h-[40px]'

  return (
    <form onSubmit={save} className="space-y-8 max-w-4xl">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl">{isNew ? 'Add product' : 'Edit product'}</h2>
        <Link to="/admin" className="underline text-sm">← All products</Link>
      </div>

      <div className="bg-white border border-line p-6 grid sm:grid-cols-2 gap-4">
        <div><label className="label" htmlFor="pname">Product name</label>
          <input id="pname" className="field" required value={f.name} onChange={(e) => { set('name', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)) }} /></div>
        <div><label className="label" htmlFor="pslug">URL slug</label>
          <input id="pslug" className="field" value={f.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value) }} />
          <p className="text-xs mt-1">/products/{slugify(f.slug) || '…'}</p></div>
        <div><label className="label" htmlFor="pcat">Category</label>
          <input id="pcat" className="field" list="cats" value={f.category} onChange={(e) => set('category', e.target.value)} />
          <datalist id="cats"><option value="edible-oils" /><option value="ghee" /><option value="farm-produce" /></datalist>
          <p className="text-xs mt-1">Pick one or type a new category (e.g. “pulses”).</p></div>
        <div><label className="label" htmlFor="psort">Display order</label>
          <input id="psort" type="number" className="field" value={f.sort_order} onChange={(e) => set('sort_order', Number(e.target.value))} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="pshort">Short description (shown on cards)</label>
          <input id="pshort" className="field" value={f.short_description} onChange={(e) => set('short_description', e.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="pdesc">Full description</label>
          <textarea id="pdesc" rows={6} className="field" value={f.description} onChange={(e) => set('description', e.target.value)} /></div>
        <label className="flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={f.is_active} onChange={(e) => set('is_active', e.target.checked)} />Visible in shop</label>
        <label className="flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={f.is_featured} onChange={(e) => set('is_featured', e.target.checked)} />Featured</label>
      </div>

      <div className="bg-white border border-line p-6">
        <h3 className="text-2xl mb-4">Images</h3>
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="label">Main image</p>
            {f.image_url ? <img src={f.image_url} alt="" className="w-40 h-40 object-cover border border-line" /> : <div className="w-40 h-40 border border-dashed border-line grid place-items-center text-sm">No image</div>}
            <label className="btn btn-outline mt-3 cursor-pointer"><Upload size={16} />Upload<input type="file" accept="image/*" hidden onChange={(e) => onUpload(e.target.files, 'main')} /></label>
          </div>
          <div className="flex-1 min-w-[240px]">
            <p className="label">Gallery</p>
            <div className="flex flex-wrap gap-3">
              {f.gallery.map((g) => (
                <div key={g} className="relative">
                  <img src={g} alt="" className="w-24 h-24 object-cover border border-line" />
                  <button type="button" aria-label="Remove image" className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white border border-line grid place-items-center" onClick={() => set('gallery', f.gallery.filter((x) => x !== g))}>×</button>
                </div>
              ))}
            </div>
            <label className="btn btn-outline mt-3 cursor-pointer"><Upload size={16} />Add images<input type="file" accept="image/*" multiple hidden onChange={(e) => onUpload(e.target.files, 'gallery')} /></label>
          </div>
        </div>
        <label className="label mt-5" htmlFor="imgurl">Or paste a main image URL</label>
        <input id="imgurl" className="field" value={f.image_url} onChange={(e) => set('image_url', e.target.value)} placeholder="https://…" />
      </div>

      <div className="bg-white border border-line p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl">Sizes, prices & shipping</h3>
          <button type="button" className="btn btn-outline" onClick={() => setVariants((v) => [...v, emptyVariant(v.length + 1)])}><Plus size={16} />Add size</button>
        </div>
        <div className="space-y-4">
          {variants.map((v, i) => (
            <div key={v.id ?? `n${i}`} className="grid grid-cols-2 md:grid-cols-[1.3fr_1fr_1fr_1fr_.8fr_auto] gap-3 items-end border-b border-line pb-4">
              <div className="col-span-2 md:col-span-1"><label className="label">Size label</label><input className={cell} placeholder="1 Litre" value={v.label} onChange={(e) => setV(i, { label: e.target.value })} /></div>
              <div><label className="label">Price ₹</label><input className={cell} type="number" min={0} step="0.01" value={v.price} onChange={(e) => setV(i, { price: e.target.value as unknown as number })} /></div>
              <div><label className="label">MRP ₹ (opt.)</label><input className={cell} type="number" min={0} step="0.01" value={v.mrp ?? ''} onChange={(e) => setV(i, { mrp: e.target.value === '' ? null : (e.target.value as unknown as number) })} /></div>
              <div><label className="label">Shipping ₹</label><input className={cell} type="number" min={0} step="0.01" value={v.shipping_fee} onChange={(e) => setV(i, { shipping_fee: e.target.value as unknown as number })} /></div>
              <div><label className="label">Stock</label><input className={cell} type="number" min={0} value={v.stock} onChange={(e) => setV(i, { stock: e.target.value as unknown as number })} /></div>
              <div className="flex items-center gap-3 min-h-[44px]">
                <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={v.is_active} onChange={(e) => setV(i, { is_active: e.target.checked })} />Active</label>
                <button type="button" className="p-2 text-red-700" aria-label="Remove size" onClick={() => { if (v.id) setRemoved((r) => [...r, v.id!]); setVariants((vs) => vs.filter((_, j) => j !== i)) }}><Trash2 size={18} /></button>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs mt-3">Shipping is added per unit at checkout, on top of the price.</p>
      </div>

      {error && <Notice>{error}</Notice>}
      {saved && <Notice kind="ok">Saved.</Notice>}
      <div className="flex flex-wrap gap-3 items-center">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Create product' : 'Save changes'}</button>
        {!isNew && <button type="button" className="btn btn-outline !border-red-700 !text-red-700 hover:!bg-red-700 hover:!text-white" onClick={del}>Delete product</button>}
      </div>
    </form>
  )
}

// ---------------------------------------------------------------- orders
const STATUSES = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).then(({ data, error: err }) => {
      if (err) setError(err.message)
      setOrders((data ?? []) as Order[])
    })
  }, [])
  useEffect(load, [load])

  const update = async (id: string, patch: Partial<Order>) => {
    const { error: err } = await supabase.from('orders').update(patch).eq('id', id)
    if (err) setError(err.message)
    else load()
  }

  if (!orders) return <Spinner />
  return (
    <>
      <h2 className="text-3xl mb-6">Orders</h2>
      {error && <Notice>{error}</Notice>}
      {orders.length === 0 && <p>No orders yet.</p>}
      <ul className="space-y-4">
        {orders.map((o) => (
          <li key={o.id} className="bg-white border border-line p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <p className="font-semibold text-forest">#{o.order_no} · {o.customer_name} · {o.phone}</p>
              <p className="text-sm">{new Date(o.created_at).toLocaleString('en-IN')}</p>
            </div>
            <p className="text-sm mt-1">{o.address_line}, {o.city}, {o.state} – {o.pincode}</p>
            {o.notes && <p className="text-sm italic">Note: {o.notes}</p>}
            <ul className="text-sm mt-3 list-disc pl-5">{o.order_items.map((i) => <li key={i.id}>{i.product_name} ({i.variant_label}) × {i.quantity}</li>)}</ul>
            <p className="mt-2 font-semibold">{inr(Number(o.total))} <span className="font-normal text-sm">(shipping {inr(Number(o.shipping))}, {o.payment_method})</span></p>
            <div className="flex flex-wrap gap-3 mt-3">
              <select aria-label="Status" className="field !w-auto" value={o.status} onChange={(e) => update(o.id, { status: e.target.value })}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <input aria-label="Tracking info" className="field !w-auto flex-1 min-w-[220px]" placeholder="Courier / tracking number" defaultValue={o.tracking_info ?? ''} onBlur={(e) => e.target.value !== (o.tracking_info ?? '') && update(o.id, { tracking_info: e.target.value })} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

// ---------------------------------------------------------------- enquiries
interface Enquiry { id: string; kind: string; name: string; phone: string | null; email: string | null; company: string | null; message: string; created_at: string }
export function AdminEnquiries() {
  const [rows, setRows] = useState<Enquiry[] | null>(null)
  const load = useCallback(() => {
    supabase.from('enquiries').select('*').order('created_at', { ascending: false }).then(({ data }) => setRows((data ?? []) as Enquiry[]))
  }, [])
  useEffect(load, [load])
  if (!rows) return <Spinner />
  return (
    <>
      <h2 className="text-3xl mb-6">Enquiries</h2>
      {rows.length === 0 && <p>No enquiries yet.</p>}
      <ul className="space-y-4">
        {rows.map((r) => (
          <li key={r.id} className="bg-white border border-line p-5">
            <p className="font-semibold text-forest">{r.name} <span className="text-xs bg-line px-2 py-0.5 ml-1">{r.kind}</span></p>
            <p className="text-sm">{[r.phone, r.email, r.company].filter(Boolean).join(' · ')} · {new Date(r.created_at).toLocaleString('en-IN')}</p>
            <p className="mt-2 whitespace-pre-line">{r.message}</p>
            <button className="text-sm underline mt-2" onClick={async () => { await supabase.from('enquiries').delete().eq('id', r.id); load() }}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  )
}
