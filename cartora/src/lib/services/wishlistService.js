import { getSupabaseAdmin, isValidUuid } from "@/lib/supabase";
import { mapProduct } from "@/lib/mappers";

async function getOrCreateWishlist(userId) {
  const supabase = getSupabaseAdmin();

  const { data: existing, error: fetchError } = await supabase
    .from("wishlists")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError) throw new Error(fetchError.message);
  if (existing) return existing;

  const { data: created, error: createError } = await supabase
    .from("wishlists")
    .insert({ user_id: userId })
    .select("*")
    .single();

  if (createError) throw new Error(createError.message);
  return created;
}

export async function getWishlist(userId) {
  const supabase = getSupabaseAdmin();
  const wishlistRow = await getOrCreateWishlist(userId);

  const { data: itemRows, error: itemsError } = await supabase
    .from("wishlist_items")
    .select("id, product_id, created_at, products(*)")
    .eq("wishlist_id", wishlistRow.id)
    .order("created_at", { ascending: false });

  if (itemsError) throw new Error(itemsError.message);

  const staleIds = [];
  const activeProducts = [];

  for (const row of itemRows || []) {
    const prod = row.products;
    if (!prod || !prod.is_active) {
      staleIds.push(row.id);
      continue;
    }
    activeProducts.push(mapProduct(prod));
  }

  if (staleIds.length > 0) {
    await supabase.from("wishlist_items").delete().in("id", staleIds);
  }

  return {
    _id: wishlistRow.id,
    id: wishlistRow.id,
    user: userId,
    products: activeProducts,
    createdAt: wishlistRow.created_at,
  };
}

export async function updateWishlist(userId, productId, action) {
  if (!isValidUuid(productId)) {
    throw new Error("INVALID_PRODUCT_ID");
  }

  const supabase = getSupabaseAdmin();
  const wishlistRow = await getOrCreateWishlist(userId);

  if (action === "add") {
    const { data: product, error: prodError } = await supabase
      .from("products")
      .select("id, is_active")
      .eq("id", productId)
      .eq("is_active", true)
      .maybeSingle();

    if (prodError) throw new Error(prodError.message);
    if (!product) throw new Error("PRODUCT_NOT_FOUND");

    const { error: upsertError } = await supabase
      .from("wishlist_items")
      .upsert(
        { wishlist_id: wishlistRow.id, product_id: productId },
        { onConflict: "wishlist_id,product_id", ignoreDuplicates: true }
      );

    if (upsertError) throw new Error(upsertError.message);
  } else {
    const { error: deleteError } = await supabase
      .from("wishlist_items")
      .delete()
      .eq("wishlist_id", wishlistRow.id)
      .eq("product_id", productId);

    if (deleteError) throw new Error(deleteError.message);
  }

  return await getWishlist(userId);
}
