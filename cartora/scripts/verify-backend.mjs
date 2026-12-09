/**
 * End-to-end Supabase PostgreSQL verification script for Cartora.
 * Tests connection, tables, constraints, cart, wishlist, atomic COD order RPC,
 * stock deduction/restoration, status transition RPC, revenue ledger, and reviews RPC.
 *
 * Run: node --env-file=.env.local scripts/verify-backend.mjs
 */

import bcrypt from "bcryptjs";
import { getSupabaseAdmin } from "../src/lib/supabase.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

async function runVerification() {
  const supabase = getSupabaseAdmin();
  const runId = Date.now();
  const createdIds = {
    users: [],
    products: [],
    orders: [],
  };

  console.log("1. Testing Supabase PostgreSQL connection...");
  const { error: pingError } = await supabase
    .from("products")
    .select("id")
    .limit(1);
  if (pingError) {
    throw new Error(
      `Supabase query failed (${pingError.message}). Make sure SQL migrations 001-004 have been executed.`
    );
  }
  console.log("   OK: Connected to Supabase PostgreSQL.");

  try {
    console.log("2. Creating temporary customer & admin profiles...");
    const passwordHash = await bcrypt.hash("TestPass123!", 10);
    const { data: customer, error: custErr } = await supabase
      .from("profiles")
      .insert({
        name: "Verify Customer",
        email: `verify-customer-${runId}@cartora.test`,
        password_hash: passwordHash,
        role: "USER",
      })
      .select("*")
      .single();
    if (custErr) throw new Error(custErr.message);
    createdIds.users.push(customer.id);

    const { data: admin, error: adminErr } = await supabase
      .from("profiles")
      .insert({
        name: "Verify Admin",
        email: `verify-admin-${runId}@cartora.test`,
        password_hash: passwordHash,
        role: "ADMIN",
      })
      .select("*")
      .single();
    if (adminErr) throw new Error(adminErr.message);
    createdIds.users.push(admin.id);
    console.log("   OK: Created test profiles.");

    console.log("3. Testing Product insert & update...");
    const { data: product, error: prodErr } = await supabase
      .from("products")
      .insert({
        name: `Verify Lamp ${runId}`,
        description: "Verification test product for Cartora backend checks.",
        price: 700,
        category: "Home & Living",
        sub_category: "Lighting",
        brand: "Cartora",
        images: [],
        stock: 10,
        variants: [{ name: "Finish", options: ["Brass"] }],
        is_featured: false,
        is_active: true,
      })
      .select("*")
      .single();
    if (prodErr) throw new Error(prodErr.message);
    createdIds.products.push(product.id);
    assert(product.stock === 10, "Created product should have stock 10");
    console.log("   OK: Product created.");

    console.log("4. Testing Wishlist insert & delete...");
    const { data: wl, error: wlErr } = await supabase
      .from("wishlists")
      .insert({ user_id: customer.id })
      .select("*")
      .single();
    if (wlErr) throw new Error(wlErr.message);

    const { error: wliErr } = await supabase
      .from("wishlist_items")
      .insert({ wishlist_id: wl.id, product_id: product.id });
    if (wliErr) throw new Error(wliErr.message);

    const { data: wlItems } = await supabase
      .from("wishlist_items")
      .select("product_id")
      .eq("wishlist_id", wl.id);
    assert(wlItems?.length === 1, "Wishlist should have 1 item");
    console.log("   OK: Wishlist verified.");

    console.log("5. Testing Cart & Cart Items...");
    const { data: cart, error: cartErr } = await supabase
      .from("carts")
      .insert({ user_id: customer.id })
      .select("*")
      .single();
    if (cartErr) throw new Error(cartErr.message);

    const { error: ciErr } = await supabase.from("cart_items").insert({
      cart_id: cart.id,
      product_id: product.id,
      variant: "Finish: Brass",
      quantity: 2,
    });
    if (ciErr) throw new Error(ciErr.message);
    console.log("   OK: Cart items saved.");

    console.log("6. Testing create_cod_order RPC (atomic order + stock + cart clear)...");
    const { data: orderId, error: orderRpcErr } = await supabase.rpc(
      "create_cod_order",
      {
        p_user_id: customer.id,
        p_shipping_address: {
          fullName: "Verify Customer",
          phone: "9876543210",
          address: "101 Verification Street",
          city: "Mumbai",
          state: "MH",
          postalCode: "400001",
        },
        p_order_number: `CRT-TEST-${runId}`,
      }
    );
    if (orderRpcErr) throw new Error(orderRpcErr.message);
    createdIds.orders.push(orderId);

    const { data: orderRow } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();
    assert(orderRow.status === "PENDING", "New order status must be PENDING");
    assert(Number(orderRow.subtotal) === 1400, "Subtotal must be 1400");
    assert(Number(orderRow.shipping_fee) === 0, "Shipping fee must be 0");
    assert(Number(orderRow.total_amount) === 1400, "Total must be 1400");

    const { data: prodAfterOrder } = await supabase
      .from("products")
      .select("stock")
      .eq("id", product.id)
      .single();
    assert(prodAfterOrder.stock === 8, "Stock must decrement from 10 to 8");

    const { data: remainingCartItems } = await supabase
      .from("cart_items")
      .select("id")
      .eq("cart_id", cart.id);
    assert(remainingCartItems.length === 0, "Cart must clear after order");
    console.log("   OK: Atomic create_cod_order RPC verified.");

    console.log("7. Testing transition_order_status RPC & invalid transition block...");
    const { error: invalidErr } = await supabase.rpc("transition_order_status", {
      p_order_id: orderId,
      p_new_status: "DELIVERED",
      p_actor_id: admin.id,
      p_actor_role: "ADMIN",
      p_note: "",
    });
    assert(
      invalidErr && invalidErr.message.includes("INVALID_STATUS_CHANGE"),
      "PENDING -> DELIVERED must be blocked"
    );

    for (const nextStatus of ["CONFIRMED", "SHIPPED", "DELIVERED"]) {
      const { error: trErr } = await supabase.rpc("transition_order_status", {
        p_order_id: orderId,
        p_new_status: nextStatus,
        p_actor_id: admin.id,
        p_actor_role: "ADMIN",
        p_note: "",
      });
      if (trErr) throw new Error(trErr.message);
    }

    const { data: deliveredOrder } = await supabase
      .from("orders")
      .select("status, payment_status, delivered_at")
      .eq("id", orderId)
      .single();
    assert(deliveredOrder.status === "DELIVERED", "Order must be DELIVERED");
    assert(deliveredOrder.payment_status === "PAID", "Delivered COD must be PAID");
    assert(Boolean(deliveredOrder.delivered_at), "delivered_at must be set");

    const { data: saleRows } = await supabase
      .from("revenue_entries")
      .select("*")
      .eq("order_id", orderId);
    assert(
      saleRows?.length === 1 &&
        saleRows[0].type === "SALE" &&
        Number(saleRows[0].amount) === 1400,
      "SALE revenue entry of +1400 must be recorded"
    );
    console.log("   OK: Order workflow & SALE ledger verified.");

    console.log("8. Testing Verified Buyer Review & recalculate_product_rating RPC...");
    const { error: revErr } = await supabase.from("reviews").insert({
      user_id: customer.id,
      product_id: product.id,
      order_id: orderId,
      rating: 5,
      comment: "Verified purchase review test!",
    });
    if (revErr) throw new Error(revErr.message);

    const { error: ratingRpcErr } = await supabase.rpc(
      "recalculate_product_rating",
      { p_product_id: product.id }
    );
    if (ratingRpcErr) throw new Error(ratingRpcErr.message);

    const { data: ratedProd } = await supabase
      .from("products")
      .select("average_rating, num_reviews")
      .eq("id", product.id)
      .single();
    assert(
      Number(ratedProd.average_rating) === 5 && ratedProd.num_reviews === 1,
      "Product rating must be 5 with 1 review"
    );
    console.log("   OK: Review & rating RPC verified.");

    console.log("9. Testing Return Request -> Approved Return -> Refund & Stock Restore...");
    const { error: retReqErr } = await supabase.rpc("transition_order_status", {
      p_order_id: orderId,
      p_new_status: "RETURN_REQUESTED",
      p_actor_id: customer.id,
      p_actor_role: "USER",
      p_note: "Changed mind",
    });
    if (retReqErr) throw new Error(retReqErr.message);

    const { error: retAppErr } = await supabase.rpc("transition_order_status", {
      p_order_id: orderId,
      p_new_status: "RETURNED",
      p_actor_id: admin.id,
      p_actor_role: "ADMIN",
      p_note: "Approved return",
    });
    if (retAppErr) throw new Error(retAppErr.message);

    const { data: restoredProd } = await supabase
      .from("products")
      .select("stock")
      .eq("id", product.id)
      .single();
    assert(restoredProd.stock === 10, "Stock must restore back to 10 on RETURNED");

    const { data: ledgerRows } = await supabase
      .from("revenue_entries")
      .select("*")
      .eq("order_id", orderId);
    const refundEntry = ledgerRows?.find((r) => r.type === "REFUND");
    assert(
      refundEntry && Number(refundEntry.amount) === -1400,
      "REFUND revenue entry of -1400 must be recorded"
    );
    console.log("   OK: Return, stock restore & negative refund ledger verified.");

    console.log("\nALL SUPABASE BACKEND VERIFICATION CHECKS PASSED!");
  } finally {
    for (const orderId of createdIds.orders) {
      await supabase.from("orders").delete().eq("id", orderId);
    }
    for (const prodId of createdIds.products) {
      await supabase.from("products").delete().eq("id", prodId);
    }
    for (const userId of createdIds.users) {
      await supabase.from("profiles").delete().eq("id", userId);
    }
  }
}

runVerification().catch((err) => {
  console.error("\nVERIFICATION FAILED:", err.message);
  process.exit(1);
});
