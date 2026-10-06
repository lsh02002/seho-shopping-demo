import { createContext } from "react";
import type { StorefrontProduct, StorefrontProductVariant } from "../../types/types";

export type ProductRuntimeContextValue = {
  product: StorefrontProduct;
  selectedVariant: StorefrontProductVariant | null;
  setSelectedVariant: (
    variant: StorefrontProductVariant | null,
  ) => void;
};

export const ProductRuntimeContext =
  createContext<ProductRuntimeContextValue | null>(null);
