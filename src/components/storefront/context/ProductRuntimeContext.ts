import { createContext } from "react";
import type { StorefrontProduct, StorefrontProductVariant } from "../../../types/types.ts";

export type ProductRuntimeContextValue = {
  product: StorefrontProduct;
  selectedVariant: StorefrontProductVariant | null;
  setSelectedVariant: (
    variant: StorefrontProductVariant | null,
  ) => void;
  quantity: number;
  setQuantity: (quantity: number) => void;
};

export const ProductRuntimeContext =
  createContext<ProductRuntimeContextValue | null>(null);
