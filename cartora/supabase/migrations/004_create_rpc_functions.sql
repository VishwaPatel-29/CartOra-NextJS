-- 004_create_rpc_functions.sql
-- Atomic PostgreSQL RPC functions for order placement, status transitions, revenue ledger, and rating recalculation.

-- 1. Atomic COD Order Placement
create or replace function public.create_cod_order(
  p_user_id uuid,
  p_shipping_address jsonb,
  p_order_number text
)
returns uuid
language plpgsql
security definer 
as $$
declare
  v_cart_id uuid;
  v_item record;
  v_subtotal numeric(12,2) := 0;
  v_shipping_fee numeric(12,2) := 0;
  v_total numeric(12,2) := 0;
  v_order_id uuid;
  v_item_count integer := 0;
  v_history jsonb;
begin
  select id into v_cart_id
  from public.carts
  where user_id = p_user_id
  for update;

  if v_cart_id is null then
    raise exception 'CART_EMPTY';
  end if;

  -- Lock products & validate stock before creating order
  for v_item in
    select
      ci.id as cart_item_id,
      ci.product_id,
      ci.variant,
      ci.quantity,
      p.name as product_name,
      p.images as product_images,
      p.price as product_price,
      p.stock as product_stock,
      p.is_active as product_active
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    where ci.cart_id = v_cart_id
    for update of p
  loop
    v_item_count := v_item_count + 1;

    if not v_item.product_active then
      raise exception 'PRODUCT_NOT_FOUND';
    end if;

    if v_item.product_stock < v_item.quantity then
      raise exception 'INSUFFICIENT_STOCK';
    end if;

    v_subtotal := v_subtotal + (v_item.product_price * v_item.quantity);
  end loop;

  if v_item_count = 0 then
    raise exception 'CART_EMPTY';
  end if;

  if v_subtotal >= 999 then
    v_shipping_fee := 0;
  else
    v_shipping_fee := 49;
  end if;

  v_total := v_subtotal + v_shipping_fee;

  v_history := jsonb_build_array(
    jsonb_build_object(
      'status', 'PENDING',
      'note', 'Order placed via Cash on Delivery',
      'changedBy', p_user_id::text,
      'role', 'USER',
      'changedAt', now()
    )
  );

  insert into public.orders (
    order_number,
    user_id,
    subtotal,
    shipping_fee,
    total_amount,
    shipping_address,
    payment_method,
    payment_status,
    status,
    status_history
  ) values (
    p_order_number,
    p_user_id,
    v_subtotal,
    v_shipping_fee,
    v_total,
    p_shipping_address,
    'COD',
    'PENDING',
    'PENDING',
    v_history
  )
  returning id into v_order_id;

  -- Insert order item snapshots and deduct product stock
  for v_item in
    select
      ci.product_id,
      ci.variant,
      ci.quantity,
      p.name as product_name,
      coalesce(p.images[1], '') as product_image,
      p.price as product_price
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    where ci.cart_id = v_cart_id
  loop
    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      product_image,
      variant,
      price,
      quantity,
      subtotal
    ) values (
      v_order_id,
      v_item.product_id,
      v_item.product_name,
      v_item.product_image,
      v_item.variant,
      v_item.product_price,
      v_item.quantity,
      v_item.product_price * v_item.quantity
    );

    update public.products
    set stock = stock - v_item.quantity
    where id = v_item.product_id;
  end loop;

  -- Clear user's cart
  delete from public.cart_items where cart_id = v_cart_id;

  return v_order_id;
end;
$$;

