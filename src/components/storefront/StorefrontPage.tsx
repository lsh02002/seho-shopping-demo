import { useEffect, useState } from "react";
import CartRuntimeProvider from "./CartRuntimeProvider";
import { useParams } from "react-router-dom";

import { parseStorefrontContent } from "../../api/storefrontcontent-api";

import type { LayoutComponent } from "../../types/types";

import StorefrontRenderer from "./StorefrontRenderer";
import { getPublicStorefrontPage } from "../../api/storefrontpage-api";
import StorefrontRuntimeProvider from "./StorefrontRuntimeProvider";

function StorefrontPage() {
  const { storeId, slug } = useParams<{
    storeId: string;
    slug: string;
  }>();

  const parsedStoreId = Number(storeId);

  const invalidParams =
    !Number.isInteger(parsedStoreId) || parsedStoreId <= 0 || !slug;

  const [components, setComponents] = useState<LayoutComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (invalidParams) {
      return;
    }

    let cancelled = false;

    const loadPage = async () => {
      try {
        const page = await getPublicStorefrontPage(parsedStoreId, slug);

        if (cancelled) {
          return;
        }

        const content = parseStorefrontContent(page.contentJson);

        setComponents(content.components);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("스토어 페이지 불러오기 실패", error);
        setError(true);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadPage();

    return () => {
      cancelled = true;
    };
  }, [parsedStoreId, slug, invalidParams]);

  if (invalidParams) {
    return <div>잘못된 스토어 페이지 주소입니다.</div>;
  }

  if (loading) {
    return <div>페이지를 불러오는 중입니다.</div>;
  }

  if (error) {
    return <div>페이지를 불러올 수 없습니다.</div>;
  }

  return (
    <StorefrontRuntimeProvider storeId={parsedStoreId} mode="storefront">
      <CartRuntimeProvider storeId={parsedStoreId}>
        <StorefrontRenderer components={components} />
      </CartRuntimeProvider>
    </StorefrontRuntimeProvider>
  );
}

export default StorefrontPage;
