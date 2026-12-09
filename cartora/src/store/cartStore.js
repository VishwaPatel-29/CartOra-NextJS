import { create } from "zustand";
import { persist } from "zustand/middleware";

function getItemKey(item) {
  return `${item._id}::${item.variant || ""}`;
}

function normalizeServerCartItems(cart) {
  const rawItems = cart?.items || [];
  return rawItems
    .filter((entry) => entry.product && entry.product.isActive && entry.product.stock > 0)
    .map((entry) => ({
      _id: entry.product._id,
      name: entry.product.name,
      price: entry.product.price,
      images: entry.product.images || [],
      category: entry.product.category || "",
      brand: entry.product.brand || "",
      stock: entry.product.stock,
      variant: entry.variant || "",
      quantity: Math.max(1, Math.min(entry.product.stock, entry.quantity)),
    }));
}

async function persistCartToServer(items) {
  try {
    await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({
          product: item._id,
          variant: item.variant || "",
          quantity: item.quantity,
        })),
      }),
    });
  } catch (error) {
    console.error("Cart sync error:", error);
  }
}

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      isAuthenticated: false,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      setAuthenticated: (value) => set({ isAuthenticated: value }),

      setItems: (items) => set({ items: Array.isArray(items) ? items : [] }),

      addToCart: (product, quantityToAdd = 1, variant = "") => {
        const stock = Number(product.stock ?? 0);
        if (stock < 1) return false;

        const cleanVariant = (variant || "").trim();
        const addQty = Math.max(1, Math.floor(Number(quantityToAdd) || 1));
        const items = get().items;
        const targetKey = `${product._id}::${cleanVariant}`;
        const existing = items.find((item) => getItemKey(item) === targetKey);

        let nextItems;
        if (existing) {
          const nextQty = Math.min(stock, existing.quantity + addQty);
          nextItems = items.map((item) =>
            getItemKey(item) === targetKey
              ? { ...item, stock, price: product.price, quantity: nextQty }
              : item
          );
        } else {
          nextItems = [
            ...items,
            {
              _id: product._id,
              name: product.name,
              price: product.price,
              images: product.images || [],
              category: product.category || "",
              brand: product.brand || "",
              stock,
              variant: cleanVariant,
              quantity: Math.min(stock, addQty),
            },
          ];
        }

        set({ items: nextItems });
        if (get().isAuthenticated) {
          persistCartToServer(nextItems);
        }
        return true;
      },

      removeFromCart: (id, variant = "") => {
        const targetKey = `${id}::${variant || ""}`;
        const nextItems = get().items.filter((item) => {
          if (variant !== undefined && variant !== null && variant !== "") {
            return getItemKey(item) !== targetKey;
          }
          return item._id !== id || (item.variant || "") !== "";
        });
        set({ items: nextItems });
        if (get().isAuthenticated) {
          persistCartToServer(nextItems);
        }
      },

      updateQuantity: (id, quantity, variant = "") => {
        const targetKey = `${id}::${variant || ""}`;
        const nextItems = get().items.map((item) => {
          const matches =
            variant !== ""
              ? getItemKey(item) === targetKey
              : item._id === id && (item.variant || "") === "";
          if (!matches) return item;

          const maxStock = Math.max(1, Number(item.stock ?? 1));
          const clamped = Math.max(1, Math.min(maxStock, Math.floor(Number(quantity) || 1)));
          return { ...item, quantity: clamped };
        });

        set({ items: nextItems });
        if (get().isAuthenticated) {
          persistCartToServer(nextItems);
        }
      },

      clearCart: () => {
        set({ items: [] });
        if (get().isAuthenticated) {
          persistCartToServer([]);
        }
      },

      // Clears local storage cart on logout without modifying the saved database cart
      resetLocalCart: () => set({ items: [], isAuthenticated: false }),

      syncOnLogin: async () => {
        const localItems = get().items;
        try {
          let data;
          if (localItems.length > 0) {
            const response = await fetch("/api/cart", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                merge: true,
                items: localItems.map((item) => ({
                  product: item._id,
                  variant: item.variant || "",
                  quantity: item.quantity,
                })),
              }),
            });
            data = await response.json();
            if (!response.ok) return;
          } else {
            const response = await fetch("/api/cart");
            data = await response.json();
            if (!response.ok) return;
          }

          const normalized = normalizeServerCartItems(data.cart);
          set({ items: normalized, isAuthenticated: true });
        } catch (error) {
          console.error("Login cart sync error:", error);
        }
      },

      getTotal: () =>
        get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        ),

      getItemCount: () =>
        get().items.reduce((count, item) => count + item.quantity, 0),
    }),
    {
      name: "cartora-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export default useCartStore;
