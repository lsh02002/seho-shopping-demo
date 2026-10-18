import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useLogin } from "../../../context/usehooks";
import { useStorefrontRuntime } from "../context/useStorefrontRuntime.ts";

import { getCart } from "../../../api/cart-api.ts";
import type { CartResponse } from "../../../types/types.ts";
import { CartRuntimeContext } from "./CartRuntimeContext.ts";

function CartRuntimeProvider({ children }: { children: ReactNode }) {
  const { mode } = useStorefrontRuntime();
  const { isCustomerLogin } = useLogin();
  const { storeId } = useStorefrontRuntime();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    try {
      setLoading(true);

      if (mode === "builder") {
        return;
      }

      const nextCart = await getCart(storeId);
      setCart(nextCart);
    } catch (error) {
      console.error("장바구니 조회 실패", error);
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [mode, storeId]);

  const clearCart = useCallback(() => {
    setCart(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (mode === "builder") {
      return;
    }

    if (!isCustomerLogin) {
      return;
    }

    getCart(storeId)
      .then((nextCart) => {
        if (!cancelled) {
          setCart(nextCart);
        }
      })
      .catch((error) => {
        console.error("장바구니 조회 실패", error);
      });

    return () => {
      cancelled = true;
    };
  }, [isCustomerLogin, mode, storeId]);

  return (
    <CartRuntimeContext.Provider
      value={{
        cart,
        setCart,
        totalQuantity: cart?.totalQuantity ?? 0,
        loading,
        setLoading,
        refreshCart,
        clearCart,
      }}
    >
      {children}
    </CartRuntimeContext.Provider>
  );
}

export default CartRuntimeProvider;
