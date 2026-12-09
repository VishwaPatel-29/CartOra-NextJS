import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { queryProducts, createProduct } from "@/lib/services/productService";
import { getVerifiedSessionUser, requireAdmin } from "@/lib/auth-helpers";
import { productSchema } from "@/lib/validations/productValidation";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const includeInactiveParam = searchParams.get("includeInactive") === "true";
    let includeInactive = false;
    if (includeInactiveParam) {
      const user = await getVerifiedSessionUser();
      includeInactive = user?.role === "ADMIN";
    }

    const result = await queryProducts({
      category: searchParams.get("category") || "",
      subCategory: searchParams.get("subCategory") || "",
      brand: searchParams.get("brand") || "",
      search: searchParams.get("search") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      featured: searchParams.get("featured") || "",
      sort: searchParams.get("sort") || "newest",
      page: searchParams.get("page") || "1",
      limit: searchParams.get("limit") || "",
      includeInactive,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Get Products Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await requireAdmin();

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body" },
        { status: 400 }
      );
    }

    const result = productSchema.safeParse(body);
    if (!result.success) {
      const firstError = result.error.issues[0]?.message || "Invalid product details";
      return NextResponse.json(
        { success: false, message: firstError },
        { status: 400 }
      );
    }

    const product = await createProduct(result.data);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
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
        message: status === 500 ? "Failed to create product" : error.message,
      },
      { status }
    );
  }
}
