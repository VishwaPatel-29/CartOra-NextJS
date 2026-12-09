import { NextResponse } from "next/server";

import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth-helpers";
import { mapOrder } from "@/lib/mappers";

function toPaise(value) {
  return Math.round(Number(value || 0) * 100);
}

function fromPaise(paise) {
  return Number((paise / 100).toFixed(2));
}

export async function GET() {
  try {
    await requireAdmin();
    const supabase = getSupabaseAdmin();

    const [
      totalOrdersRes,
      pendingRes,
      confirmedRes,
      shippedRes,
      deliveredRes,
      cancelledRejectedRes,
      returnReqRes,
      totalProductsRes,
      totalCustomersRes,
      lowStockRes,
      recentOrdersRes,
      revenueRowsRes,
    ] = await Promise.all([
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "PENDING"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "CONFIRMED"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "SHIPPED"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "DELIVERED"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .in("status", ["CANCELLED", "REJECTED"]),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "RETURN_REQUESTED"),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "USER"),
      supabase
        .from("products")
        .select("id, name, category, price, stock")
        .eq("is_active", true)
        .lte("stock", 5)
        .order("stock", { ascending: true })
        .limit(10),
      supabase
        .from("orders")
        .select("*, order_items(*), profiles(id, name, email)")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("revenue_entries")
        .select("type, amount, created_at")
        .order("created_at", { ascending: true }),
    ]);

    const errors = [
      totalOrdersRes.error,
      pendingRes.error,
      confirmedRes.error,
      shippedRes.error,
      deliveredRes.error,
      cancelledRejectedRes.error,
      returnReqRes.error,
      totalProductsRes.error,
      totalCustomersRes.error,
      lowStockRes.error,
      recentOrdersRes.error,
      revenueRowsRes.error,
    ].filter(Boolean);

    if (errors.length > 0) {
      throw new Error(errors[0].message);
    }

    const now = new Date();
    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);

    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setUTCDate(yesterdayStart.getUTCDate() - 1);

    const weekStart = new Date(todayStart);
    const day = weekStart.getUTCDay();
    weekStart.setUTCDate(weekStart.getUTCDate() - (day === 0 ? 6 : day - 1));

    const lastWeekStart = new Date(weekStart);
    lastWeekStart.setUTCDate(lastWeekStart.getUTCDate() - 7);

    const sevenDaysAgo = new Date(todayStart);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

    let totalPaise = 0;
    let todayPaise = 0;
    let yesterdayPaise = 0;
    let thisWeekPaise = 0;
    let lastWeekPaise = 0;
    const dailyMap = new Map();

    for (const entry of revenueRowsRes.data || []) {
      const absPaise = Math.abs(toPaise(entry.amount));
      const signedPaise = entry.type === "REFUND" ? -absPaise : absPaise;
      const createdAt = new Date(entry.created_at);

      totalPaise += signedPaise;

      if (createdAt >= todayStart && createdAt < tomorrowStart) {
        todayPaise += signedPaise;
      } else if (createdAt >= yesterdayStart && createdAt < todayStart) {
        yesterdayPaise += signedPaise;
      }

      if (createdAt >= weekStart) {
        thisWeekPaise += signedPaise;
      } else if (createdAt >= lastWeekStart && createdAt < weekStart) {
        lastWeekPaise += signedPaise;
      }

      if (createdAt >= sevenDaysAgo && createdAt < tomorrowStart) {
        const key = createdAt.toISOString().slice(0, 10);
        dailyMap.set(key, (dailyMap.get(key) || 0) + signedPaise);
      }
    }

    const revenueChart = [];
    for (let i = 0; i < 7; i++) {
      const dateObj = new Date(sevenDaysAgo);
      dateObj.setUTCDate(sevenDaysAgo.getUTCDate() + i);
      const key = dateObj.toISOString().slice(0, 10);
      revenueChart.push({
        date: key,
        label: dateObj.toLocaleDateString("en-IN", {
          weekday: "short",
          timeZone: "UTC",
        }),
        amount: fromPaise(dailyMap.get(key) || 0),
      });
    }

    const lowStockProducts = (lowStockRes.data || []).map((p) => ({
      _id: p.id,
      id: p.id,
      name: p.name,
      category: p.category,
      price: Number(p.price),
      stock: Number(p.stock),
    }));

    const recentOrders = (recentOrdersRes.data || []).map((row) =>
      mapOrder(row, row.order_items || [], row.profiles || null)
    );

    return NextResponse.json({
      success: true,
      stats: {
        totalOrders: totalOrdersRes.count || 0,
        pendingOrders: pendingRes.count || 0,
        confirmedOrders: confirmedRes.count || 0,
        shippedOrders: shippedRes.count || 0,
        deliveredOrders: deliveredRes.count || 0,
        cancelledRejectedOrders: cancelledRejectedRes.count || 0,
        returnRequests: returnReqRes.count || 0,
        totalProducts: totalProductsRes.count || 0,
        totalCustomers: totalCustomersRes.count || 0,
        lowStockProducts,
        totalRevenue: fromPaise(totalPaise),
        todayRevenue: fromPaise(todayPaise),
        yesterdayRevenue: fromPaise(yesterdayPaise),
        thisWeekRevenue: fromPaise(thisWeekPaise),
        lastWeekRevenue: fromPaise(lastWeekPaise),
        revenueChart,
        recentOrders,
      },
    });
  } catch (error) {
    console.error("ADMIN STATS ERROR:", error);

    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;

    return NextResponse.json(
      {
        success: false,
        message: status === 500 ? "Failed to load admin stats" : error.message,
      },
      { status }
    );
  }
}
