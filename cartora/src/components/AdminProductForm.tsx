"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import Toast from "@/components/Toast";
import type { ProductItem } from "@/lib/types";

const adminProductFormSchema = z.object({
  name: z.string().trim().min(2, "Product name must contain at least 2 characters"),
  brand: z.string().trim().min(1, "Brand is required"),
  category: z.string().trim().min(1, "Category is required"),
  subCategory: z.string().trim().optional(),
  price: z.coerce.number().positive("Price must be greater than 0"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  imagesText: z.string().optional(),
  description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters"),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

type FormValues = z.infer<typeof adminProductFormSchema>;
type FormInput = z.input<typeof adminProductFormSchema>;

export default function AdminProductForm({
  initialProduct,
}: {
  initialProduct?: ProductItem;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct?._id);

  const [serverError, setServerError] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "success" });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(adminProductFormSchema),
    defaultValues: {
      name: initialProduct?.name || "",
      brand: initialProduct?.brand || "Cartora",
      category: initialProduct?.category || "",
      subCategory: initialProduct?.subCategory || "",
      price: initialProduct?.price ?? 0,
      stock: initialProduct?.stock ?? 0,
      imagesText: initialProduct?.images?.join(", ") || "",
      description: initialProduct?.description || "",
      isFeatured: Boolean(initialProduct?.isFeatured),
      isActive: initialProduct ? initialProduct.isActive !== false : true,
    },
  });

  async function onSubmit(values: FormValues) {
    setServerError("");

    const payload = {
      name: values.name,
      brand: values.brand,
      category: values.category,
      subCategory: values.subCategory || "",
      price: values.price,
      stock: values.stock,
      images: (values.imagesText || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      description: values.description,
      isFeatured: values.isFeatured,
      isActive: values.isActive,
    };

    const boundUpdate = initialProduct?._id
      ? updateProductAction.bind(null, initialProduct._id)
      : null;

    const result = boundUpdate
      ? await boundUpdate(payload)
      : await createProductAction(payload);

    if (!result.success) {
      setServerError(result.message);
      return;
    }

    setToast({ message: result.message, type: "success" });
    setTimeout(() => {
      router.push("/admin/products");
      router.refresh();
    }, 700);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="text-xs font-bold uppercase tracking-wider text-[#c49a52] hover:underline"
          >
            &larr; Back to Products
          </Link>
          <h1 className="mt-2 text-3xl font-black text-[#173f35]">
            {isEditing ? "Edit Product" : "Add New Product"}
          </h1>
        </div>

        {isEditing && initialProduct && (
          <Link
            href={`/products/${initialProduct._id}`}
            className="rounded-full border border-[#e7e5dc] bg-white px-5 py-2.5 text-xs font-bold text-[#173f35] hover:border-[#173f35]"
          >
            View on Storefront &rarr;
          </Link>
        )}
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prod-name"
              className="mb-1.5 block text-sm font-semibold text-[#17251c]"
            >
              Product Name
            </label>
            <input
              id="prod-name"
              aria-describedby={errors.name ? "prod-name-err" : undefined}
              {...register("name")}
              placeholder="e.g. Minimalist Brass Desk Lamp"
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
            />
            {errors.name && (
              <p id="prod-name-err" role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-brand"
              className="mb-1.5 block text-sm font-semibold text-[#17251c]"
            >
              Brand
            </label>
            <input
              id="prod-brand"
              aria-describedby={errors.brand ? "prod-brand-err" : undefined}
              {...register("brand")}
              placeholder="e.g. Cartora"
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
            />
            {errors.brand && (
              <p id="prod-brand-err" role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.brand.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-category"
              className="mb-1.5 block text-sm font-semibold text-[#17251c]"
            >
              Category
            </label>
            <input
              id="prod-category"
              aria-describedby={errors.category ? "prod-cat-err" : undefined}
              {...register("category")}
              placeholder="e.g. Home & Living"
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
            />
            {errors.category && (
              <p id="prod-cat-err" role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.category.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-subcategory"
              className="mb-1.5 block text-sm font-semibold text-[#17251c]"
            >
              Subcategory (optional)
            </label>
            <input
              id="prod-subcategory"
              {...register("subCategory")}
              placeholder="e.g. Lighting"
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
            />
          </div>

          <div>
            <label
              htmlFor="prod-price"
              className="mb-1.5 block text-sm font-semibold text-[#17251c]"
            >
              Price (₹)
            </label>
            <input
              id="prod-price"
              type="number"
              min="1"
              aria-describedby={errors.price ? "prod-price-err" : undefined}
              {...register("price")}
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
            />
            {errors.price && (
              <p id="prod-price-err" role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.price.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-stock"
              className="mb-1.5 block text-sm font-semibold text-[#17251c]"
            >
              Stock
            </label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              aria-describedby={errors.stock ? "prod-stock-err" : undefined}
              {...register("stock")}
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
            />
            {errors.stock && (
              <p id="prod-stock-err" role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.stock.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="prod-desc"
            className="mb-1.5 block text-sm font-semibold text-[#17251c]"
          >
            Description
          </label>
          <textarea
            id="prod-desc"
            rows={4}
            aria-describedby={errors.description ? "prod-desc-err" : undefined}
            {...register("description")}
            placeholder="Describe materials, dimensions, and key features..."
            className="w-full resize-none rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
          />
          {errors.description && (
            <p id="prod-desc-err" role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.description.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-images"
            className="mb-1.5 block text-sm font-semibold text-[#17251c]"
          >
            Image URLs (comma-separated)
          </label>
          <textarea
            id="prod-images"
            rows={2}
            {...register("imagesText")}
            placeholder="https://images.unsplash.com/..."
            className="w-full resize-none rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
          />
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-[#17251c]">
            <input
              type="checkbox"
              {...register("isFeatured")}
              className="h-4 w-4 accent-[#173f35]"
            />
            Featured Product
          </label>

          <label className="flex items-center gap-2 text-sm font-semibold text-[#17251c]">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 accent-[#173f35]"
            />
            Active in Storefront
          </label>
        </div>

        {serverError && (
          <div role="alert" className="rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-600">
            {serverError}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-full bg-[#173f35] px-8 py-3.5 text-sm font-bold text-white hover:bg-[#103b2c] disabled:opacity-60"
          >
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Product"}
          </button>

          <Link
            href="/admin/products"
            className="rounded-full border border-[#e7e5dc] px-6 py-3.5 text-sm font-bold text-[#64748b] hover:bg-[#faf9f5]"
          >
            Cancel
          </Link>
        </div>
      </form>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
