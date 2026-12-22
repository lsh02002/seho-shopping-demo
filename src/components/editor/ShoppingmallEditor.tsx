import type { EditorConfig } from "./registry/componentRegistry";
import type { GlobalTemplateType } from "../../types/types.ts";
import { EditorConfigProvider } from "../../context/EditorConfigContext";
import CartRuntimeProvider from "../storefront/context/CartRuntimeProvider.tsx";
import { useParams } from "react-router-dom";
import ShoppingmallContent from "./ShoppingmallContent";
import StorefrontRuntimeProvider from "../storefront/context/StorefrontRuntimeProvider.tsx";

function ShoppingmallEditor({ config }: { config: EditorConfig }) {
  const { storeId, pageId, versionId, pageType, templateId, templateType } =
    useParams();
  const isTemplateMode = templateId !== undefined;

  const validId = (value: string | undefined) => {
    if (!value) return false;

    const id = Number(value);
    return Number.isInteger(id) && id > 0;
  };

  const isValidParams = isTemplateMode
    ? validId(storeId) && validId(templateId)
    : validId(storeId) &&
      validId(pageId) &&
      (validId(versionId) || versionId === "-1");

  if (!isValidParams) {
    return <div>잘못된 페이지 경로입니다.</div>;
  }

  return (
    <StorefrontRuntimeProvider storeId={Number(storeId)} mode="builder">
      <CartRuntimeProvider>
        <EditorConfigProvider config={config}>
          <ShoppingmallContent
            key={
              isTemplateMode
                ? `template-${storeId}-${templateId}`
                : `page-${storeId}-${pageId}-${versionId}`
            }
            editorTarget={
              isTemplateMode
                ? {
                    mode: "TEMPLATE",
                    templateId: Number(templateId),
                    templateType: templateType as GlobalTemplateType,
                  }
                : {
                    mode: "PAGE",
                    pageId: Number(pageId),
                    versionId: Number(versionId),
                  }
            }
            storeId={Number(storeId)}
            pageId={isTemplateMode ? 0 : Number(pageId)}
            versionId={isTemplateMode ? 0 : Number(versionId)}
            pageType={
              isTemplateMode
                ? "HOME"
                : (pageType as
                    | "PRODUCT_DETAIL"
                    | "LANDING"
                    | "HOME"
                    | "MYPAGE"
                    | "CATEGORY"
                    | "LOGIN"
                    | "SIGNUP"
                    | "CUSTOM")
            }
          />
        </EditorConfigProvider>
      </CartRuntimeProvider>
    </StorefrontRuntimeProvider>
  );
}

export default ShoppingmallEditor;
