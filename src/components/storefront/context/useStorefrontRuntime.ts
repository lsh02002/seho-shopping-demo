import { useContext } from "react";

import { StorefrontRuntimeContext } from "./StorefrontRuntimeContext.tsx";

export function useStorefrontRuntime() {
  const context = useContext(StorefrontRuntimeContext);

  if (!context) {
    throw new Error(
      "useStorefrontRuntime must be used inside StorefrontRuntimeProvider",
    );
  }

  return context;
}