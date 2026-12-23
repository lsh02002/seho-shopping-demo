import type { PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useCallback } from "react";
import type { LayoutComponent } from "../../types/types";
import type { StoreTemplateSettings } from "../../types/types";

// 아래 Provider 및 Renderer import는
// 기존 ShoppingmallContent.tsx의 경로를 기준으로 옮겨주세요.
import StorefrontRuntimeProvider from "../storefront/context/StorefrontRuntimeProvider";
import MypageTabProvider from "../storefront/context/MypageTabProvider";
import CartRuntimeProvider from "../storefront/context/CartRuntimeProvider";
import ProductRuntimeProvider from "../storefront/context/ProductRuntimeProvider";
import StorefrontRenderer from "../storefront/StorefrontRenderer";
import {
  getGlobalSectionPath,
  setGlobalSectionHover,
  clearGlobalSectionHover,
} from "../editor/utils/globalSectionHover";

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

  const hoveredElementsRef = useRef<HTMLElement[]>([]);

  const clearCanvasHover = useCallback(() => {
    hoveredElementsRef.current.forEach((element) => {
      delete element.dataset.canvasHover;
    });

    hoveredElementsRef.current = [];

    clearGlobalSectionHover();
  }, []);

  useEffect(() => {
    return clearCanvasHover;
  }, [clearCanvasHover]);

  const handleCanvasHover = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      return;
    }

    const root = event.currentTarget;

    if (root.querySelector('[data-preview-mode="true"]')) {
      clearCanvasHover();
      return;
    }

    const target = event.target;

    if (!(target instanceof Element)) {
      clearCanvasHover();
      return;
    }

    let componentElement = target.closest<HTMLElement>("[data-component-id]");

    if (!componentElement || !root.contains(componentElement)) {
      clearCanvasHover();
      return;
    }

    // pointerEvents: none인 공통 영역 내부의 컴포넌트 감지
    const sharedComponents = Array.from(
      componentElement.querySelectorAll<HTMLElement>(
        "[data-shared-preview-content] [data-component-id]",
      ),
    ).reverse();

    const sharedTarget = sharedComponents.find((element) => {
      const box =
        element.querySelector<HTMLElement>(":scope > [data-layout-box]") ??
        element;

      const rect = box.getBoundingClientRect();

      return (
        rect.width > 0 &&
        rect.height > 0 &&
        getComputedStyle(box).visibility === "visible" &&
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      );
    });

    if (sharedTarget) {
      componentElement = sharedTarget;
    }

    const componentId = componentElement.dataset.componentId;

    if (!componentId) {
      clearCanvasHover();
      return;
    }

    // 공통 섹션 내부 컴포넌트인지 확인
    const sectionPath = getGlobalSectionPath(componentElement);

    if (sectionPath.length > 0) {
      // 일반 컴포넌트 호버 초기화
      if (hoveredElementsRef.current.length > 0) {
        clearCanvasHover();
      }

      // 캔버스 + 레이어 패널 + 오른쪽 에디터
      setGlobalSectionHover(sectionPath, componentId);

      return;
    }

    // 일반 컴포넌트로 이동했을 때
    clearGlobalSectionHover();

    const layoutBox =
      componentElement.querySelector<HTMLElement>(
        ":scope > [data-layout-box]",
      ) ?? componentElement;

    // 해당 레이어 항목 검색
    const hoveredComponent = componentElement;

    const layerElements = Array.from(
      document.querySelectorAll<HTMLElement>(
        `[data-layer-component-id="${CSS.escape(componentId)}"]`,
      ),
    ).filter((element) => {
      const instanceId = element.dataset.sectionInstanceId;

      // 기존 레이어 패널
      if (!instanceId) {
        return true;
      }

      // 오른쪽 공통 섹션 편집기
      return Boolean(
        hoveredComponent.closest(
          `[data-component-id="${CSS.escape(instanceId)}"]`,
        ),
      );
    });

    const nextElements = [layoutBox, ...Array.from(layerElements)];

    // 동일한 컴포넌트라면 중복 처리하지 않음
    if (
      hoveredElementsRef.current.length === nextElements.length &&
      nextElements.every(
        (element, index) => element === hoveredElementsRef.current[index],
      )
    ) {
      return;
    }

    clearCanvasHover();

    nextElements.forEach((element) => {
      element.dataset.canvasHover = "true";
    });

    hoveredElementsRef.current = nextElements;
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

        <div data-shared-preview-content style={{ pointerEvents: "none" }}>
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
              onPointerMoveCapture={handleCanvasHover}
              onPointerLeave={clearCanvasHover}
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
