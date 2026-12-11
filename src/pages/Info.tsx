import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react'
import { PageHero, Notice } from '../components/ui'
import { supabase } from '../lib/supabase'
import { CONTACT } from '../lib/format'

function Prose({ children }: { children: ReactNode }) {
  return <div className="container-x py-14 max-w-3xl space-y-5 text-lg [&_h2]:text-3xl [&_h2]:pt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1">{children}</div>
}

function Story({ title, intro, image, children }: { title: string; intro: string; image: string; children: ReactNode }) {
  return (
    <>
      <PageHero title={title} intro={intro} image={image} />
      <Prose>{children}</Prose>
      <div className="container-x text-center"><Link to="/products" className="btn btn-primary">Shop our products</Link></div>
    </>
  )
}

// NOTE: story copy below is draft text based on the brand brief — please review/replace with your real facts.
export const OurFarms = () => (
  <Story title="Our Farms" intro="Where every PRADHANJI product begins." image="/images/hero-mustard.jpg">
    <p>Our story starts in the fields. We cultivate mustard and potatoes on our own farms, which lets us oversee the crop from sowing to harvest.</p>
    <h2>Grown with care</h2>
    <p>Growing our own produce means we know exactly how it was farmed, when it was harvested and how it was handled — before it ever reaches you.</p>
  </Story>
)
export const OurGaushala = () => (
  <Story title="Our Gaushala" intro="Care for our cattle is care for our customers." image="/images/cow.jpg">
    <p>Our gaushala is home to the cows and buffaloes whose milk becomes our traditional ghee. Their comfort, feed and health are a daily priority.</p>
    <h2>Traditional ghee</h2>
    <p>Milk from our own gaushala is slow-cooked in small batches to bring out the aroma and rich taste families have trusted for generations.</p>
  </Story>
)
export const OurManufacturing = () => (
  <Story title="Our Manufacturing" intro="Traditional methods, clean processes." image="/images/mustard-oil.jpg">
    <p>Our mustard oil is pressed from seeds grown on our own farms, using the traditional kachi ghani method that preserves the natural pungency and aroma.</p>
    <h2>Our process</h2>
    <ul><li>Seed selection and cleaning</li><li>Traditional pressing</li><li>Natural settling and filtration</li><li>Hygienic packing and dispatch</li></ul>
  </Story>
)
export const QualityTrust = () => (
  <Story title="Quality & Trust" intro="Our name is on every pack — so we take it seriously." image="/images/mustard-flowers.jpg">
    <p>From the farm to the final packing, we keep close control of every stage so that what reaches your kitchen is something we would serve our own family.</p>
    <h2>Our commitments</h2>
    <ul><li>Honest labelling and fair pricing</li><li>Own farms and gaushala for traceable sourcing</li><li>Careful, hygienic packing</li><li>Responsive customer support</li></ul>
  </Story>
)
export const OurStory = () => (
  <Story title="Our Story" intro="Khet Se Ghar Tak, Bharose Ke Saath." image="/images/hero-mustard.jpg">
    <p>PRADHANJI Agro Products grew out of a simple belief: the food on your table should come from a source you can trust. Starting from our own farms and gaushala, we are building a farm-to-home brand for Indian families.</p>
    <p>Our flagship product is pure mustard oil, and we are expanding into potato and traditional cow and buffalo ghee — with more farm-fresh products to come.</p>
  </Story>
)

// ---------------------------------------------------------------- Contact + enquiry
function EnquiryForm({ kind }: { kind: 'contact' | 'business' }) {
  const [state, setState] = useState<'idle' | 'busy' | 'ok'>('idle')
  const [error, setError] = useState('')
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>
    setState('busy')
    setError('')
    const { error: err } = await supabase.from('enquiries').insert({ kind, name: f.name, phone: f.phone, email: f.email, company: f.company ?? null, message: f.message })
    if (err) { setError(err.message); setState('idle') } else { setState('ok'); form.reset() }
  }
  if (state === 'ok') return <Notice kind="ok">Thank you! We have received your message and will get back to you soon.</Notice>
  return (
    <form onSubmit={submit} className="bg-white border border-line p-6 grid gap-4">
      <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required className="field" /></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" required className="field" /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" className="field" /></div>
      </div>
      {kind === 'business' && <div><label className="label" htmlFor="company">Business / firm name</label><input id="company" name="company" className="field" /></div>}
      <div><label className="label" htmlFor="message">{kind === 'business' ? 'Tell us about your requirement' : 'Message'}</label><textarea id="message" name="message" required rows={5} className="field" /></div>
      {error && <Notice>{error}</Notice>}
      <button className="btn btn-primary" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Send'}</button>
    </form>
  )
}

