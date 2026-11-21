import {
  useEffect,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from "react";

import {
  type ComponentLayout,
  type FavoriteComponent,
  type LayoutComponent,
  type TemplateItem,
  type ComponentType,
  CONTAINER_TYPES,
  type ContainerType,
} from "../../../types/types";

import type { EditTab } from "../hooks/useEditComponentForm";
import EditBasicTab from "./tabs/EditBasicTab";
import EditStyleTab from "./tabs/EditStyleTab";
import EditCssTab from "./tabs/EditCssTab";
import ComponentLibraryPanel from "../librarypanel/ComponentLibraryPanel";
import { useLogin } from "../../../context/usehooks";
import { EditJsActionTab } from "./tabs/EditJsActionTab";
import type { StoreTemplateSettings } from "../../../types/globalTemplateType";

type Props = {
  components: LayoutComponent[];
  isMobile: boolean;
  showEditModal: boolean;
  setShowEditModal: Dispatch<SetStateAction<boolean>>;

  draftComponent?: LayoutComponent | null;
  updateDraftComponent?: (
    updater: (component: LayoutComponent) => LayoutComponent,
    recordHistory?: boolean,
  ) => void;

  selectedComponentIds: string[];

  /*
   * Undo / Redo가 실행될 때만 변경되는 값
   */
  editorSyncKey: number;

  editType: ComponentType;
  editComponentName: string;

  editStyle: CSSProperties;
  setEditStyle: Dispatch<SetStateAction<CSSProperties>>;

  editContentStyle: CSSProperties;
  setEditContentStyle: Dispatch<SetStateAction<CSSProperties>>;

  editCustomCss: string;
  setEditCustomCss: Dispatch<SetStateAction<string>>;

  resetEditPanelToSelected: () => void;

  favoriteComponents: FavoriteComponent[];
  addSelectedComponentToFavorites: () => void;
  insertFavoriteComponent: (favorite: FavoriteComponent) => void;
  removeFavoriteComponent: (favoriteId: string) => void;

  editLayout: ComponentLayout;
  setEditLayout: Dispatch<SetStateAction<ComponentLayout>>;
  onLayoutChange: (id: string, layout: Partial<ComponentLayout>) => void;

  templateFiles: {
    name: string;
    data: TemplateItem;
  }[];
  setTemplateFiles: (
    files: {
      name: string;
      data: TemplateItem;
    }[],
  ) => void;

  selectedTemplateId: string | null;
  setSelectedTemplateId: (id: string | null) => void;

  onImmediateChange: (
    updater: (component: LayoutComponent) => LayoutComponent,
  ) => void;

  onStyleApply: (
    target: "style" | "contentStyle",
    key: keyof CSSProperties,
    value: CSSProperties[keyof CSSProperties],
  ) => void;

  onCustomCssApply: (customCss: string) => void;

  saveEditedComponent: () => void;

  positionParentOptions: {
    id: string;
    label: string;
    disabled?: boolean;
  }[];
  onPositionParentChange: (parentId: string | null) => void;
  selectedGlobalArea: "HEADER" | "FOOTER" | null;
  templateSettings: StoreTemplateSettings | null;
  storeId: number;
};

function EditComponentPanel({
  components,
  isMobile,
  showEditModal,
  setShowEditModal,

  draftComponent,
  updateDraftComponent,

  selectedComponentIds,
  editorSyncKey,

  editType,
  editComponentName,

  editStyle,
  setEditStyle,
  editContentStyle,
  setEditContentStyle,

  editCustomCss,
  setEditCustomCss,

  resetEditPanelToSelected,

  favoriteComponents,
  addSelectedComponentToFavorites,
  insertFavoriteComponent,
  removeFavoriteComponent,

  editLayout,
  setEditLayout,
  onLayoutChange,

  templateFiles,
  setTemplateFiles,
  selectedTemplateId,
  setSelectedTemplateId,

  onImmediateChange,
  onStyleApply,
  onCustomCssApply,

  positionParentOptions,
  onPositionParentChange,
  selectedGlobalArea,
  templateSettings,
  storeId,
}: Props) {
  const { editTab, setEditTab } = useLogin();
  const isMultiSelected = selectedComponentIds?.length > 1;
  const primarySelectedId = selectedComponentIds.at(-1) ?? null;

  const tabMenus = [
    {
      key: "basic",
      label: "기본 설정",
    },
    {
      key: "style",
      label: "스타일",
    },
    {
      key: "css",
      label: "Custom CSS",
    },
    {
      key: "js-actions",
      label: "JS Actions",
    },
  ];

  useEffect(() => {
    if (!primarySelectedId || isMultiSelected) {
      return;
    }

    resetEditPanelToSelected();
  }, [
    editorSyncKey,
    resetEditPanelToSelected,
    primarySelectedId,
    isMultiSelected,
  ]);

  if (isMobile && !showEditModal) {
    return null;
  }

  const isChildrenComponent = (
    type: LayoutComponent["type"] | null | undefined,
  ): type is ContainerType => {
    return !!type && CONTAINER_TYPES.includes(type as ContainerType);
  };

  return (
    <>
      {isMobile && showEditModal && (
        <div
          className="modal-backdrop fade show"
          style={{
            zIndex: 1190,
          }}
          onClick={() => setShowEditModal(false)}
        />
      )}

      <aside
        className="editor-edit-panel"
        style={{
          display: "block",
          zIndex: 1200,
        }}
        tabIndex={-1}
      >
        {/* HEADER */}
        <div className="editor-edit-panel-header">
          <h5 className="modal-title">
            {isMultiSelected ? "멀티 셀렉션" : "컴포넌트 수정"}
          </h5>

          <div
            className="text-secondary"
            style={{
              fontSize: 12,
              marginTop: 2,
            }}
          >
            {isMultiSelected
              ? `${selectedComponentIds?.length}개 컴포넌트 선택됨`
              : primarySelectedId
                ? editComponentName || editType
                : "선택된 컴포넌트 없음"}
          </div>
        </div>

        {/* 모바일 닫기 */}
        {isMobile && (
          <button
            type="button"
            className="btn-close"
            onClick={() => {
              setShowEditModal(false);
            }}
          />
        )}

        {/* TAB */}
        {!isMultiSelected && (
          <div className="px-3 pt-3">
            <ul className="nav nav-tabs small">
              {tabMenus.map(({ key, label }) => (
                <li className="nav-item" key={key}>
                  <button
                    type="button"
                    className={`nav-link ${editTab === key ? "active" : ""}`}
                    onClick={() => setEditTab(key as EditTab)}
                  >
                    {label}
                    {(draftComponent?.jsActions?.length ?? 0) > 0 &&
                    key === "js-actions"
                      ? " (✓)"
                      : ""}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* BODY */}
        <div className="editor-edit-panel-body">
          {selectedGlobalArea ? (
            <div style={{ padding: 20 }}>
              <h3
                style={{
                  margin: "0 0 12px",
                  fontSize: 16,
                  fontWeight: 800,
                  color: "#8B5CF6",
                }}
              >
                {selectedGlobalArea === "HEADER" ? "공통 헤더" : "공통 푸터"}
              </h3>

              <p
                style={{
                  fontSize: 13,
                  color: "#64748b",
                  lineHeight: 1.7,
                }}
              >
                이 영역은 쇼핑몰 전체 페이지에 적용되는 공통 템플릿입니다.
              </p>

              <div
                style={{
                  marginTop: 20,
                  padding: 16,
                  borderRadius: 10,
                  background: "#f8fafc",
                  fontSize: 13,
                  color: "#334155",
                }}
              >
                {selectedGlobalArea === "HEADER"
                  ? "헤더를 편집하려면 아래 버튼을 누르세요."
                  : "푸터를 편집하려면 아래 버튼을 누르세요."}
              </div>

              <button
                type="button"
                onClick={() => {
                  const templateId =
                    selectedGlobalArea === "HEADER"
                      ? templateSettings?.headerTemplateId
                      : templateSettings?.footerTemplateId;

                  if (templateId == null) return;

                  window.open(
                    `/builder/store/${storeId}/template/${templateId}`,
                    "_blank",
                    "noopener,noreferrer",
                  );
                }}
                disabled={
                  (selectedGlobalArea === "HEADER"
                    ? templateSettings?.headerTemplateId
                    : templateSettings?.footerTemplateId) == null
                }
                style={{
                  width: "100%",
                  marginTop: 16,
                  padding: "12px 16px",
                  border: "none",
                  borderRadius: 10,
                  background: "#8B5CF6",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {selectedGlobalArea === "HEADER"
                  ? "헤더 편집하기 ↗"
                  : "푸터 편집하기 ↗"}
              </button>
            </div>
          ) : isMultiSelected ? (
            <div
              style={{
                padding: 16,
              }}
            >
              <div
                style={{
                  padding: 16,
                  border: "1px solid #dee2e6",
                  borderRadius: 8,
                  backgroundColor: "#f8f9fa",
                }}
              >
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  {selectedComponentIds?.length}개 컴포넌트 선택됨
                </div>

                <div
                  className="text-secondary"
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    lineHeight: 1.5,
                  }}
                >
                  여러 컴포넌트가 선택되어 있습니다.
                </div>
              </div>
            </div>
          ) : !primarySelectedId ? (
            <div
              className="text-secondary text-center"
              style={{
                padding: "40px 20px",
                fontSize: 13,
              }}
            >
              편집할 컴포넌트를 선택해주세요.
            </div>
          ) : (
            <>
              {/* 기본 설정 */}
              {editTab === "basic" &&
                (draftComponent && updateDraftComponent ? (
                  <>
                    <EditBasicTab
                      key={`${draftComponent.id}-${editorSyncKey}`}
                      component={draftComponent}
                      editLayout={editLayout}
                      setEditLayout={setEditLayout}
                      onLayoutChange={(layout) => {
                        if (!primarySelectedId) {
                          return;
                        }
                        onLayoutChange(primarySelectedId, layout);
                      }}
                      positionParentOptions={positionParentOptions}
                      onPositionParentChange={onPositionParentChange}
                      updateComponent={updateDraftComponent}
                    />
                  </>
                ) : (
                  <div
                    className="text-secondary text-center"
                    style={{
                      padding: "40px 20px",
                      fontSize: 13,
                    }}
                  >
                    편집 데이터를 불러오는 중입니다.
                  </div>
                ))}

              {editTab === "style" && (
                <EditStyleTab
                  editStyle={editStyle}
                  setEditStyle={setEditStyle}
                  editContentStyle={editContentStyle}
                  setEditContentStyle={setEditContentStyle}
                  savedStyle={draftComponent?.style ?? {}}
                  savedContentStyle={draftComponent?.contentStyle ?? {}}
                  editLayout={editLayout}
                  isParentComponent={isChildrenComponent(editType)}
                  setEditLayout={setEditLayout}
                  onLayoutChange={(layout) => {
                    if (!primarySelectedId) {
                      return;
                    }

                    onLayoutChange(primarySelectedId, layout);
                  }}
                  onApply={onStyleApply}
                />
              )}

              {editTab === "css" && (
                <EditCssTab
                  value={editCustomCss}
                  onValueChange={setEditCustomCss}
                  onApply={() => onCustomCssApply(editCustomCss)}
                />
              )}

              {editTab === "js-actions" && draftComponent && (
                <EditJsActionTab
                  components={components}
                  actions={draftComponent?.jsActions ?? []}
                  onChange={(jsActions) =>
                    updateDraftComponent?.((current) => ({
                      ...current,
                      jsActions,
                    }))
                  }
                />
              )}
            </>
          )}
        </div>

        {!isMultiSelected && primarySelectedId && (
          <div className="d-flex justify-content-end p-2">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setEditStyle({});
                setEditContentStyle({});

                onImmediateChange((component) => ({
                  ...component,
                  style: {},
                  contentStyle: {},
                }));
              }}
            >
              스타일 초기화
            </button>
          </div>
        )}

        <ComponentLibraryPanel
          favorites={favoriteComponents}
          hasSelectedComponent={selectedComponentIds.length === 1}
          onAddSelected={addSelectedComponentToFavorites}
          onInsert={insertFavoriteComponent}
          onRemove={removeFavoriteComponent}
          templateFiles={templateFiles}
          setTemplateFiles={setTemplateFiles}
          selectedTemplateId={selectedTemplateId}
          setSelectedTemplateId={setSelectedTemplateId}
        />
      </aside>
    </>
  );
}

export default EditComponentPanel;
