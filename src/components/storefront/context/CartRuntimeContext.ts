import { createContext } from "react";
import type { CartResponse } from "../../../types/types.ts";

export type CartRuntimeContextValue = {
  cart: CartResponse | null;
  setCart: (cart: CartResponse | null) => void;
  totalQuantity: number;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  refreshCart: () => Promise<void>;
  clearCart: () => void;
};

export const CartRuntimeContext = createContext<CartRuntimeContextValue | null>(
  null,
);
