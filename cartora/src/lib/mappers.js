export function mapProduct(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    description: row.description || "",
    price: Number(row.price ?? 0),
    category: row.category,
    subCategory: row.sub_category || "",
    brand: row.brand || "Cartora",
    images: Array.isArray(row.images) ? row.images : [],
    stock: Number(row.stock ?? 0),
    variants: Array.isArray(row.variants) ? row.variants : [],
    isFeatured: Boolean(row.is_featured),
    averageRating: Number(row.average_rating ?? 0),
    numReviews: Number(row.num_reviews ?? 0),
    isActive: row.is_active !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCart(cartRow, itemRows = []) {
  if (!cartRow) return { items: [] };
  return {
    _id: cartRow.id,
    id: cartRow.id,
    user: cartRow.user_id,
    items: itemRows
      .filter((entry) => entry.products)
      .map((entry) => ({
        _id: entry.id,
        product: mapProduct(entry.products),
        variant: entry.variant || "",
        quantity: Number(entry.quantity ?? 1),
      })),
    createdAt: cartRow.created_at,
    updatedAt: cartRow.updated_at,
  };
}

export function mapOrder(orderRow, itemRows = [], userRow = null) {
  if (!orderRow) return null;
  return {
    _id: orderRow.id,
    id: orderRow.id,
    orderNumber: orderRow.order_number,
    user: userRow
      ? {
          _id: userRow.id,
          id: userRow.id,
          name: userRow.name,
          email: userRow.email,
        }
      : orderRow.user_id,
    items: itemRows.map((item) => ({
      product: item.product_id,
      name: item.product_name,
      image: item.product_image || "",
      variant: item.variant || "",
      price: Number(item.price ?? 0),
      quantity: Number(item.quantity ?? 1),
      subtotal: Number(item.subtotal ?? 0),
    })),
    subtotal: Number(orderRow.subtotal ?? 0),
    shippingFee: Number(orderRow.shipping_fee ?? 0),
    totalAmount: Number(orderRow.total_amount ?? 0),
    shippingAddress: orderRow.shipping_address || {},
    paymentMethod: orderRow.payment_method || "COD",
    paymentStatus: orderRow.payment_status || "PENDING",
    status: orderRow.status || "PENDING",
    statusHistory: Array.isArray(orderRow.status_history)
      ? orderRow.status_history
      : [],
    stockRestored: Boolean(orderRow.stock_restored),
    deliveredAt: orderRow.delivered_at || null,
    createdAt: orderRow.created_at,
    updatedAt: orderRow.updated_at,
  };
}

export function mapReview(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    user: row.profiles
      ? {
          _id: row.profiles.id || row.user_id,
          name: row.profiles.name,
          image: row.profiles.image || "",
        }
      : { _id: row.user_id, name: "Customer", image: "" },
    product: row.product_id,
    order: row.order_id,
    verifiedPurchase: Boolean(row.order_id),
    rating: Number(row.rating),
    comment: row.comment || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
