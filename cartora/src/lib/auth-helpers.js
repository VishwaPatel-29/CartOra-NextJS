import { auth } from "@/lib/auth";
import { getSupabaseAdmin, isValidUuid } from "@/lib/supabase";

export async function getVerifiedSessionUser() {
  const session = await auth();
  if (!session?.user?.id || !isValidUuid(session.user.id)) {
    return null;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, name, email, role, image")
      .eq("id", session.user.id)
      .maybeSingle();

    if (error) {
      return {
        id: session.user.id,
        name: session.user.name || "",
        email: session.user.email || "",
        role: session.user.role || "USER",
        image: session.user.image || "",
      };
    }

    if (!profile) {
      return null;
    }

    return {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      image: profile.image || "",
    };
  } catch {
    return {
      id: session.user.id,
      name: session.user.name || "",
      email: session.user.email || "",
      role: session.user.role || "USER",
      image: session.user.image || "",
    };
  }
}

export async function requireAuth() {
  const user = await getVerifiedSessionUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();

  if (user.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }

  return user;
}
