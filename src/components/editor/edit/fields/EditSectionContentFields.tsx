import { memo, useEffect } from "react";
import type {
  GlobalSectionComponent,
  LayoutComponent,
} from "../../../../types/types";
import {
  applySectionOverrides,
  getSectionContentFields,
  getSectionEditableComponents,
} from "../../utils/sectionOverrideUtils";
import EditContentFieldFields from "./EditContentFieldFields";
import {
  getGlobalSectionHoverKey,
  setGlobalSectionHover,
  clearGlobalSectionHover,
} from "../../utils/globalSectionHover";
import { EditSectionImageUrlsFields } from "./EditSectionImageUrlsFields";
import EditStoreMenuLabelFields from "./EditStoreMenuLabelFields";

type Props = {
  component: GlobalSectionComponent;

  templateComponents: LayoutComponent[];

  updateComponent: (
    updater: (component: LayoutComponent) => LayoutComponent,
  ) => void;
};

function EditSectionContentFields({
  component,
  templateComponents,
  updateComponent,
}: Props) {
  useEffect(() => {
    return clearGlobalSectionHover;
  }, [component.id, component.props.templateId]);

  const effectiveComponents = applySectionOverrides(
    templateComponents,
    component.props.overrides,
  );

  const editableComponents = getSectionEditableComponents(effectiveComponents);

  const handleChange = (
    child: LayoutComponent,
    key: string,
    value: string | string[],
  ) => {
    updateComponent((prev) => {
      if (
        prev.type !== "globalSection" ||
        prev.id !== component.id ||
        prev.props.templateId !== component.props.templateId
      ) {
        return prev;
      }

      const overrides = prev.props.overrides ?? {};

      const currentOverride = overrides[child.id];

      return {
        ...prev,

        props: {
          ...prev.props,

          overrides: {
            ...overrides,

            [child.id]: {
              type: child.type,

              props: {
                ...(currentOverride?.type === child.type
                  ? currentOverride.props
                  : {}),

                [key]: value,
              },
            },
          },
        },
      };
    });
  };

  const handleResetComponent = (componentId: string) => {
    updateComponent((prev) => {
      if (
        prev.type !== "globalSection" ||
        prev.id !== component.id ||
        prev.props.templateId !== component.props.templateId
      ) {
        return prev;
      }

      const overrides = {
        ...prev.props.overrides,
      };

      delete overrides[componentId];

      return {
        ...prev,
        props: {
          ...prev.props,
          overrides,
        },
      };
    });
  };

  const handleResetAll = () => {
    updateComponent((prev) => {
      if (
        prev.type !== "globalSection" ||
        prev.id !== component.id ||
        prev.props.templateId !== component.props.templateId
      ) {
        return prev;
      }

      return {
        ...prev,
        props: {
          ...prev.props,
          overrides: {},
        },
      };
    });
  };

  const hasOverrides = Object.keys(component.props.overrides ?? {}).length > 0;

  return (
    <div className="mt-3">
      {/* 전체 초기화 */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <strong className="small">현재 섹션 내용 편집</strong>

        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={handleResetAll}
          disabled={!hasOverrides}
        >
          전체 초기화
        </button>
      </div>

      {editableComponents.length === 0 && (
        <div className="small text-muted">변경할 수 있는 내용이 없습니다.</div>
      )}

      {/* 편집 가능한 컴포넌트 */}
      {editableComponents.map((child) => {
        const fields = getSectionContentFields(child);

        const isOverridden =
          component.props.overrides?.[child.id]?.type === child.type;

        return (
          <div
            key={child.id}
            className="section-content-item border rounded p-2 mb-2"
            data-global-section-hover-key={getGlobalSectionHoverKey(
              [component.id],
              child.id,
            )}
            onMouseEnter={() => {
              setGlobalSectionHover([component.id], child.id);
            }}
            onMouseLeave={clearGlobalSectionHover}
          >
            {/* 입력 필드 */}
            {fields.map(({ key, field }) => {
              const props = child.props as Record<string, unknown>;

              const value = props[key];

              if (child.type === "storeMenu" && key === "labelHtml") {
                return (
                  <EditStoreMenuLabelFields
                    key={`${child.id}-${key}`}
                    items={child.props.items}
                    labelHtml={child.props.labelHtml}
                    onChange={(labelHtml) => {
                      handleChange(child, key, labelHtml);
                    }}
                  />
                );
              }

              // 갤러리 및 슬라이더 전용 이미지 편집기
              if (
                key === "urls" &&
                (child.type === "imageGallery" ||
                  child.type === "imageSlider" ||
                  child.type === "imageSwiperSlider")
              ) {
                return (
                  <EditSectionImageUrlsFields
                    key={`${child.id}-${key}`}
                    urls={
                      Array.isArray(value)
                        ? value.filter(
                            (url): url is string => typeof url === "string",
                          )
                        : []
                    }
                    onChange={(urls) => {
                      handleChange(child, key, urls);
                    }}
                  />
                );
              }

              return (
                <EditContentFieldFields
                  key={key}
                  name={`${child.id}-${key}`}
                  field={field}
                  value={
                    key === "urls" && Array.isArray(value)
                      ? (value[0] ?? "")
                      : value
                  }
                  onChange={(nextValue) => {
                    if (typeof nextValue !== "string") {
                      return;
                    }

                    handleChange(
                      child,
                      key,

                      key === "urls"
                        ? nextValue.trim()
                          ? [nextValue.trim()]
                          : []
                        : nextValue,
                    );
                  }}
                />
              );
            })}

            {/* 상태 및 개별 초기화 */}
            <div className="d-flex align-items-center justify-content-between mt-2">
              <small className="text-muted">
                {child.name || child.type}

                {isOverridden && (
                  <span className="badge bg-primary ms-1">수정됨</span>
                )}
              </small>

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                disabled={!isOverridden}
                onClick={() => handleResetComponent(child.id)}
              >
                초기화
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default memo(EditSectionContentFields);
