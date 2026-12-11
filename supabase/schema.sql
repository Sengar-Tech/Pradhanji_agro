-- PRADHANJI AGRO PRODUCTS — Supabase schema
-- Run this whole file once in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- It is safe to re-run (uses IF NOT EXISTS / OR REPLACE where possible).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- ---------------------------------------------------------------- catalogue
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null default 'general',   -- e.g. edible-oils, ghee, farm-produce
  short_description text default '',
  description text default '',
  image_url text default '',
  gallery text[] not null default '{}',
  is_active boolean not null default true,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,                         -- "1 Litre", "5 kg" ...
  price numeric(10,2) not null check (price >= 0),
  mrp numeric(10,2),                           -- optional strike-through price
  shipping_fee numeric(10,2) not null default 0 check (shipping_fee >= 0),
  stock int not null default 100 check (stock >= 0),
  is_active boolean not null default true,
  sort_order int not null default 0
);
create index if not exists product_variants_product_idx on public.product_variants(product_id);

-- ---------------------------------------------------------------- orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no bigint generated always as identity,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text,
  address_line text not null,
  city text not null,
  state text not null,
  pincode text not null,
  notes text,
  subtotal numeric(10,2) not null,
  shipping numeric(10,2) not null,
  total numeric(10,2) not null,
  payment_method text not null default 'COD',
  status text not null default 'placed'
    check (status in ('placed','confirmed','packed','shipped','delivered','cancelled')),
  tracking_info text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_label text not null,
  unit_price numeric(10,2) not null,
  shipping_fee numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'contact',        -- contact | business
  name text not null,
  phone text,
  email text,
  company text,
  message text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- RLS
alter table public.profiles         enable row level security;
alter table public.products         enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.enquiries        enable row level security;

-- profiles
drop policy if exists "profile self read"   on public.profiles;
drop policy if exists "profile self update" on public.profiles;
create policy "profile self read" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
-- users may edit their own name/phone but can never flip is_admin (enforced by trigger below)
create policy "profile self update" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.protect_is_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.is_admin is distinct from old.is_admin and not public.is_admin() then
    -- allow changes from the SQL editor / service role (auth.uid() is null there)
    if auth.uid() is not null then
      raise exception 'not allowed to change admin flag';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists protect_is_admin_trg on public.profiles;
create trigger protect_is_admin_trg before update on public.profiles
  for each row execute function public.protect_is_admin();

-- products & variants: public read of active items, admins do everything
drop policy if exists "products public read" on public.products;
drop policy if exists "products admin all"   on public.products;
create policy "products public read" on public.products for select
  using (is_active or public.is_admin());
create policy "products admin all" on public.products for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "variants public read" on public.product_variants;
drop policy if exists "variants admin all"   on public.product_variants;
create policy "variants public read" on public.product_variants for select
  using (is_active or public.is_admin());
create policy "variants admin all" on public.product_variants for all
  using (public.is_admin()) with check (public.is_admin());

-- orders: customers see their own, admins see/update all. Inserts go through place_order().
drop policy if exists "orders own read"    on public.orders;
drop policy if exists "orders admin write" on public.orders;
create policy "orders own read" on public.orders for select
  using (user_id = auth.uid() or public.is_admin());
