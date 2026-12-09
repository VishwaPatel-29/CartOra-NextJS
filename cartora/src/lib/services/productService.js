import { getSupabaseAdmin } from "@/lib/supabase";
import { mapProduct } from "@/lib/mappers";

function sanitizeSearchTerm(value) {
  return value.replace(/[,()%_\\]/g, " ").trim();
}

export async function queryProducts(filters = {}) {
  const supabase = getSupabaseAdmin();

  let query = supabase.from("products").select("*", { count: "exact" });

  if (!filters.includeInactive) {
    query = query.eq("is_active", true);
  }

  if (
    filters.category &&
    filters.category !== "All" &&
    filters.category !== "All Products"
  ) {
    query = query.ilike("category", filters.category.trim());
  }

  if (filters.subCategory && filters.subCategory.trim()) {
    query = query.ilike("sub_category", filters.subCategory.trim());
  }

  if (filters.brand && filters.brand.trim()) {
    query = query.ilike("brand", filters.brand.trim());
  }

  if (filters.featured === true || filters.featured === "true") {
    query = query.eq("is_featured", true);
  }

  const minPrice =
    filters.minPrice !== undefined && filters.minPrice !== ""
      ? Number(filters.minPrice)
      : null;
  const maxPrice =
    filters.maxPrice !== undefined && filters.maxPrice !== ""
      ? Number(filters.maxPrice)
      : null;

  if (minPrice !== null && !Number.isNaN(minPrice)) {
    query = query.gte("price", minPrice);
  }
  if (maxPrice !== null && !Number.isNaN(maxPrice)) {
    query = query.lte("price", maxPrice);
  }

  if (filters.search && filters.search.trim()) {
    const clean = sanitizeSearchTerm(filters.search);
    if (clean) {
      query = query.or(
        `name.ilike.%${clean}%,description.ilike.%${clean}%,category.ilike.%${clean}%,sub_category.ilike.%${clean}%,brand.ilike.%${clean}%`
      );
    }
  }

  switch (filters.sort) {
    case "price_asc":
      query = query
        .order("price", { ascending: true })
        .order("created_at", { ascending: false });
      break;
    case "price_desc":
      query = query
        .order("price", { ascending: false })
        .order("created_at", { ascending: false });
      break;
    case "rating":
      query = query
        .order("average_rating", { ascending: false })
        .order("num_reviews", { ascending: false })
        .order("created_at", { ascending: false });
      break;
    case "newest":
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  const page = Math.max(1, Number(filters.page) || 1);
  const hasLimit =
    filters.limit !== undefined &&
    filters.limit !== null &&
    filters.limit !== "";
  const limit = hasLimit ? Math.max(0, Number(filters.limit)) : 0;

  if (limit > 0) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);
  }

  const [{ data: rows, error, count }, { data: metaRows, error: metaError }] =
    await Promise.all([
      query,
      supabase
        .from("products")
        .select("category, sub_category, brand")
        .eq("is_active", true),
    ]);

  if (error) throw new Error(error.message);
  if (metaError) throw new Error(metaError.message);

  const total = count ?? (rows ? rows.length : 0);
  const products = (rows || []).map(mapProduct);

  const categorySet = new Set();
  const subCategorySet = new Set();
  const brandSet = new Set();

  for (const row of metaRows || []) {
    if (row.category) categorySet.add(row.category);
    if (row.sub_category) subCategorySet.add(row.sub_category);
    if (row.brand) brandSet.add(row.brand);
  }

  return {
    products,
    pagination: {
      page,
      limit: limit || total || 1,
      total,
      totalPages: limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1,
    },
    filters: {
      categories: Array.from(categorySet).sort(),
      subCategories: Array.from(subCategorySet).sort(),
      brands: Array.from(brandSet).sort(),
    },
  };
}

export async function getProducts(filters = {}) {
  const { products } = await queryProducts(filters);
  return products;
}

export async function getProductById(id) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return mapProduct(data);
}

export async function getRelatedProducts(product, limit = 4) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .eq("category", product.category)
    .neq("id", product._id || product.id)
    .order("average_rating", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data || []).map(mapProduct);
}

export async function getCategorySummary() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("category, images, price")
    .eq("is_active", true);

  if (error) throw new Error(error.message);

  const grouped = new Map();
  for (const row of data || []) {
    const existing = grouped.get(row.category);
    const firstImage = Array.isArray(row.images) ? row.images[0] || "" : "";
    const price = Number(row.price ?? 0);

    if (!existing) {
      grouped.set(row.category, {
        name: row.category,
        count: 1,
        image: firstImage,
        minPrice: price,
      });
    } else {
      existing.count += 1;
      if (!existing.image && firstImage) existing.image = firstImage;
      if (price < existing.minPrice) existing.minPrice = price;
    }
  }

  return Array.from(grouped.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
}

export async function createProduct(data) {
  const supabase = getSupabaseAdmin();
  const payload = {
    name: data.name,
    description: data.description,
    price: data.price,
    category: data.category,
    sub_category: data.subCategory || "",
    brand: data.brand || "Cartora",
    images: data.images || [],
    stock: data.stock ?? 0,
    variants: data.variants || [],
    is_featured: Boolean(data.isFeatured),
    is_active: data.isActive !== false,
  };

  const { data: created, error } = await supabase
    .from("products")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapProduct(created);
}

export async function updateProduct(id, data) {
  const supabase = getSupabaseAdmin();
  const patch = {};

  if (data.name !== undefined) patch.name = data.name;
  if (data.description !== undefined) patch.description = data.description;
  if (data.price !== undefined) patch.price = data.price;
  if (data.category !== undefined) patch.category = data.category;
  if (data.subCategory !== undefined) patch.sub_category = data.subCategory;
  if (data.brand !== undefined) patch.brand = data.brand;
  if (data.images !== undefined) patch.images = data.images;
  if (data.stock !== undefined) patch.stock = data.stock;
  if (data.variants !== undefined) patch.variants = data.variants;
  if (data.isFeatured !== undefined) patch.is_featured = data.isFeatured;
  if (data.isActive !== undefined) patch.is_active = data.isActive;

  const { data: updated, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return mapProduct(updated);
}

export async function deleteProduct(id) {
  const supabase = getSupabaseAdmin();
  const { data: updated, error } = await supabase
    .from("products")
    .update({ is_active: false })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return mapProduct(updated);
}