-- 2. Atomic Order Status Transition, Stock Restoration & Revenue Ledger
create or replace function public.transition_order_status(
  p_order_id uuid,
  p_new_status text,
  p_actor_id uuid,
  p_actor_role text,
  p_note text default ''
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_order record;
  v_is_admin boolean;
  v_clean_note text;
  v_days numeric;
  v_item record;
  v_history_entry jsonb;
begin
  v_is_admin := (p_actor_role = 'ADMIN');
  v_clean_note := btrim(coalesce(p_note, ''));

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if not v_is_admin and v_order.user_id <> p_actor_id then
    raise exception 'FORBIDDEN';
  end if;

  -- Validate allowed status transitions
  if v_order.status = 'PENDING' then
    if p_new_status not in ('CONFIRMED', 'REJECTED', 'CANCELLED') then
      raise exception 'INVALID_STATUS_CHANGE';
    end if;
    if not v_is_admin and p_new_status <> 'CANCELLED' then
      raise exception 'FORBIDDEN';
    end if;
  elsif v_order.status = 'CONFIRMED' then
    if p_new_status not in ('SHIPPED', 'REJECTED', 'CANCELLED') then
      raise exception 'INVALID_STATUS_CHANGE';
    end if;
    if not v_is_admin and p_new_status <> 'CANCELLED' then
      raise exception 'FORBIDDEN';
    end if;
  elsif v_order.status = 'SHIPPED' then
    if p_new_status <> 'DELIVERED' then
      raise exception 'INVALID_STATUS_CHANGE';
    end if;
    if not v_is_admin then
      raise exception 'FORBIDDEN';
    end if;
  elsif v_order.status = 'DELIVERED' then
    if p_new_status <> 'RETURN_REQUESTED' then
      raise exception 'INVALID_STATUS_CHANGE';
    end if;
    if v_is_admin then
      raise exception 'INVALID_STATUS_CHANGE';
    end if;
    if v_order.delivered_at is null then
      raise exception 'DELIVERY_DATE_MISSING';
    end if;
    v_days := extract(epoch from (now() - v_order.delivered_at)) / 86400.0;
    if v_days > 7 then
      raise exception 'RETURN_PERIOD_EXPIRED';
    end if;
  elsif v_order.status = 'RETURN_REQUESTED' then
    if p_new_status not in ('RETURNED', 'RETURN_REJECTED') then
      raise exception 'INVALID_STATUS_CHANGE';
    end if;
    if not v_is_admin then
      raise exception 'FORBIDDEN';
    end if;
  else
    raise exception 'INVALID_STATUS_CHANGE';
  end if;

  -- Require reason for cancellation, rejection, and return actions
  if p_new_status in ('CANCELLED', 'REJECTED', 'RETURN_REQUESTED', 'RETURNED', 'RETURN_REJECTED')
     and v_clean_note = '' then
    raise exception 'REASON_REQUIRED';
  end if;

  -- Restore stock once when cancelled, rejected, or returned
  if p_new_status in ('CANCELLED', 'REJECTED', 'RETURNED') and not v_order.stock_restored then
    for v_item in
      select product_id, quantity
      from public.order_items
      where order_id = v_order.id
    loop
      update public.products
      set stock = stock + v_item.quantity
      where id = v_item.product_id;
    end loop;

    update public.orders
    set stock_restored = true
    where id = v_order.id;
  end if;

  -- Record SALE ledger entry on DELIVERED
  if p_new_status = 'DELIVERED' then
    insert into public.revenue_entries (order_id, type, amount, description)
    values (
      v_order.id,
      'SALE',
      abs(v_order.total_amount),
      'Order ' || v_order.order_number || ' delivered'
    )
    on conflict (order_id, type) do nothing;

    update public.orders
    set delivered_at = now(),
        payment_status = 'PAID'
    where id = v_order.id;
  end if;

  -- Record negative REFUND ledger entry on RETURNED
  if p_new_status = 'RETURNED' then
    insert into public.revenue_entries (order_id, type, amount, description)
    values (
      v_order.id,
      'REFUND',
      -abs(v_order.total_amount),
      'Order ' || v_order.order_number || ' returned'
    )
    on conflict (order_id, type) do nothing;
  end if;

  v_history_entry := jsonb_build_object(
    'status', p_new_status,
    'note', case when v_clean_note <> '' then v_clean_note else 'Status updated to ' || replace(p_new_status, '_', ' ') end,
    'changedBy', p_actor_id::text,
    'role', case when v_is_admin then 'ADMIN' else 'USER' end,
    'changedAt', now()
  );

  update public.orders
  set status = p_new_status,
      status_history = coalesce(status_history, '[]'::jsonb) || jsonb_build_array(v_history_entry)
  where id = v_order.id;

  return v_order.id;
end;
$$;

-- 3. Product Rating Recalculation Helper
create or replace function public.recalculate_product_rating(p_product_id uuid)
returns void
language plpgsql
security definer
as $$
declare
  v_avg numeric(3,2);
  v_cnt integer;
begin
  select
    coalesce(round(avg(rating)::numeric, 1), 0),
    count(*)::integer
  into v_avg, v_cnt
  from public.reviews
  where product_id = p_product_id;

  update public.products
  set average_rating = v_avg,
      num_reviews = v_cnt
  where id = p_product_id;
end;
$$;
