import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET() {
  try {
    await requireAdmin();
    const supabase = getSupabaseAdmin();

    const [{ data: profiles, error: profError }, { data: orders, error: ordError }] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("id, name, email, role, image, created_at")
          .order("created_at", { ascending: false }),
        supabase.from("orders").select("user_id, total_amount"),
      ]);

    if (profError) throw new Error(profError.message);
    if (ordError) throw new Error(ordError.message);

    const orderMap = new Map();
    for (const o of orders || []) {
      const current = orderMap.get(o.user_id) || { count: 0, totalPaise: 0 };
      current.count += 1;
      current.totalPaise += Math.round(Number(o.total_amount || 0) * 100);
      orderMap.set(o.user_id, current);
    }

    const formattedUsers = (profiles || []).map((u) => {
      const stats = orderMap.get(u.id) || { count: 0, totalPaise: 0 };
      return {
        _id: u.id,
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        image: u.image || "",
        orderCount: stats.count,
        totalSpent: Number((stats.totalPaise / 100).toFixed(2)),
        createdAt: u.created_at,
      };
    });

    return NextResponse.json({ success: true, users: formattedUsers });
  } catch (error) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;

    return NextResponse.json(
      {
        success: false,
        message: status === 500 ? "Failed to load users" : error.message,
      },
      { status }
    );
  }
}
