import { useCallback, useEffect, useState, type ReactNode } from "react";

import { getGuestCart } from "../../../api/cart-api.ts";
import type { CartResponse } from "../../../types/types.ts";
import { getGuestCartToken } from "../../editor/utils/guestCart.ts";
import { CartRuntimeContext } from "./CartRuntimeContext.ts";

type Props = {
  storeId: number;
  children: ReactNode;
};

function CartRuntimeProvider({ storeId, children }: Props) {
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    const guestToken = getGuestCartToken(storeId);

    if (!guestToken) {
      setCart(null);
      return;
    }

    try {
      setLoading(true);

      const nextCart = await getGuestCart(storeId, guestToken);

      setCart(nextCart);
    } catch (error) {
      console.error("장바구니 조회 실패", error);
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  const clearCart = useCallback(() => {
    setCart(null);
  }, []);

  useEffect(() => {
    const guestToken = getGuestCartToken(storeId);

    if (!guestToken) {
      return;
    }

    let cancelled = false;

    getGuestCart(storeId, guestToken)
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
  }, [storeId]);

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
