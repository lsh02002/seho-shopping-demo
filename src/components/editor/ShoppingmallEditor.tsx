import type { EditorConfig } from "./registry/componentRegistry";
import { EditorConfigProvider } from "../../context/EditorConfigContext";
import CartRuntimeProvider from "../storefront/context/CartRuntimeProvider.tsx";
import { useParams } from "react-router-dom";
import ShoppingmallContent from "./ShoppingmallContent";
import StorefrontRuntimeProvider from "../storefront/context/StorefrontRuntimeProvider.tsx";
import ProductRuntimeProvider from "../storefront/context/ProductRuntimeProvider.tsx";
import { builderPreviewProduct } from "../storefront/builderPreviewProduct";

function ShoppingmallEditor({ config }: { config: EditorConfig }) {
  const { storeId, pageId, versionId } = useParams();

  const isValidParams =
    Number.isInteger(Number(storeId)) &&
    Number(storeId) > 0 &&
    Number.isInteger(Number(pageId)) &&
    Number(pageId) > 0 &&
    Number.isInteger(Number(versionId)) &&
    Number(versionId) > 0;

  if (!isValidParams) {
    return <div>잘못된 페이지 경로입니다.</div>;
  }

  return (
    <StorefrontRuntimeProvider storeId={Number(storeId)} mode="builder">
      <ProductRuntimeProvider product={builderPreviewProduct}>
        <CartRuntimeProvider storeId={Number(storeId)}>
          <EditorConfigProvider config={config}>
            <ShoppingmallContent
              storeId={Number(storeId)}
              pageId={Number(pageId)}
              versionId={Number(versionId)}
            />
          </EditorConfigProvider>
        </CartRuntimeProvider>
      </ProductRuntimeProvider>
    </StorefrontRuntimeProvider>
  );
}

export default ShoppingmallEditor;
