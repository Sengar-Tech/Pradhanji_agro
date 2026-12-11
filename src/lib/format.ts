export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export const CONTACT = {
  phone: '+91 00000 00000',
  whatsapp: '910000000000',
  email: 'care@pradhanji.example',
  address: 'PRADHANJI Agro Products, India',
}
