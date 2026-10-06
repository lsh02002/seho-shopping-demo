import { Outlet, useParams } from "react-router-dom";

import StorefrontRuntimeProvider from "./StorefrontRuntimeProvider";
import CartRuntimeProvider from "./CartRuntimeProvider";

function StorefrontLayout() {
  const { storeId } = useParams();

  const parsedStoreId = Number(storeId);

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <StorefrontRuntimeProvider storeId={parsedStoreId} mode="storefront">
      <CartRuntimeProvider storeId={parsedStoreId}>
        <Outlet />
      </CartRuntimeProvider>
    </StorefrontRuntimeProvider>
  );
}

export default StorefrontLayout;
