import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";

import StorefrontRenderer from "./StorefrontRenderer";
import StorefrontRuntimeProvider from "./context/StorefrontRuntimeProvider";
import CartRuntimeProvider from "./context/CartRuntimeProvider";
import MypageTabProvider from "./context/MypageTabProvider";

import {
  getPublishedStoreTemplates,
  type PublishedStoreTemplates,
} from "../../api/global-template-api";

function PublishedLayout({ storeId }: { storeId: number }) {
  const [templates, setTemplates] = useState<PublishedStoreTemplates | null>(
    null,
  );

  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getPublishedStoreTemplates(storeId)
      .then((data) => {
        if (active) {
          setTemplates(data);
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [storeId]);

  if (error) {
    return <div>레이아웃을 불러오지 못했습니다.</div>;
  }

  if (loading) {
    return <div>로딩 중...</div>;
  }

  return (
    <>
      <header>
        <StorefrontRenderer components={templates?.header ?? []} />
      </header>

      <main>
        <Outlet />
      </main>

      <footer>
        <StorefrontRenderer components={templates?.footer ?? []} />
      </footer>
    </>
  );
}

export default function StorefrontLayout() {
  const { storeId } = useParams();
  const parsedStoreId = Number(storeId);

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <StorefrontRuntimeProvider storeId={parsedStoreId} mode="storefront">
      <CartRuntimeProvider>
        <MypageTabProvider>
          <PublishedLayout key={parsedStoreId} storeId={parsedStoreId} />
        </MypageTabProvider>
      </CartRuntimeProvider>
    </StorefrontRuntimeProvider>
  );
}
