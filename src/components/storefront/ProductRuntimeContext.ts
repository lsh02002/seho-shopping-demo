import { createContext } from "react";
import type { StorefrontProduct } from "../../types/types";

export type ProductRuntimeContextValue = {
  product: StorefrontProduct;
};

export const ProductRuntimeContext =
  createContext<ProductRuntimeContextValue | null>(null);
