"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import useCartStore from "@/store/cartStore";
import useWishlistStore from "@/store/wishlistStore";
import ProductCard from "@/components/ProductCard";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import type { ProductItem, ReviewRecord } from "@/lib/types";

type ProductDetailsClientProps = {
  initialProduct: ProductItem;
  relatedProducts: ProductItem[];
};

export default function ProductDetailsClient({
  initialProduct,
  relatedProducts,
}: ProductDetailsClientProps) {
  const router = useRouter();
  const { status: sessionStatus } = useSession();

  const addToCart = useCartStore((state) => state.addToCart);
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);

  const [product, setProduct] = useState<ProductItem>(initialProduct);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [canReview, setCanReview] = useState(false);
  const [myReview, setMyReview] = useState<ReviewRecord | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const defaultVariant = initialProduct.variants?.length
    ? initialProduct.variants
        .map((v) => `${v.name}: ${v.options[0] || ""}`)
        .join(" / ")
    : "";
  const [selectedVariantMap, setSelectedVariantMap] = useState<
    Record<string, string>
  >(() => {
    const map: Record<string, string> = {};
    (initialProduct.variants || []).forEach((v) => {
      if (v.options?.length) map[v.name] = v.options[0];
    });
    return map;
  });

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingReview, setEditingReview] = useState(false);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "success" });

  const isWishlisted = wishlistIds.includes(product._id);
  const outOfStock = (product.stock ?? 0) <= 0;

  const selectedVariantString = product.variants?.length
    ? product.variants
        .map((v) => `${v.name}: ${selectedVariantMap[v.name] || v.options[0] || ""}`)
        .join(" / ")
    : defaultVariant;

  async function refreshReviewsAndProduct() {
    try {
      const [prodRes, revRes] = await Promise.all([
        fetch(`/api/products/${product._id}`),
        fetch(`/api/products/${product._id}/reviews`),
      ]);
      const prodData = await prodRes.json();
      const revData = await revRes.json();

      if (prodRes.ok && prodData.product) {
        setProduct(prodData.product);
      }
      if (revRes.ok) {
        setReviews(revData.reviews || []);
        setCanReview(Boolean(revData.canReview));
        setMyReview(revData.myReview || null);
      }
    } catch (err) {
      console.error("Failed to refresh product reviews:", err);
    } finally {
      setReviewsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [prodRes, revRes] = await Promise.all([
          fetch(`/api/products/${product._id}`),
          fetch(`/api/products/${product._id}/reviews`),
        ]);
        const prodData = await prodRes.json();
        const revData = await revRes.json();

        if (active && prodRes.ok && prodData.product) {
          setProduct(prodData.product);
        }
        if (active && revRes.ok) {
          setReviews(revData.reviews || []);
          setCanReview(Boolean(revData.canReview));
          setMyReview(revData.myReview || null);
        }
      } catch (err) {
        console.error("Failed to refresh product reviews:", err);
      } finally {
        if (active) setReviewsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [product._id, sessionStatus]);

  function handleAddToCart() {
    if (outOfStock) return;
    if (quantity > product.stock) {
      setToast({
        message: `Only ${product.stock} items left in stock.`,
        type: "error",
      });
      return;
    }

    const ok = addToCart(product, quantity, selectedVariantString);
    if (ok) {
      setToast({
        message: `${product.name} added to your cart`,
        type: "success",
      });
    }
  }

  async function handleWishlistToggle() {
    if (sessionStatus !== "authenticated") {
      setToast({
        message: "Please sign in to save items to your wishlist.",
        type: "info",
      });
      return;
    }
    const res = await toggleWishlist(product._id);
    setToast({
      message: res.message,
      type: res.ok ? "success" : "info",
    });
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (comment.trim().length < 3) {
      setToast({
        message: "Please write at least 3 characters for your review.",
        type: "error",
      });
      return;
    }

    setReviewSaving(true);
    try {
      const response = await fetch(`/api/products/${product._id}/reviews`, {
        method: editingReview ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });

      const data = await response.json();
      if (!response.ok) {
        setToast({
          message: data.message || "Unable to save review.",
          type: "error",
        });
        return;
      }

      setEditingReview(false);
      setComment("");
      setRating(5);
      await refreshReviewsAndProduct();
      setToast({
        message: editingReview
          ? "Your review has been updated"
          : "Your review has been submitted",
        type: "success",
      });
    } catch {
      setToast({
        message: "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setReviewSaving(false);
    }
  }

  async function handleDeleteMyReview() {
    setReviewSaving(true);
    try {
      const response = await fetch(`/api/products/${product._id}/reviews`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        setToast({
          message: data.message || "Unable to delete review.",
          type: "error",
        });
        return;
      }

      setDeleteModalOpen(false);
      setEditingReview(false);
      setComment("");
      setRating(5);
      await refreshReviewsAndProduct();
      setToast({
        message: "Review deleted successfully",
        type: "success",
      });
    } catch {
      setToast({
        message: "Unable to delete review.",
        type: "error",
      });
    } finally {
      setReviewSaving(false);
    }
  }

  function startEditingReview() {
    if (!myReview) return;
    setRating(myReview.rating);
    setComment(myReview.comment);
    setEditingReview(true);
  }

  const images = product.images?.length ? product.images : [];
  const currentImage = images[selectedImage];

  return (
    <main className="min-h-screen bg-[#faf9f5] pb-20">
      {/* Breadcrumb */}
      <div className="cartora-container pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[#64748b]"
        >
          <Link href="/" className="hover:text-[#173f35]">
            Home
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#173f35]">
            Products
          </Link>
          <span>/</span>
          <Link
            href={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-[#173f35]"
          >
            {product.category}
          </Link>
          {product.subCategory && (
            <>
              <span>/</span>
              <span>{product.subCategory}</span>
            </>
          )}
          <span>/</span>
          <span className="font-semibold text-[#173f35]">{product.name}</span>
        </nav>
      </div>

      {/* Product Top Section */}
      <section className="cartora-container grid gap-10 py-10 md:grid-cols-2 md:gap-14 md:py-14">
        {/* Image Gallery */}
        <div>
          <div className="relative overflow-hidden rounded-[28px] border border-[#e7e5dc] bg-[#f2f1ea]">
            {currentImage ? (
              <img
                src={currentImage}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center text-7xl text-[#b6c0b2]">
                ✧
              </div>
            )}

            <span className="absolute left-5 top-5 rounded-full bg-white/95 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#173f35] shadow-sm">
              {product.category}
            </span>

            {outOfStock && (
              <span className="absolute right-5 top-5 rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white shadow">
                Out of Stock
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View image ${index + 1}`}
                  className={`overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === index
                      ? "border-[#173f35]"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    className="aspect-square w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Purchase Controls */}
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
              {product.brand || "Cartora"}
            </span>
            {product.subCategory && (
              <span className="rounded-full bg-[#e8f0e9] px-3 py-1 text-[11px] font-semibold text-[#173f35]">
                {product.subCategory}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-black leading-tight tracking-[-1.5px] text-[#173f35] sm:text-4xl lg:text-5xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <span className="font-bold text-[#c49a52]">
              ★ {Number(product.averageRating || 0).toFixed(1)}
            </span>
            <span className="text-[#64748b]">
              ({product.numReviews || 0}{" "}
              {product.numReviews === 1 ? "review" : "reviews"})
            </span>
            <span className="h-1 w-1 rounded-full bg-[#cbd5c9]" />
            <span
              className={`font-semibold ${
                outOfStock ? "text-red-600" : "text-[#24845b]"
              }`}
            >
              {outOfStock
                ? "Out of Stock"
                : product.stock <= 5
                  ? `Only ${product.stock} left in stock`
                  : `In Stock (${product.stock} available)`}
            </span>
          </div>

          <div className="my-6 border-y border-[#e7e5dc] py-6">
            <p className="text-3xl font-black text-[#173f35]">
              ₹{Number(product.price || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-1.5 text-xs text-[#64748b]">
              Inclusive of taxes &middot; Free delivery on orders ₹999+
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold text-[#173f35]">
              Product Description
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-7 text-[#64748b]">
              {product.description}
            </p>
          </div>

          {/* Variants if configured */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-6 space-y-4">
              {product.variants.map((variant) => (
                <div key={variant.name}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#173f35]">
                    {variant.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((opt) => {
                      const active = selectedVariantMap[variant.name] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSelectedVariantMap((prev) => ({
                              ...prev,
                              [variant.name]: opt,
                            }))
                          }
                          className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                            active
                              ? "border-[#173f35] bg-[#173f35] text-white"
                              : "border-[#e7e5dc] bg-white text-[#17251c] hover:border-[#173f35]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Purchase Box */}
          <div className="mt-7 rounded-2xl border border-[#e7e5dc] bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                  Quantity
                </p>
                <div className="mt-2 flex items-center rounded-full border border-[#e7e5dc]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || outOfStock}
                    className="h-10 w-10 text-lg text-[#173f35] disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-[#173f35]">
                    {outOfStock ? 0 : quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock, q + 1))
                    }
                    disabled={quantity >= product.stock || outOfStock}
                    className="h-10 w-10 text-lg text-[#173f35] disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleWishlistToggle}
                className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                  isWishlisted
                    ? "border-[#173f35] bg-[#e8f0e9] text-[#173f35]"
                    : "border-[#e7e5dc] bg-white text-[#17251c] hover:border-[#173f35]"
                }`}
              >
                {isWishlisted ? "♥ Saved in Wishlist" : "♡ Add to Wishlist"}
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={outOfStock}
                className="w-full rounded-full bg-[#173f35] py-3.5 text-sm font-bold text-white shadow-md shadow-[#173f35]/10 transition hover:bg-[#103b2c] disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {outOfStock ? "Out of Stock" : "Add to Cart"}
              </button>

              <button
                type="button"
                onClick={() => router.push("/cart")}
                className="w-full rounded-full border border-[#173f35] py-3.5 text-sm font-bold text-[#173f35] transition hover:bg-[#e8f0e9]"
              >
                Go to Cart
              </button>
            </div>

            <p className="mt-4 text-center text-xs text-[#64748b]">
              Cash on Delivery &middot; 7-Day Easy Returns
            </p>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="border-t border-[#e7e5dc] bg-[#f3f2ec] py-16">
        <div className="cartora-container grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
              Customer Feedback
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-1px] text-[#173f35]">
              Verified Reviews
            </h2>

            <div className="mt-6 flex items-center gap-5 rounded-2xl border border-[#e7e5dc] bg-white p-5">
              <div className="text-4xl font-black text-[#173f35]">
                {Number(product.averageRating || 0).toFixed(1)}
              </div>
              <div>
                <p className="text-lg text-[#c49a52]">
                  {"★".repeat(Math.round(product.averageRating || 0))}
                  {"☆".repeat(5 - Math.round(product.averageRating || 0))}
                </p>
                <p className="mt-1 text-xs text-[#64748b]">
                  Based on {product.numReviews || 0}{" "}
                  {product.numReviews === 1 ? "review" : "reviews"}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {reviewsLoading ? (
                <div className="rounded-2xl bg-white p-6 text-sm text-[#64748b]">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#cbd5c9] bg-white p-8 text-center">
                  <p className="font-bold text-[#173f35]">No reviews yet</p>
                  <p className="mt-2 text-sm text-[#64748b]">
                    Verified buyers who have received this product can leave a
                    review.
                  </p>
                </div>
              ) : (
                reviews.map((review) => {
                  const isMine = myReview?._id === review._id;
                  return (
                    <article
                      key={review._id}
                      className="rounded-2xl border border-[#e7e5dc] bg-white p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <p className="font-bold text-[#173f35]">
                            {review.user?.name || "Customer"}
                          </p>
                          {review.verifiedPurchase && (
                            <span className="rounded-full bg-[#e8f0e9] px-2.5 py-0.5 text-[11px] font-bold text-[#24845b]">
                              ✓ Verified Purchase
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-[#c49a52]">
                          {"★".repeat(Math.min(5, Math.max(0, review.rating)))}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-7 text-[#64748b]">
                        {review.comment}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        {review.createdAt && (
                          <p className="text-xs text-[#94a3b8]">
                            {new Date(review.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>
                        )}

                        {isMine && (
                          <div className="flex gap-3 text-xs font-bold">
                            <button
                              type="button"
                              onClick={startEditingReview}
                              className="text-[#173f35] hover:text-[#c49a52]"
                            >
                              Edit Review
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteModalOpen(true)}
                              className="text-red-600 hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>

          {/* Review Form */}
          <div>
            <div className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
                Share Feedback
              </p>
              <h3 className="mt-3 text-2xl font-bold text-[#173f35]">
                {editingReview
                  ? "Edit Your Review"
                  : myReview
                    ? "Your Review"
                    : "Write a Review"}
              </h3>

              {sessionStatus !== "authenticated" ? (
                <div className="mt-5 rounded-2xl bg-[#faf9f5] p-5 text-sm text-[#64748b]">
                  <p>
                    Sign in with your account to review products you have
                    received.
                  </p>
                  <Link
                    href={`/login?callbackUrl=/products/${product._id}`}
                    className="mt-4 inline-block rounded-full bg-[#173f35] px-6 py-2.5 text-xs font-bold text-white"
                  >
                    Sign In to Review
                  </Link>
                </div>
              ) : myReview && !editingReview ? (
                <div className="mt-5 rounded-2xl bg-[#e8f0e9] p-5">
                  <p className="text-sm font-bold text-[#173f35]">
                    You have already reviewed this product.
                  </p>
                  <p className="mt-2 text-xs text-[#64748b]">
                    Rating: {"★".repeat(myReview.rating)} &middot; &ldquo;
                    {myReview.comment}&rdquo;
                  </p>
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={startEditingReview}
                      className="rounded-xl bg-[#173f35] px-4 py-2 text-xs font-bold text-white"
                    >
                      Edit Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteModalOpen(true)}
                      className="rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-600"
                    >
                      Delete Review
                    </button>
                  </div>
                </div>
              ) : !canReview && !editingReview ? (
                <div className="mt-5 rounded-2xl bg-[#faf9f5] p-5 text-sm leading-6 text-[#64748b]">
                  Only customers whose order for this product has been{" "}
                  <strong className="text-[#173f35]">delivered</strong> can
                  submit a verified review.
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="mt-6 space-y-5">
                  <div>
                    <p className="text-sm font-bold text-[#173f35]">
                      Your Rating
                    </p>
                    <div className="mt-2 flex gap-2">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-label={`Rate ${value} stars`}
                          onClick={() => setRating(value)}
                          className={`text-3xl transition hover:scale-110 ${
                            value <= rating
                              ? "text-[#c49a52]"
                              : "text-[#dfe2d9]"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="block text-sm font-bold text-[#173f35]"
                    >
                      Your Comment
                    </label>
                    <textarea
                      id="review-comment"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your honest experience with this product..."
                      rows={4}
                      required
                      className="mt-2 w-full resize-none rounded-2xl border border-[#e7e5dc] bg-[#faf9f5] p-4 text-sm outline-none focus:border-[#173f35]"
                    />
                  </div>

                  <div className="flex gap-3">
                    {editingReview && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReview(false);
                          setComment("");
                        }}
                        className="flex-1 rounded-full border border-[#e7e5dc] py-3 text-sm font-bold text-[#64748b]"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={reviewSaving}
                      className="flex-1 rounded-full bg-[#173f35] py-3.5 text-sm font-bold text-white transition hover:bg-[#103b2c] disabled:opacity-50"
                    >
                      {reviewSaving
                        ? "Saving..."
                        : editingReview
                          ? "Update Review"
                          : "Submit Review"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="cartora-container pt-16">
          <h2 className="mb-7 text-2xl font-black tracking-[-0.5px] text-[#173f35] sm:text-3xl">
            Related Products
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      <ConfirmModal
        open={deleteModalOpen}
        title="Delete Review"
        message="Are you sure you want to delete your review? This will update the product's rating."
        confirmText="Delete Review"
        loading={reviewSaving}
        onConfirm={handleDeleteMyReview}
        onCancel={() => setDeleteModalOpen(false)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </main>
  );
}
