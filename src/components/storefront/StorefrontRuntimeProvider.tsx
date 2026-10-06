import type { ReactNode } from "react";

import { StorefrontRuntimeContext } from "./StorefrontRuntimeContext";

type Props = {
  storeId: number;
  mode: "builder" | "storefront";
  children: ReactNode;
};

function StorefrontRuntimeProvider({ storeId, mode, children }: Props) {
  return (
    <StorefrontRuntimeContext.Provider value={{ storeId, mode }}>
      {children}
    </StorefrontRuntimeContext.Provider>
  );
}

export default StorefrontRuntimeProvider;
