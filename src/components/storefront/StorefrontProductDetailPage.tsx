import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { EditorConfig } from "../../components/editor/registry/componentRegistry";

import { getStorefrontProduct } from "../../api/product-api";
import { getPublicStorefrontPage } from "../../api/storefrontpage-api";
import { parseStorefrontContent } from "../../api/storefrontcontent-api";

import type { LayoutComponent, StorefrontProduct } from "../../types/types";

import ProductRuntimeProvider from "./context/ProductRuntimeProvider.tsx";
import StorefrontRenderer from "./StorefrontRenderer";
import { EditorConfigProvider } from "../../context/EditorConfigContext";

function StorefrontProductDetailPage({ config }: { config: EditorConfig }) {
  const { storeId, slug } = useParams<{
    storeId: string;
    slug: string;
  }>();

  const parsedStoreId = Number(storeId);

  const invalidParams =
    !Number.isInteger(parsedStoreId) || parsedStoreId <= 0 || !slug;

  const [product, setProduct] = useState<StorefrontProduct | null>(null);

  const [components, setComponents] = useState<LayoutComponent[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (invalidParams || !slug) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(false);

      try {
        const [productData, pageData] = await Promise.all([
          getStorefrontProduct(parsedStoreId, slug),
          getPublicStorefrontPage(parsedStoreId, "product-detail"),
        ]);

        if (cancelled) {
          return;
        }

        const content = parseStorefrontContent(pageData.contentJson);

        setProduct(productData);
        setComponents(content.components);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("상품 상세 페이지 조회 실패", error);

        setError(true);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [invalidParams, parsedStoreId, slug]);

  if (invalidParams) {
    return <div>잘못된 상품 주소입니다.</div>;
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div className="spinner-border text-secondary" role="status">
          <span className="visually-hidden">상품을 불러오는 중입니다.</span>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return <div>상품을 불러올 수 없습니다.</div>;
  }

  return (
    <EditorConfigProvider config={config}>
      <ProductRuntimeProvider product={product}>
        <StorefrontRenderer components={components} />
      </ProductRuntimeProvider>
    </EditorConfigProvider>
  );
}

export default StorefrontProductDetailPage;