export const Contact = () => (
  <>
    <PageHero title="Contact Us" intro="We'd love to hear from you." />
    <div className="container-x py-14 grid md:grid-cols-2 gap-10">
      <div className="space-y-4">
        <p className="flex gap-3"><Phone className="text-gold shrink-0 mt-1" size={20} />{CONTACT.phone}</p>
        <p className="flex gap-3"><Mail className="text-gold shrink-0 mt-1" size={20} />{CONTACT.email}</p>
        <p className="flex gap-3"><MapPin className="text-gold shrink-0 mt-1" size={20} />{CONTACT.address}</p>
        <a className="btn btn-outline" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer"><MessageCircle size={18} />Chat on WhatsApp</a>
      </div>
      <EnquiryForm kind="contact" />
    </div>
  </>
)

export const BusinessEnquiry = () => (
  <>
    <PageHero title="Business / Distributor Enquiry" intro="Interested in bulk orders, retail or distribution? Tell us more." />
    <div className="container-x py-14 max-w-2xl"><EnquiryForm kind="business" /></div>
  </>
)

// ---------------------------------------------------------------- FAQ
const FAQS: [string, string][] = [
  ['Do you deliver across India?', 'Yes, we deliver to all states and union territories across India.'],
  ['How much is shipping?', 'Shipping is charged additionally and is shown on each product and at checkout before you place your order.'],
  ['What payment methods are available?', 'Currently Cash on Delivery. Online payment options will be added soon.'],
  ['How long does delivery take?', 'Delivery typically takes a few working days depending on your location. You can follow your order status in Order History.'],
  ['What if my product arrives damaged?', 'Please contact us within 48 hours with a photo and we will make it right. See our Returns & Refunds policy.'],
  ['Is your ghee made from cow or buffalo milk?', 'We offer both — Desi Cow Ghee and Buffalo Ghee, each listed separately.'],
]
export const FAQ = () => (
  <>
    <PageHero title="Frequently Asked Questions" />
    <div className="container-x py-14 max-w-3xl space-y-3">
      {FAQS.map(([q, a]) => (
        <details key={q} className="bg-white border border-line p-5 group">
          <summary className="cursor-pointer font-serif text-2xl text-forest list-none flex justify-between gap-4">{q}<span className="text-gold group-open:rotate-45 transition-transform">+</span></summary>
          <p className="mt-3">{a}</p>
        </details>
      ))}
    </div>
  </>
)

// ---------------------------------------------------------------- Policies (draft text — have these reviewed)
const policy = (title: string, body: ReactNode) => () => (
  <>
    <PageHero title={title} />
    <Prose>
      <p className="text-sm italic">Draft policy text — please review with your legal/business advisor before launch.</p>
      {body}
    </Prose>
  </>
)

export const ShippingPolicy = policy('Shipping Policy', <>
  <p>We deliver across India. Shipping charges are additional to the product price, are displayed on the product page and at checkout, and depend on the product and pack size.</p>
  <h2>Dispatch & delivery</h2>
  <p>Orders are confirmed by phone/message and dispatched in the following working days. Delivery time depends on your location and courier partner.</p>
</>)
export const ReturnsPolicy = policy('Returns & Refund Policy', <>
  <p>Because our products are edible, we cannot accept returns once a pack has been opened.</p>
  <h2>Damaged or wrong products</h2>
  <p>If your order arrives damaged, leaking or incorrect, contact us within 48 hours of delivery with photographs and we will arrange a replacement or refund.</p>
</>)
export const PrivacyPolicy = policy('Privacy Policy', <>
  <p>We collect only the information needed to process your order and support you: name, phone, email and delivery address.</p>
  <p>We do not sell your personal data. It is stored securely with our service providers and used only to fulfil orders and respond to your enquiries.</p>
</>)
export const Terms = policy('Terms & Conditions', <>
  <p>By using this website and placing an order you agree to these terms. Prices and availability may change without notice. Orders are subject to confirmation by PRADHANJI Agro Products.</p>
  <p>Product images are for illustration; actual packaging may vary.</p>
</>)
