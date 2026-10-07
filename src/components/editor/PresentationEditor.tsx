import type { EditorConfig } from "./registry/componentRegistry";
import { EditorConfigProvider } from "../../context/EditorConfigContext";
import CartRuntimeProvider from "../storefront/CartRuntimeProvider";
import { useParams } from "react-router-dom";
import PresentationContent from "./PresentationContent";
import StorefrontRuntimeProvider from "../storefront/StorefrontRuntimeProvider";
import ProductRuntimeProvider from "../storefront/ProductRuntimeProvider";
import { builderPreviewProduct } from "../storefront/builderPreviewProduct";

function PresentationEditor({ config }: { config: EditorConfig }) {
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
            <PresentationContent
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

export default PresentationEditor;
