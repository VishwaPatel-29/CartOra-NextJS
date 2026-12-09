-- 003_create_security_policies.sql
-- Grants and Row Level Security (RLS) configuration for Supabase.
-- Privileged Next.js server routes use SUPABASE_SERVICE_ROLE_KEY (service_role)
-- and enforce Auth.js session & role checks on the server.

-- Schema & privilege grants
grant usage on schema public to postgres, anon, authenticated, service_role;

grant all privileges on all tables in schema public to postgres, service_role;
grant all privileges on all sequences in schema public to postgres, service_role;
grant execute on all functions in schema public to postgres, service_role;

alter default privileges in schema public
  grant all on tables to postgres, service_role;
alter default privileges in schema public
  grant all on sequences to postgres, service_role;
alter default privileges in schema public
  grant execute on functions to postgres, service_role;

grant select on public.products to anon, authenticated;
grant select on public.reviews to anon, authenticated;

-- Enable RLS across all application tables
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.revenue_entries enable row level security;

-- Explicit full access policies for service_role
drop policy if exists "Service role full access profiles" on public.profiles;
create policy "Service role full access profiles" on public.profiles for all to service_role using (true) with check (true);

drop policy if exists "Service role full access products" on public.products;
create policy "Service role full access products" on public.products for all to service_role using (true) with check (true);

drop policy if exists "Service role full access carts" on public.carts;
create policy "Service role full access carts" on public.carts for all to service_role using (true) with check (true);

drop policy if exists "Service role full access cart_items" on public.cart_items;
create policy "Service role full access cart_items" on public.cart_items for all to service_role using (true) with check (true);

drop policy if exists "Service role full access orders" on public.orders;
create policy "Service role full access orders" on public.orders for all to service_role using (true) with check (true);

drop policy if exists "Service role full access order_items" on public.order_items;
create policy "Service role full access order_items" on public.order_items for all to service_role using (true) with check (true);

drop policy if exists "Service role full access reviews" on public.reviews;
create policy "Service role full access reviews" on public.reviews for all to service_role using (true) with check (true);

drop policy if exists "Service role full access wishlists" on public.wishlists;
create policy "Service role full access wishlists" on public.wishlists for all to service_role using (true) with check (true);

drop policy if exists "Service role full access wishlist_items" on public.wishlist_items;
create policy "Service role full access wishlist_items" on public.wishlist_items for all to service_role using (true) with check (true);

drop policy if exists "Service role full access revenue_entries" on public.revenue_entries;
create policy "Service role full access revenue_entries" on public.revenue_entries for all to service_role using (true) with check (true);

-- Public read access for active products and reviews
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Public can view reviews" on public.reviews;
create policy "Public can view reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (true);
