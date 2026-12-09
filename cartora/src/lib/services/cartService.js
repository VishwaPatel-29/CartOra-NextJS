import { getSupabaseAdmin, isValidUuid } from "@/lib/supabase";
import { mapCart } from "@/lib/mappers";

async function getOrCreateCart(userId) {
  const supabase = getSupabaseAdmin();

  const { data: existing, error: fetchError } = await supabase
    .from("carts")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError) throw new Error(fetchError.message);
  if (existing) return existing;

  const { data: created, error: createError } = await supabase
    .from("carts")
    .insert({ user_id: userId })
    .select("*")
    .single();

  if (createError) throw new Error(createError.message);
  return created;
}

export async function getCart(userId) {
  const supabase = getSupabaseAdmin();
  const cartRow = await getOrCreateCart(userId);

  const { data: itemRows, error: itemsError } = await supabase
    .from("cart_items")
    .select("id, cart_id, product_id, variant, quantity, created_at, products(*)")
    .eq("cart_id", cartRow.id)
    .order("created_at", { ascending: true });

  if (itemsError) throw new Error(itemsError.message);

  const validItems = [];
  const staleIds = [];

  for (const row of itemRows || []) {
    const prod = row.products;
    if (!prod || !prod.is_active || prod.stock < 1) {
      staleIds.push(row.id);
      continue;
    }
    const clampedQty = Math.min(row.quantity, prod.stock);
    if (clampedQty !== row.quantity) {
      await supabase
        .from("cart_items")
        .update({ quantity: clampedQty })
        .eq("id", row.id);
      row.quantity = clampedQty;
    }
    validItems.push(row);
  }

  if (staleIds.length > 0) {
    await supabase.from("cart_items").delete().in("id", staleIds);
  }

  return mapCart(cartRow, validItems);
}

export async function updateCart(userId, items) {
  const supabase = getSupabaseAdmin();
  const cartRow = await getOrCreateCart(userId);

  const mergedMap = new Map();

  for (const rawItem of items) {
    const productId = (
      rawItem.product ||
      rawItem.productId ||
      rawItem._id ||
      ""
    )
      .toString()
      .trim();
    const variant = (rawItem.variant || "").toString().trim();
    const quantity = Number(rawItem.quantity);

    if (!isValidUuid(productId)) {
      throw new Error("PRODUCT_NOT_FOUND");
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("INVALID_QUANTITY");
    }

    const key = `${productId}::${variant}`;
    mergedMap.set(key, {
      productId,
      variant,
      quantity: (mergedMap.get(key)?.quantity || 0) + quantity,
    });
  }

  const productIds = Array.from(
    new Set(Array.from(mergedMap.values()).map((entry) => entry.productId))
  );

  let productMap = new Map();
  if (productIds.length > 0) {
    const { data: products, error: prodError } = await supabase
      .from("products")
      .select("id, stock, is_active")
      .in("id", productIds);

    if (prodError) throw new Error(prodError.message);
    productMap = new Map((products || []).map((p) => [p.id, p]));
  }

  const rowsToInsert = [];
  for (const entry of mergedMap.values()) {
    const product = productMap.get(entry.productId);
    if (!product || !product.is_active) {
      throw new Error("PRODUCT_NOT_FOUND");
    }
    if (product.stock < 1 || entry.quantity > product.stock) {
      throw new Error("INVALID_QUANTITY");
    }

    rowsToInsert.push({
      cart_id: cartRow.id,
      product_id: entry.productId,
      variant: entry.variant,
      quantity: entry.quantity,
    });
  }

  const { error: deleteError } = await supabase
    .from("cart_items")
    .delete()
    .eq("cart_id", cartRow.id);

  if (deleteError) throw new Error(deleteError.message);

  if (rowsToInsert.length > 0) {
    const { error: insertError } = await supabase
      .from("cart_items")
      .insert(rowsToInsert);

    if (insertError) throw new Error(insertError.message);
  }

  return await getCart(userId);
}

export async function mergeCart(userId, localItems = []) {
  const supabase = getSupabaseAdmin();
  const cartRow = await getOrCreateCart(userId);

  const { data: existingRows, error: existingError } = await supabase
    .from("cart_items")
    .select("product_id, variant, quantity, products(id, stock, is_active)")
    .eq("cart_id", cartRow.id);

  if (existingError) throw new Error(existingError.message);

  const mergedMap = new Map();

  for (const item of existingRows || []) {
    const prod = item.products;
    if (!prod || !prod.is_active || prod.stock < 1) continue;
    const variant = (item.variant || "").trim();
    const key = `${prod.id}::${variant}`;
    mergedMap.set(key, {
      productId: prod.id,
      variant,
      quantity: Math.min(
        prod.stock,
        (mergedMap.get(key)?.quantity || 0) + item.quantity
      ),
      maxStock: prod.stock,
    });
  }

  const localProductIds = Array.from(
    new Set(
      localItems
        .map((raw) =>
          (raw.product || raw.productId || raw._id || "").toString().trim()
        )
        .filter((id) => isValidUuid(id))
    )
  );

  let localProdMap = new Map();
  if (localProductIds.length > 0) {
    const { data: prods, error: prodError } = await supabase
      .from("products")
      .select("id, stock, is_active")
      .in("id", localProductIds)
      .eq("is_active", true);

    if (prodError) throw new Error(prodError.message);
    localProdMap = new Map((prods || []).map((p) => [p.id, p]));
  }

  for (const rawItem of localItems) {
    const productId = (
      rawItem.product ||
      rawItem.productId ||
      rawItem._id ||
      ""
    )
      .toString()
      .trim();
    if (!isValidUuid(productId)) continue;

    const variant = (rawItem.variant || "").toString().trim();
    const quantity = Math.max(1, Math.floor(Number(rawItem.quantity) || 1));
    const key = `${productId}::${variant}`;

    const existing = mergedMap.get(key);
    if (existing) {
      existing.quantity = Math.min(
        existing.maxStock,
        existing.quantity + quantity
      );
    } else {
      const prod = localProdMap.get(productId);
      if (!prod || !prod.is_active || prod.stock < 1) continue;
      mergedMap.set(key, {
        productId,
        variant,
        quantity: Math.min(prod.stock, quantity),
        maxStock: prod.stock,
      });
    }
  }

  const finalRows = Array.from(mergedMap.values()).map((entry) => ({
    cart_id: cartRow.id,
    product_id: entry.productId,
    variant: entry.variant,
    quantity: Math.max(1, Math.min(entry.maxStock, entry.quantity)),
  }));

  const { error: deleteError } = await supabase
    .from("cart_items")
    .delete()
    .eq("cart_id", cartRow.id);

  if (deleteError) throw new Error(deleteError.message);

  if (finalRows.length > 0) {
    const { error: insertError } = await supabase
      .from("cart_items")
      .insert(finalRows);

    if (insertError) throw new Error(insertError.message);
  }

  return await getCart(userId);
}
