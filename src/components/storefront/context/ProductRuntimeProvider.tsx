import { useState, type ReactNode } from "react";

import type {
  StorefrontProduct,
  StorefrontProductVariant,
} from "../../../types/types.ts";
import { ProductRuntimeContext } from "./ProductRuntimeContext.ts";

type Props = {
  product: StorefrontProduct;
  children: ReactNode;
};

export function ProductRuntimeProvider({ product, children }: Props) {
  const [selectedVariant, setSelectedVariant] =
    useState<StorefrontProductVariant | null>(() => {
      const variants = product.variants ?? [];

      // 옵션이 정확히 1개인 경우에만 자동 선택
      if (variants.length === 1) {
        return variants[0];
      }

      return null;
    });

  const [quantity, setQuantity] = useState(1);

  const handleSetSelectedVariant = (
    variant: StorefrontProductVariant | null,
  ) => {
    setSelectedVariant(variant);

    if (!variant) {
      setQuantity(1);
      return;
    }

    setQuantity((current) =>
      Math.max(1, Math.min(current, variant.availableQuantity)),
    );
  };

  return (
    <ProductRuntimeContext.Provider
      value={{
        product,
        selectedVariant,
        setSelectedVariant: handleSetSelectedVariant,
        quantity,
        setQuantity,
      }}
    >
      {children}
    </ProductRuntimeContext.Provider>
  );
}

export default ProductRuntimeProvider;
