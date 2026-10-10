import { createContext } from "react";

export type StorefrontRuntimeMode = "builder" | "storefront";

export type StorefrontRuntimeContextValue = {
  storeId: number;
  mode: StorefrontRuntimeMode;
};

export const StorefrontRuntimeContext =
  createContext<StorefrontRuntimeContextValue | null>(null);
