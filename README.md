# PRADHANJI Agro Products — storefront (React + Vite + Supabase)

## Run
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase URL + publishable key.
3. In Supabase → SQL Editor, run `supabase/schema.sql` (tables, security rules, image bucket, sample products).
4. `npm run dev`
5. Open `/login`, create an account, then run the "make yourself admin" SQL at the bottom of `schema.sql`.
6. Manage everything at `/admin` (products, prices, shipping, stock, images, orders, enquiries).

## Deploy
`npm run build` → host `dist/` on Vercel/Netlify (SPA rewrite included for Vercel). Set the two `VITE_` env vars there.
Never put the database password or a service-role key in this project.
