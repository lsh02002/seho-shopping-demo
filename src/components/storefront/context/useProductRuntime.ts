import { useContext } from "react";

import { ProductRuntimeContext } from "./ProductRuntimeContext.ts";

export function useProductRuntime() {
  const context = useContext(ProductRuntimeContext);

  if (!context) {
    throw new Error(
      "useProductRuntime must be used inside ProductRuntimeProvider",
    );
  }

  return context;
}
