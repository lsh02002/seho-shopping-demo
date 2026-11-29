import type { ReactNode } from "react";
import { useEffect } from "react";
import type { LayoutComponent } from "../../types/types";
import type { StoreTemplateSettings } from "../../types/globalTemplateType";

// 아래 Provider 및 Renderer import는
// 기존 ShoppingmallContent.tsx의 경로를 기준으로 옮겨주세요.
import StorefrontRuntimeProvider from "../storefront/context/StorefrontRuntimeProvider";
import MypageTabProvider from "../storefront/context/MypageTabProvider";
import CartRuntimeProvider from "../storefront/context/CartRuntimeProvider";
import ProductRuntimeProvider from "../storefront/context/ProductRuntimeProvider";
import StorefrontRenderer from "../storefront/StorefrontRenderer";

type GlobalArea = "HEADER" | "FOOTER";

type Props = {
  storeId: number;
  canvasWidth: number;
  isTemplateMode: boolean;
  publishedTemplates: {
    header: LayoutComponent[];
    footer: LayoutComponent[];
  } | null;
  templateSettings: StoreTemplateSettings | null;
  selectedGlobalArea: GlobalArea | null;
  setSelectedGlobalArea: (area: GlobalArea | null) => void;
  selectedComponentIds: string[];
  clearSelectedComponents: () => void;
  builderCanvas: ReactNode;
  builderPreviewProductDetail: React.ComponentProps<
    typeof ProductRuntimeProvider
  >["product"];
};

export default function BuilderPagePreview({
  storeId,
  canvasWidth,
  isTemplateMode,
  publishedTemplates,
  templateSettings,
  selectedGlobalArea,
  setSelectedGlobalArea,
  selectedComponentIds,
  clearSelectedComponents,
  builderCanvas,
  builderPreviewProductDetail,
}: Props) {
  const selectGlobalArea = (area: GlobalArea) => {
    clearSelectedComponents();
    setSelectedGlobalArea(area);
  };

  const openTemplateEditor = (area: GlobalArea) => {
    const templateId =
      area === "HEADER"
        ? templateSettings?.headerTemplateId
        : templateSettings?.footerTemplateId;

    if (templateId == null) return;

    window.open(
      `/builder/store/${storeId}/templateType/${area}/template/${templateId}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  useEffect(() => {
    if (selectedGlobalArea !== null && selectedComponentIds.length > 0) {
      setSelectedGlobalArea(null);
    }
  }, [selectedComponentIds, selectedGlobalArea, setSelectedGlobalArea]);

  const renderGlobalArea = (
    area: GlobalArea,
    components: LayoutComponent[],
  ) => {
    if (isTemplateMode || components.length === 0) return null;

    const isSelected = selectedGlobalArea === area;

    return (
      <div
        data-component-id={`global-${area}`}
        onClick={(event) => {
          event.stopPropagation();
          selectGlobalArea(area);
        }}
        onDoubleClick={() => openTemplateEditor(area)}
        style={{
          position: "relative",
          width: "100%",
          cursor: "pointer",
          scrollMarginTop: area === "HEADER" ? "150px" : undefined,
          outline: isSelected ? "2px solid #8B5CF6" : "2px solid transparent",
          outlineOffset: "2px",
        }}
      >
        {isSelected && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              zIndex: 20,
              padding: "4px 10px",
              background: "#8B5CF6",
              color: "#fff",
              fontSize: 11,
              fontWeight: 700,
              pointerEvents: "none",
            }}
          >
            {area}
          </div>
        )}

        <div style={{ pointerEvents: "none" }}>
          <StorefrontRenderer components={components} />
        </div>
      </div>
    );
  };

  return (
    <StorefrontRuntimeProvider storeId={storeId} mode="builder">
      <MypageTabProvider>
        <CartRuntimeProvider>
          <ProductRuntimeProvider product={builderPreviewProductDetail}>
            <div
              data-builder-page-preview
              style={{
                width: "100%",
                maxWidth: canvasWidth,
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: 0,
              }}
            >
              {publishedTemplates &&
                renderGlobalArea("HEADER", publishedTemplates.header)}

              <div
                onPointerDown={() => setSelectedGlobalArea(null)}
                style={{
                  width: "100%",
                  margin: 0,
                  padding: 0,
                }}
              >
                {builderCanvas}
              </div>

              {publishedTemplates &&
                renderGlobalArea("FOOTER", publishedTemplates.footer)}
            </div>
          </ProductRuntimeProvider>
        </CartRuntimeProvider>
      </MypageTabProvider>
    </StorefrontRuntimeProvider>
  );
}
