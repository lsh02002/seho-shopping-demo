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
  const [quantity, setQuantity] = useState(1);

  const handleSetSelectedVariant = (
    variant: StorefrontProductVariant | null,
  ) => {
    setSelectedVariant(variant);
    setQuantity(1);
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