create policy "orders admin write" on public.orders for update
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_items own read" on public.order_items;
create policy "order_items own read" on public.order_items for select
  using (public.is_admin() or exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- enquiries: anyone can submit, only admins read
drop policy if exists "enquiries insert" on public.enquiries;
drop policy if exists "enquiries admin read" on public.enquiries;
drop policy if exists "enquiries admin delete" on public.enquiries;
create policy "enquiries insert" on public.enquiries for insert
  with check (length(message) between 1 and 4000);
create policy "enquiries admin read" on public.enquiries for select using (public.is_admin());
create policy "enquiries admin delete" on public.enquiries for delete using (public.is_admin());

-- ---------------------------------------------------------------- place_order()
-- Prices and shipping are always read from the database, never trusted from the browser.
create or replace function public.place_order(p_customer jsonb, p_items jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid;
  v_order_no bigint;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2) := 0;
  r record;
  v_variant record;
begin
  if jsonb_array_length(p_items) = 0 then raise exception 'Cart is empty'; end if;

  insert into public.orders (user_id, customer_name, phone, email, address_line, city, state, pincode,
                             notes, subtotal, shipping, total)
  values (auth.uid(),
          trim(p_customer->>'name'), trim(p_customer->>'phone'), nullif(trim(p_customer->>'email'), ''),
          trim(p_customer->>'address'), trim(p_customer->>'city'), trim(p_customer->>'state'),
          trim(p_customer->>'pincode'), nullif(trim(p_customer->>'notes'), ''), 0, 0, 0)
  returning id, order_no into v_order_id, v_order_no;

  for r in select (e->>'variant_id')::uuid as variant_id, (e->>'quantity')::int as qty
           from jsonb_array_elements(p_items) e loop
    if r.qty < 1 or r.qty > 50 then raise exception 'Invalid quantity'; end if;
    select v.*, p.name as product_name into v_variant
      from public.product_variants v join public.products p on p.id = v.product_id
      where v.id = r.variant_id and v.is_active and p.is_active;
    if not found then raise exception 'Product no longer available'; end if;
    if v_variant.stock < r.qty then
      raise exception '% (%) is out of stock', v_variant.product_name, v_variant.label;
    end if;

    insert into public.order_items (order_id, product_id, variant_id, product_name, variant_label,
                                    unit_price, shipping_fee, quantity)
    values (v_order_id, v_variant.product_id, v_variant.id, v_variant.product_name, v_variant.label,
            v_variant.price, v_variant.shipping_fee, r.qty);

    update public.product_variants set stock = stock - r.qty where id = v_variant.id;
    v_subtotal := v_subtotal + v_variant.price * r.qty;
    v_shipping := v_shipping + v_variant.shipping_fee * r.qty;
  end loop;

  update public.orders set subtotal = v_subtotal, shipping = v_shipping, total = v_subtotal + v_shipping
   where id = v_order_id;

  return jsonb_build_object('order_id', v_order_id, 'order_no', v_order_no,
                            'total', v_subtotal + v_shipping);
end $$;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------- image storage
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product images public read" on storage.objects;
drop policy if exists "product images admin write" on storage.objects;
drop policy if exists "product images admin update" on storage.objects;
drop policy if exists "product images admin delete" on storage.objects;
create policy "product images public read" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "product images admin write" on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin update" on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin delete" on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- ---------------------------------------------------------------- SAMPLE products
-- Prices/descriptions below are placeholders — edit them from the Admin panel.
insert into public.products (slug, name, category, short_description, description, image_url, is_featured, sort_order)
values
 ('mustard-oil', 'Kachi Ghani Mustard Oil', 'edible-oils',
  'Pungent, golden mustard oil from our own farms.',
  'Cold-pressed in the traditional kachi ghani style from carefully selected mustard seeds grown on our own farms. Rich aroma, authentic taste — ideal for cooking, pickling and massage.',
  '/images/mustard-oil.jpg', true, 1),
 ('potato', 'Farm Fresh Potato', 'farm-produce',
  'Fresh potatoes straight from our fields.',
  'Hand-sorted, farm-fresh potatoes grown on our own land. Ideal for everyday cooking — firm, clean and full of flavour.',
  '/images/potato.jpg', false, 2),
 ('cow-ghee', 'Desi Cow Ghee', 'ghee',
  'Aromatic ghee made from our gaushala''s cow milk.',
  'Slow-cooked traditional ghee made from the milk of cows from our own gaushala. Granular texture, rich aroma and pure taste.',
  '/images/cow.jpg', true, 3),
 ('buffalo-ghee', 'Buffalo Ghee', 'ghee',
  'Rich, creamy buffalo ghee.',
  'Thick, creamy and rich buffalo ghee prepared in small batches. Perfect for rotis, sweets and everyday cooking.',
  '/images/buffalo.jpg', false, 4)
on conflict (slug) do nothing;

insert into public.product_variants (product_id, label, price, mrp, shipping_fee, sort_order)
select p.id, v.label, v.price, v.mrp, v.ship, v.ord
from public.products p
join (values
  ('mustard-oil','1 Litre', 220, 250, 60, 1),
  ('mustard-oil','5 Litre', 1050, 1200, 150, 2),
  ('potato','5 kg', 150, 180, 120, 1),
  ('potato','10 kg', 280, 330, 200, 2),
  ('cow-ghee','500 ml', 650, 720, 70, 1),
  ('cow-ghee','1 Litre', 1250, 1400, 110, 2),
  ('buffalo-ghee','500 ml', 600, 660, 70, 1),
  ('buffalo-ghee','1 Litre', 1150, 1280, 110, 2)
) as v(slug, label, price, mrp, ship, ord) on v.slug = p.slug
where not exists (select 1 from public.product_variants x where x.product_id = p.id and x.label = v.label);

-- ---------------------------------------------------------------- MAKE YOURSELF ADMIN
-- 1) Sign up on the website (/login -> Create account) with your email.
-- 2) Then run this (replace the email) in the SQL editor:
--
--   update public.profiles set is_admin = true
--   where id = (select id from auth.users where email = 'YOUR_EMAIL_HERE');
