import { Outlet, useParams } from "react-router-dom";

import StorefrontRuntimeProvider from "./context/StorefrontRuntimeProvider.tsx";
import CartRuntimeProvider from "./context/CartRuntimeProvider.tsx";
import { MypageTabProvider } from "./context/MypageTabProvider.tsx";

function StorefrontLayout() {
  const { storeId } = useParams();

  const parsedStoreId = Number(storeId);

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <StorefrontRuntimeProvider storeId={parsedStoreId} mode="storefront">
      <CartRuntimeProvider>
        <MypageTabProvider>
          <Outlet />
        </MypageTabProvider>
      </CartRuntimeProvider>
    </StorefrontRuntimeProvider>
  );
}

export default StorefrontLayout;
