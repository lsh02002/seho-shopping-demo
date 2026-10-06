import { useState, type ReactNode } from "react";

import type {
  StorefrontProduct,
  StorefrontProductVariant,
} from "../../types/types";
import { ProductRuntimeContext } from "./ProductRuntimeContext";

type Props = {
  product: StorefrontProduct;
  children: ReactNode;
};

export function ProductRuntimeProvider({ product, children }: Props) {
  const [selectedVariant, setSelectedVariant] =
    useState<StorefrontProductVariant | null>(null);
  return (
    <ProductRuntimeContext.Provider
      value={{ product, selectedVariant, setSelectedVariant }}
    >
      {children}
    </ProductRuntimeContext.Provider>
  );
}

export default ProductRuntimeProvider;
