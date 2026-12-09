import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "@/lib/services/productService";

import { getVerifiedSessionUser, requireAdmin } from "@/lib/auth-helpers";
import { isValidUuid } from "@/lib/supabase";
import { productSchema } from "@/lib/validations/productValidation";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    if (!product.isActive) {
      const user = await getVerifiedSessionUser();
      if (user?.role !== "ADMIN") {
        return NextResponse.json(
          { success: false, message: "Product not found" },
          { status: 404 }
        );
      }
    }

    return NextResponse.json({ success: true, product });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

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
      const firstError =
        result.error.issues[0]?.message || "Invalid product details";
      return NextResponse.json(
        { success: false, message: firstError },
        { status: 400 }
      );
    }

    const product = await updateProduct(id, result.data);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product,
    });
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
        message: status === 500 ? "Failed to update product" : error.message,
      },
      { status }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body" },
        { status: 400 }
      );
    }

    const result = productSchema.partial().safeParse(body);

    if (!result.success || Object.keys(result.data || {}).length === 0) {
      return NextResponse.json(
        { success: false, message: "Invalid product details" },
        { status: 400 }
      );
    }

    const product = await updateProduct(id, result.data);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product,
    });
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
        message: status === 500 ? "Failed to update product" : error.message,
      },
      { status }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const product = await deleteProduct(id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");

    return NextResponse.json({
      success: true,
      message: "Product deactivated successfully",
    });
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
        message: status === 500 ? "Failed to delete product" : error.message,
      },
      { status }
    );
  }
}
