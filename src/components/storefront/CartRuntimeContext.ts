import { createContext } from "react";

export type CartRuntimeContextValue = {
  totalQuantity: number;
  refreshCart: () => Promise<void>;
};

export const CartRuntimeContext =
  createContext<CartRuntimeContextValue | null>(null);