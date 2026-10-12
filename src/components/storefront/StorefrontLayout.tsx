import { Outlet, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useLogin } from "../../context/usehooks";
import { useCartRuntime } from "./context/useCartRuntime.ts";

import StorefrontRuntimeProvider from "./context/StorefrontRuntimeProvider.tsx";
import { getCart } from "../../api/cart-api.ts";
import { MypageTabProvider } from "./context/MypageTabProvider.tsx";

function StorefrontLayout() {
  const { storeId } = useParams();
  const { isCustomerLogin } = useLogin();
  const { setCart } = useCartRuntime();
  const [error, setError] = useState(false);

  const parsedStoreId = Number(storeId);

  useEffect(() => {
    let cancelled = false;

    const loadCart = async () => {
      if (!isCustomerLogin) {
        return;
      }

      try {
        await getCart().then((res) => {
          setCart(res);
        });

        if (!cancelled) {
          setError(false);
        }
      } catch (error) {
        if (!cancelled) {
          setError(true);
          console.error("장바구니 조회 실패:", error);
        }
      }
    };

    void loadCart();

    return () => {
      cancelled = true;
    };
  }, [isCustomerLogin, setCart]);

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어 주소입니다.</div>;
  }

  if (error) {
    return <div>장바구니를 불러오는 중 오류가 발생했습니다.</div>;
  }

  return (
    <StorefrontRuntimeProvider storeId={parsedStoreId} mode="storefront">
      <MypageTabProvider>
        <Outlet />
      </MypageTabProvider>
    </StorefrontRuntimeProvider>
  );
}

export default StorefrontLayout;
