"use client";

import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import useCartStore from "@/store/cartStore";
import useWishlistStore from "@/store/wishlistStore";

function CartAndWishlistSync() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const syncOnLogin = useCartStore((state) => state.syncOnLogin);
  const setAuthenticated = useCartStore((state) => state.setAuthenticated);
  const fetchWishlist = useWishlistStore((state) => state.fetchWishlist);
  const clearLocalWishlist = useWishlistStore((state) => state.clearLocalWishlist);

  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated || status === "loading") return;

    if (status === "authenticated" && session?.user?.id) {
      if (syncedUserRef.current !== session.user.id) {
        syncedUserRef.current = session.user.id;
        setAuthenticated(true);
        syncOnLogin();
        fetchWishlist();
      }
    } else if (status === "unauthenticated") {
      if (syncedUserRef.current !== null) {
        syncedUserRef.current = null;
        setAuthenticated(false);
        clearLocalWishlist();
      }
    }
  }, [
    hasHydrated,
    status,
    session?.user?.id,
    setAuthenticated,
    syncOnLogin,
    fetchWishlist,
    clearLocalWishlist,
  ]);

  return null;
}

export default function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <CartAndWishlistSync />
      {children}
    </SessionProvider>
  );
}
