import { useCallback, useEffect, useState, type ReactNode } from "react";
import { getGuestCart, getGuestCartToken } from "../../api/cart-api";
import { CartRuntimeContext } from "./CartRuntimeContext";

type Props = {
  storeId: number;
  children: ReactNode;
};

function CartRuntimeProvider({ storeId, children }: Props) {
  const [totalQuantity, setTotalQuantity] = useState(0);

  const refreshCart = useCallback(async () => {
    const guestToken = getGuestCartToken(storeId);

    if (!guestToken) {
      setTotalQuantity(0);
      return;
    }

    try {
      const cart = await getGuestCart(storeId, guestToken);
      setTotalQuantity(cart.totalQuantity);
    } catch (error) {
      console.error("장바구니 조회 실패", error);
      setTotalQuantity(0);
    }
  }, [storeId]);

  useEffect(() => {
    const guestToken = getGuestCartToken(storeId);

    if (!guestToken) {
      return;
    }

    let cancelled = false;

    getGuestCart(storeId, guestToken)
      .then((cart) => {
        if (!cancelled) {
          setTotalQuantity(cart.totalQuantity);
        }
      })
      .catch((error) => {
        console.error("장바구니 조회 실패", error);

        if (!cancelled) {
          setTotalQuantity(0);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [storeId]);

  return (
    <CartRuntimeContext.Provider
      value={{
        totalQuantity,
        refreshCart,
      }}
    >
      {children}
    </CartRuntimeContext.Provider>
  );
}

export default CartRuntimeProvider;
