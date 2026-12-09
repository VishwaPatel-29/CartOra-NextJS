import { create } from "zustand";

type WishlistStore = {
  productIds: string[];
  loaded: boolean;
  setProductIds: (ids: string[]) => void;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (
    productId: string
  ) => Promise<{ ok: boolean; action?: "add" | "remove"; message: string }>;
  clearLocalWishlist: () => void;
};

const useWishlistStore = create<WishlistStore>((set, get) => ({
  productIds: [],
  loaded: false,

  setProductIds: (ids) => set({ productIds: ids, loaded: true }),

  fetchWishlist: async () => {
    try {
      const response = await fetch("/api/wishlist");
      if (!response.ok) {
        set({ productIds: [], loaded: true });
        return;
      }
      const data = await response.json();
      const savedProducts = data.wishlist?.products || [];
      const ids = savedProducts.map((item: { _id?: string } | string) =>
        typeof item === "string" ? item : item._id || ""
      ).filter(Boolean);
      set({ productIds: ids, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },

  toggleWishlist: async (productId: string) => {
    const isSaved = get().productIds.includes(productId);
    const action = isSaved ? "remove" : "add";

    try {
      const response = await fetch("/api/wishlist", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, action }),
      });

      const data = await response.json();

      if (response.status === 401) {
        return {
          ok: false,
          message: "Please sign in to save items to your wishlist.",
        };
      }

      if (!response.ok) {
        return {
          ok: false,
          message: data.message || "Unable to update wishlist.",
        };
      }

      const nextIds = isSaved
        ? get().productIds.filter((id) => id !== productId)
        : [...get().productIds, productId];

      set({ productIds: nextIds });

      return {
        ok: true,
        action,
        message: isSaved ? "Removed from wishlist" : "Added to wishlist",
      };
    } catch {
      return {
        ok: false,
        message: "Unable to update wishlist. Please try again.",
      };
    }
  },

  clearLocalWishlist: () => set({ productIds: [], loaded: false }),
}));

export default useWishlistStore;
