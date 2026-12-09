import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const session = await auth();

  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (isAuthPage) {
    if (session?.user) {
      const target = searchParams.get("callbackUrl") || "/";
      const safeTarget = target.startsWith("/") ? target : "/";
      return NextResponse.redirect(new URL(safeTarget, request.url));
    }
    return NextResponse.next();
  }

  if (!session?.user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/checkout/:path*",
    "/orders/:path*",
    "/wishlist/:path*",
    "/account/:path*",
    "/admin/:path*",
  ],
};
