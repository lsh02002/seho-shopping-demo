import { useContext } from "react";
import { CartRuntimeContext } from "./CartRuntimeContext.ts";

export function useCartRuntime() {
  const context = useContext(CartRuntimeContext);

  if (!context) {
    throw new Error(
      "useCartRuntime must be used inside CartRuntimeProvider",
    );
  }

  return context;
}