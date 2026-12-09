"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";

type AdminReviewRow = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user?: { name?: string; email?: string };
  product?: { _id?: string; name?: string; category?: string };
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "success" });

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/reviews");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Unable to load reviews");
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/admin/reviews");
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Unable to load reviews");
        if (active) setReviews(data.reviews || []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load reviews");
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

  async function handleConfirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/reviews?reviewId=${deleteId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Unable to delete review");

      setDeleteId(null);
      await loadReviews();
      setToast({ message: "Review removed", type: "success" });
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : "Delete failed",
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-white" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
          Moderation
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-[-1px] text-[#173f35]">
          Customer Reviews
        </h1>
        <p className="mt-1 text-sm text-[#64748b]">
          Verified product reviews submitted by delivered customers.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-3xl border border-[#e7e5dc] bg-white p-12 text-center text-sm text-[#64748b]">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <article
              key={rev._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e7e5dc] bg-white p-6 shadow-sm sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-bold text-[#173f35]">
                    {rev.user?.name || "Customer"}
                  </span>
                  <span className="text-xs text-[#64748b]">
                    ({rev.user?.email})
                  </span>
                  <span className="text-sm text-[#c49a52]">
                    {"★".repeat(rev.rating)}
                  </span>
                </div>

                {rev.product?._id && (
                  <Link
                    href={`/products/${rev.product._id}`}
                    className="mt-1 inline-block text-xs font-bold text-[#c49a52] hover:underline"
                  >
                    Product: {rev.product.name}
                  </Link>
                )}

                <p className="mt-2 text-sm text-[#17251c]">{rev.comment}</p>
                <p className="mt-2 text-xs text-[#94a3b8]">
                  {new Date(rev.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDeleteId(rev._id)}
                className="shrink-0 rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                Remove Review
              </button>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Remove Review"
        message="Are you sure you want to delete this customer review? Product rating will recalculate automatically."
        confirmText="Remove Review"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
