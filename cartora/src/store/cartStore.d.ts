import type { UseBoundStore, StoreApi } from "zustand";
import type { CartItem, ProductItem } from "@/lib/types";

export interface CartStoreState {
  items: CartItem[];
  hasHydrated: boolean;
  isAuthenticated: boolean;
  setHasHydrated: (value: boolean) => void;
  setAuthenticated: (value: boolean) => void;
  setItems: (items: CartItem[]) => void;
  addToCart: (
    product: ProductItem | CartItem,
    quantityToAdd?: number,
    variant?: string
  ) => boolean;
  removeFromCart: (id: string, variant?: string) => void;
  updateQuantity: (id: string, quantity: number, variant?: string) => void;
  clearCart: () => void;
  resetLocalCart: () => void;
  syncOnLogin: () => Promise<void>;
  getTotal: () => number;
  getItemCount: () => number;
}

declare const useCartStore: UseBoundStore<StoreApi<CartStoreState>>;
export default useCartStore;
