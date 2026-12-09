"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import type { ProductItem } from "@/lib/types";

const EMPTY_FORM = {
  name: "",
  brand: "Cartora",
  category: "",
  subCategory: "",
  price: "",
  stock: "",
  images: "",
  description: "",
  isFeatured: false,
  isActive: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "success" });

  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch("/api/products?includeInactive=true");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load products.");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const response = await fetch("/api/products?includeInactive=true");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load products.");
        }
        if (active) setProducts(data.products || []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Something went wrong.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return ["ALL", ...Array.from(set).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        categoryFilter === "ALL" || p.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.brand || "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, categoryFilter, search]);

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  function openEditForm(product: ProductItem) {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      brand: product.brand || "Cartora",
      category: product.category || "",
      subCategory: product.subCategory || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
      images: product.images?.join(", ") || "",
      description: product.description || "",
      isFeatured: Boolean(product.isFeatured),
      isActive: product.isActive !== false,
    });
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim() || "Cartora",
      category: form.category.trim(),
      subCategory: form.subCategory.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      images: form.images
        .split(",")
        .map((img) => img.trim())
        .filter(Boolean),
      description: form.description.trim(),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    try {
      const response = await fetch(
        editingId ? `/api/products/${editingId}` : "/api/products",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to save product.");
      }

      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      await fetchProducts();
      setToast({
        message: editingId
          ? "Product updated successfully"
          : "Product created successfully",
        type: "success",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, safePage]);

  async function toggleActiveStatus(product: ProductItem) {
    try {
      const response = await fetch(`/api/products/${product._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !product.isActive }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to update product status.");
      }

      await fetchProducts();
      setToast({
        message: product.isActive
          ? "Product deactivated"
          : "Product activated",
        type: "success",
      });
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : "Failed to update status",
        type: "error",
      });
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const response = await fetch(`/api/products/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to deactivate product.");
      }

      setDeleteTarget(null);
      await fetchProducts();
      setToast({
        message: "Product deactivated safely",
        type: "success",
      });
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : "Failed to delete",
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-56 rounded-xl bg-[#e7e5dc]" />
        <div className="h-80 rounded-3xl bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Catalog Management
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-[-1px] text-[#173f35] sm:text-4xl">
            Products
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Add products, adjust stock levels, and control active visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/products/new"
            className="rounded-full bg-[#173f35] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#103b2c]"
          >
            + Add Product
          </Link>
          <button
            type="button"
            onClick={openAddForm}
            className="rounded-full border border-[#e7e5dc] bg-white px-5 py-3 text-sm font-bold text-[#173f35] shadow-sm transition hover:bg-[#e8f0e9]"
          >
            Quick Add
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e7e5dc] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
            Total Catalog
          </p>
          <p className="mt-2 text-3xl font-black text-[#173f35]">
            {products.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e7e5dc] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
            Active &amp; In Stock
          </p>
          <p className="mt-2 text-3xl font-black text-[#24845b]">
            {products.filter((p) => p.isActive !== false && p.stock > 0).length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e7e5dc] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
            Out of Stock / Inactive
          </p>
          <p className="mt-2 text-3xl font-black text-red-600">
            {
              products.filter(
                (p) => p.isActive === false || (p.stock ?? 0) <= 0
              ).length
            }
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      {/* Add / Edit Modal Form */}
      {showForm && (
        <section className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-[#f0eee6] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#c49a52]">
                Product Editor
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#173f35]">
                {editingId ? "Edit Product" : "Create New Product"}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl px-3 py-1.5 text-xl text-[#64748b] hover:bg-[#faf9f5] hover:text-red-600"
              aria-label="Close product form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="prod-name"
                  className="mb-1.5 block text-sm font-semibold text-[#17251c]"
                >
                  Product Name
                </label>
                <input
                  id="prod-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  placeholder="e.g. Minimalist Brass Desk Lamp"
                  className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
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
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="e.g. Cartora Studio"
                  className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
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
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  required
                  placeholder="e.g. Home & Living"
                  className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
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
                  value={form.subCategory}
                  onChange={(e) =>
                    setForm({ ...form, subCategory: e.target.value })
                  }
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
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-stock"
                  className="mb-1.5 block text-sm font-semibold text-[#17251c]"
                >
                  Stock Quantity
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="prod-description"
                className="mb-1.5 block text-sm font-semibold text-[#17251c]"
              >
                Description
              </label>
              <textarea
                id="prod-description"
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                required
                placeholder="Describe materials, dimensions, and key features..."
                className="w-full resize-none rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
              />
            </div>

            <div>
              <label
                htmlFor="prod-images"
                className="mb-1.5 block text-sm font-semibold text-[#17251c]"
              >
                Product Image URLs (comma-separated)
              </label>
              <textarea
                id="prod-images"
                rows={2}
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full resize-none rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
              />
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm font-semibold text-[#17251c]">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#173f35]"
                />
                Featured on Homepage
              </label>

              <label className="flex items-center gap-2 text-sm font-semibold text-[#17251c]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#173f35]"
                />
                Active (Visible in Storefront)
              </label>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#173f35] px-8 py-3 text-sm font-bold text-white hover:bg-[#103b2c] disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Product"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full border border-[#e7e5dc] px-6 py-3 text-sm font-bold text-[#64748b] hover:bg-[#faf9f5]"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e7e5dc] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <label htmlFor="admin-prod-search" className="sr-only">
            Search products
          </label>
          <input
            id="admin-prod-search"
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name, brand, or category..."
            className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-2.5 text-sm outline-none focus:border-[#173f35]"
          />
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="admin-cat-filter"
            className="text-xs font-bold uppercase tracking-wider text-[#64748b]"
          >
            Category
          </label>
          <select
            id="admin-cat-filter"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-3 py-2.5 text-sm font-medium text-[#173f35] outline-none focus:border-[#173f35]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "ALL" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-3xl border border-[#e7e5dc] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead className="bg-[#faf9f5] text-[11px] uppercase tracking-wider text-[#64748b]">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.length > 0 ? (
                paginatedProducts.map((product) => (
                  <tr
                    key={product._id}
                    className="border-t border-[#f0eee6] text-sm"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#f2f1ea]">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-lg text-[#b6c0b2]">
                              ✧
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-[#173f35]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#64748b]">
                            {product.brand || "Cartora"}
                            {product.isFeatured ? " · Featured" : ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-[#64748b]">
                      <p className="font-medium text-[#17251c]">
                        {product.category}
                      </p>
                      {product.subCategory && (
                        <p className="text-xs">{product.subCategory}</p>
                      )}
                    </td>

                    <td className="px-6 py-4 font-bold text-[#173f35]">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          product.stock > 5
                            ? "bg-green-100 text-green-700"
                            : product.stock > 0
                              ? "bg-amber-100 text-amber-800"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => toggleActiveStatus(product)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                          product.isActive !== false
                            ? "bg-[#e8f0e9] text-[#173f35] hover:bg-[#173f35] hover:text-white"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                      >
                        {product.isActive !== false ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditForm(product)}
                          className="text-xs font-bold text-[#173f35] hover:text-[#c49a52]"
                        >
                          Quick Edit
                        </button>
                        <Link
                          href={`/admin/products/${product._id}/edit`}
                          className="text-xs font-bold text-[#64748b] hover:text-[#173f35]"
                        >
                          Full Edit
                        </Link>
                        {product.isActive !== false && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            className="text-xs font-bold text-red-600 hover:underline"
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-14 text-center text-sm text-[#64748b]"
                  >
                    No products match your search or category filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredProducts.length > pageSize && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0eee6] bg-[#faf9f5] px-6 py-4">
            <p className="text-xs text-[#64748b]">
              Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredProducts.length)} of{" "}
              {filteredProducts.length} products
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-[#e7e5dc] bg-white px-3.5 py-2 text-xs font-bold text-[#173f35] transition hover:bg-[#e8f0e9] disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-2 text-xs font-bold text-[#173f35]">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-xl border border-[#e7e5dc] bg-white px-3.5 py-2 text-xs font-bold text-[#173f35] transition hover:bg-[#e8f0e9] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Deactivate Product"
        message={`Are you sure you want to deactivate "${deleteTarget?.name}"? It will be hidden from the storefront while preserving past order records.`}
        confirmText="Deactivate"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
