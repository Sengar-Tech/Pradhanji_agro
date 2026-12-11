import type { ReactNode } from 'react'

export function SectionHead({ eyebrow, title, children, center = true }: { eyebrow?: string; title: string; children?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="text-4xl md:text-5xl mt-2">{title}</h2>
      <div className={`gold-rule ${center ? 'mx-auto' : ''}`} />
      {children && <p className="text-lg">{children}</p>}
    </div>
  )
}

export function Notice({ kind = 'error', children }: { kind?: 'error' | 'ok'; children: ReactNode }) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`p-3 text-sm border ${kind === 'error' ? 'border-red-300 bg-red-50 text-red-800' : 'border-forest/30 bg-forest/5 text-forest'}`}>
      {children}
    </div>
  )
}

export function Spinner() {
  return <div className="py-20 text-center text-earth/60" role="status">Loading…</div>
}

export function PageHero({ title, intro, image }: { title: string; intro?: string; image?: string }) {
  return (
    <section className="relative bg-forest text-white">
      {image && <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />}
      <div className="relative container-x py-16 md:py-24">
        <h1 className="text-5xl md:text-6xl !text-white max-w-3xl">{title}</h1>
        <div className="gold-rule" />
        {intro && <p className="text-lg max-w-2xl text-ivory/90">{intro}</p>}
      </div>
    </section>
  )
}
