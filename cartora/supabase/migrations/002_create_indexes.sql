-- 002_create_indexes.sql
-- Indexes for fast catalog search, order lookups, reviews, and revenue aggregation

create index if not exists idx_profiles_email on public.profiles (email);
create index if not exists idx_profiles_role on public.profiles (role);

create index if not exists idx_products_active_cat_price
  on public.products (is_active, category, price);
create index if not exists idx_products_active_created
  on public.products (is_active, created_at desc);
create index if not exists idx_products_active_rating
  on public.products (is_active, average_rating desc);
create index if not exists idx_products_brand
  on public.products (brand);

create index if not exists idx_cart_items_cart on public.cart_items (cart_id);
create index if not exists idx_cart_items_product on public.cart_items (product_id);

create index if not exists idx_orders_user_created
  on public.orders (user_id, created_at desc);
create index if not exists idx_orders_status_created
  on public.orders (status, created_at desc);
create index if not exists idx_orders_number
  on public.orders (order_number);

create index if not exists idx_order_items_order on public.order_items (order_id);
create index if not exists idx_order_items_product on public.order_items (product_id);

create index if not exists idx_reviews_product_created
  on public.reviews (product_id, created_at desc);
create index if not exists idx_reviews_user on public.reviews (user_id);

create index if not exists idx_wishlist_items_wishlist on public.wishlist_items (wishlist_id);
create index if not exists idx_wishlist_items_product on public.wishlist_items (product_id);

create index if not exists idx_revenue_entries_created
  on public.revenue_entries (created_at desc);
create index if not exists idx_revenue_entries_order
  on public.revenue_entries (order_id);
