import { getSupabaseAdmin } from "@/lib/supabase";
import { mapOrder } from "@/lib/mappers";

function generateOrderNumber() {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(now.getDate()).padStart(2, "0")}`;
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `CRT-${datePart}-${randomPart}`;
}

const KNOWN_RPC_ERRORS = new Set([
  "CART_EMPTY",
  "PRODUCT_NOT_FOUND",
  "INSUFFICIENT_STOCK",
  "ORDER_NOT_FOUND",
  "FORBIDDEN",
  "INVALID_STATUS_CHANGE",
  "RETURN_PERIOD_EXPIRED",
  "DELIVERY_DATE_MISSING",
  "REASON_REQUIRED",
]);

function mapRpcError(error) {
  const msg = error?.message || "";
  for (const code of KNOWN_RPC_ERRORS) {
    if (msg.includes(code)) {
      return new Error(code);
    }
  }
  return new Error(msg || "Database operation failed");
}

export async function getOrderById(orderId, user) {
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("orders")
    .select("*, order_items(*), profiles(id, name, email)")
    .eq("id", orderId);

  if (user.role !== "ADMIN") {
    query = query.eq("user_id", user.id);
  }

  const { data: orderRow, error } = await query.maybeSingle();
  if (error) throw new Error(error.message);
  if (!orderRow) return null;

  return mapOrder(orderRow, orderRow.order_items || [], orderRow.profiles || null);
}

export async function getOrders({
  user,
  statusFilter = "ALL",
  search = "",
  page = 1,
  limit = 0,
}) {
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("orders")
    .select("*, order_items(*), profiles(id, name, email)", { count: "exact" })
    .order("created_at", { ascending: false });

  if (user.role !== "ADMIN") {
    query = query.eq("user_id", user.id);
  }

  if (statusFilter && statusFilter !== "ALL") {
    query = query.eq("status", statusFilter);
  }

  if (search && search.trim()) {
    const clean = search.replace(/[,()%_\\]/g, " ").trim();
    if (clean) {
      query = query.or(
        `order_number.ilike.%${clean}%,shipping_address->>fullName.ilike.%${clean}%,shipping_address->>phone.ilike.%${clean}%`
      );
    }
  }

  if (limit > 0) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);
  }

  const { data: rows, error, count } = await query;
  if (error) throw new Error(error.message);

  const orders = (rows || []).map((row) =>
    mapOrder(row, row.order_items || [], row.profiles || null)
  );
  const total = count ?? orders.length;

  return {
    orders,
    pagination: {
      page,
      limit: limit || total || 1,
      total,
      totalPages: limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1,
    },
  };
}

export async function createOrder(userId, shippingAddress) {
  const supabase = getSupabaseAdmin();
  const orderNumber = generateOrderNumber();

  const { data: orderId, error } = await supabase.rpc("create_cod_order", {
    p_user_id: userId,
    p_shipping_address: shippingAddress,
    p_order_number: orderNumber,
  });

  if (error) {
    throw mapRpcError(error);
  }

  return await getOrderById(orderId, { id: userId, role: "USER" });
}

export async function updateOrderStatus(orderId, newStatus, user, note = "") {
  const supabase = getSupabaseAdmin();

  const { error } = await supabase.rpc("transition_order_status", {
    p_order_id: orderId,
    p_new_status: newStatus,
    p_actor_id: user.id,
    p_actor_role: user.role === "ADMIN" ? "ADMIN" : "USER",
    p_note: note || "",
  });

  if (error) {
    throw mapRpcError(error);
  }

  return await getOrderById(orderId, user);
}
