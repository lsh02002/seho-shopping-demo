import type { ReactNode } from "react";

import type { StorefrontProduct } from "../../types/types";
import { ProductRuntimeContext } from "./ProductRuntimeContext";

type Props = {
  product: StorefrontProduct;
  children: ReactNode;
};

export function ProductRuntimeProvider({ product, children }: Props) {
  return (
    <ProductRuntimeContext.Provider value={{ product }}>
      {children}
    </ProductRuntimeContext.Provider>
  );
}

export default ProductRuntimeProvider;
