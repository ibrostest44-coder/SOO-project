"use client";

import { AddressProvider } from "@/lib/store/addresses";
import { CartProvider } from "@/lib/store/cart";
import { CityProvider } from "@/lib/store/city";
import { FavoritesProvider } from "@/lib/store/favorites";
import { OrdersProvider } from "@/lib/store/orders";
import { SessionProvider } from "@/lib/store/session";
import { ToastProvider } from "@/lib/store/toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CityProvider>
      <ToastProvider>
        <SessionProvider>
          <CartProvider>
            <FavoritesProvider>
              <AddressProvider>
                <OrdersProvider>{children}</OrdersProvider>
              </AddressProvider>
            </FavoritesProvider>
          </CartProvider>
        </SessionProvider>
      </ToastProvider>
    </CityProvider>
  );
}
