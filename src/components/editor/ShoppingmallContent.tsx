import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import BuilderCanvas from "../canvas/BuilderCanvas";
import LayerPanel from "./layerpanel/LayerPanel";
import ProjectToolbar from "./toolbar/ProjectToolbar";
import AutoSaveRestoreModal from "./modals/AutoSaveRestoreModal";
import ProjectCssModal from "./modals/ProjectCssModal";
import LayoutEditorStyles from "./styles/LayoutEditorStyles";
import { useComponentHistory } from "./hooks/useComponentHistory";
import { useComponentDragDrop } from "./hooks/useComponentDragDrop";
import { useMediaQuery } from "./hooks/useMediaQuery";
import { useAutoSave } from "./hooks/useAutoSave";
import type { LayoutComponent, ServerSaveStatus } from "../../types/types";
import { useCreateComponentForm } from "./hooks/useCreateComponentForm";
import CreateComponentModal from "./create/CreateComponentModal";
import { useEditComponentForm } from "./hooks/useEditComponentForm";
import EditComponentPanel from "./edit/EditComponentPanel";
import { useFavoriteComponents } from "./hooks/useFavoriteComponents";
import { useEditorShortcuts } from "./hooks/useEditorShortcuts";
import { useProjectFiles } from "./hooks/useProjectFiles";
import { useTemplates } from "./hooks/useTemplates";
import { collectComponentCustomCss } from "./utils/customCssUtils";
import { filterLayerComponents } from "./utils/componentSearch";
import { type TemplateItem } from "../../types/types";

import { data } from "../../data/data";
import { useComponentActions } from "./hooks/useComponentActions";
import { useSnapLayout } from "./hooks/useSnapLayout";

import type { CanvasViewport, LeftPanelTab } from "../../types/types";
import { usePositionParent } from "./hooks/usePositionParent";
import ComponentPanel from "./componentpanel/ComponentPanel";
import { findComponentRecursive } from "./utils/componentTree";
import { useEditorConfig, useLogin } from "../../context/usehooks";
import ComponentCodeModal from "../editor/codeeditormodal/ComponentCodeModal";
import { resetBuilderState } from "./utils/builderState";
import BuilderConsolePanel from "../editor/builderconsolepanel/BuilderConsolePanel";
import {
  getPageVersion,
  savePageVersion,
  publishPageVersion,
  createPageVersion,
} from "../../api/admin-storefrontpage-api.ts";
import { parseStorefrontContent } from "../../api/storefrontcontent-api";
import { ProductRuntimeProvider } from "../storefront/context/ProductRuntimeProvider.tsx";
import { builderPreviewProductDetail } from "../storefront/template/builderPreviewProductDetail.ts";
import StorefrontRuntimeProvider from "../storefront/context/StorefrontRuntimeProvider.tsx";
import CartRuntimeProvider from "../storefront/context/CartRuntimeProvider.tsx";
import { useNavigate } from "react-router-dom";
import type {
  EditorTarget,
  GlobalTemplate,
} from "../../types/globalTemplateType.ts";
import {
  getGlobalTemplate,
  saveGlobalTemplate,
  publishGlobalTemplate,
} from "../../api/admin-global-template-api";
import { MypageTabProvider } from "../storefront/context/MypageTabProvider.tsx";
import type { ComponentRegistry } from "./registry/componentRegistry.ts";
import { createDefaultHomeTemplate } from "../storefront/template/homeTemplate.ts";
import { createDefaultProductDetailTemplate } from "../storefront/template/productDetailTemplate.ts";
import { createDefaultMypageTemplate } from "../storefront/template/mypageTemplate.ts";
import { createDefaultLoginTemplate } from "../storefront/template/loginTemplate.ts";
import { createDefaultSignupTemplate } from "../storefront/template/signupTemplate.ts";

import StorefrontRenderer from "../storefront/StorefrontRenderer";

import {
  getPublishedStoreTemplates,
  type PublishedStoreTemplates,
} from "../../api/global-template-api";
import { getStoreTemplateSettings } from "../../api/admin-global-template-api";
import type { StoreTemplateSettings } from "../../types/globalTemplateType";

function ShoppingmallContent({
  storeId,
  pageId,
  pageType,
  versionId,
  editorTarget = { mode: "PAGE", pageId, versionId },
}: {
  storeId: number;
  pageId: number;
  pageType:
    | "PRODUCT_DETAIL"
    | "LANDING"
    | "HOME"
    | "MYPAGE"
    | "CATEGORY"
    | "LOGIN"
    | "CUSTOM";
  versionId: number;
  editorTarget?: EditorTarget;
}) {
  const navigate = useNavigate();
  const isTemplateMode = editorTarget.mode === "TEMPLATE";
  const templateId =
    editorTarget.mode === "TEMPLATE" ? editorTarget.templateId : null;
  const [editingTemplate, setEditingTemplate] = useState<GlobalTemplate | null>(
    null,
  );

  const [selectedGlobalArea, setSelectedGlobalArea] = useState<
    "HEADER" | "FOOTER" | null
  >(null);
  const [templateSettings, setTemplateSettings] =
    useState<StoreTemplateSettings | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { components: componentRegistry } = useEditorConfig();
  const [previewMode, setPreviewMode] = useState(false);

  const [publishedTemplates, setPublishedTemplates] =
    useState<PublishedStoreTemplates | null>(null);

  const [serverSaveStatus, setServerSaveStatus] =
    useState<ServerSaveStatus>("idle");
  const [publishing, setPublishing] = useState(false);
  const loadedRef = useRef(false);

  const { canvasViewport, setCanvasViewport } = useLogin();

  const canvasWidthMap: Record<CanvasViewport, number> = {
    desktop: 1100,
    tablet: 768,
    mobile: 420,
  };

  const canvasWidth = canvasWidthMap[canvasViewport];

  const [templateFiles, setTemplateFiles] = useState<
    { name: string; data: TemplateItem }[]
  >([]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null,
  );

  const [selectedComponentIds, setSelectedComponentIds] = useState<string[]>(
    [],
  );

  const [editorSyncKey, setEditorSyncKey] = useState(0);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const {
    newType,
    setNewType,
    newComponentName,
    setNewComponentName,
    resetCreateForm,
    makeNewComponent,
    makeComponentByType,
    newProps,
    setNewProps,
    changeNewType,
  } = useCreateComponentForm(componentRegistry);

  const [showEditModal, setShowEditModal] = useState(
    () => window.innerWidth > 767.98,
  );

  const [showComponentCodeModal, setShowComponentCodeModal] = useState(false);

  const {
    components,
    commitHistory,
    setComponents,
    resetHistory,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useComponentHistory({
    initialComponents: data,
    selectedComponentIds,
    setSelectedComponentIds,
  });

  const {
    draftComponent,
    editType,
    editStyle,
    setEditStyle,
    editContentStyle,
    setEditContentStyle,
    editCustomCss,
    setEditCustomCss,
    editComponentName,
    loadComponentToEdit,
    editLayout,
    setEditLayout,
    updateDraftComponent,
    resetEditForm,
  } = useEditComponentForm({ setComponents });

  useEffect(() => {
    if (isTemplateMode) {
      return;
    }

    let cancelled = false;

    getPublishedStoreTemplates(storeId)
      .then((result) => {
        if (cancelled) return;

        setPublishedTemplates(result);
      })
      .catch((error) => {
        if (cancelled) return;

        console.error("공통 헤더·푸터 미리보기 조회 실패:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [storeId, isTemplateMode]);

  function createDefaultPageTemplate(
    componentRegistry: ComponentRegistry,
    storeId: number,
    pageType:
      | "PRODUCT_DETAIL"
      | "LANDING"
      | "HOME"
      | "MYPAGE"
      | "CATEGORY"
      | "LOGIN"
      | "SIGNUP"
      | "CUSTOM",
  ): LayoutComponent[] {
    switch (pageType) {
      case "HOME":
        return createDefaultHomeTemplate(componentRegistry, storeId);

      case "PRODUCT_DETAIL":
        return createDefaultProductDetailTemplate(componentRegistry);

      case "MYPAGE":
        return createDefaultMypageTemplate(componentRegistry, storeId);

      case "LOGIN":
        return createDefaultLoginTemplate(componentRegistry, storeId);

      case "SIGNUP":
        return createDefaultSignupTemplate(componentRegistry, storeId);
    }
    return [];
  }

  const handleResetToDefault = useCallback(() => {
    if (isTemplateMode) return;
    const components = createDefaultPageTemplate(
      componentRegistry,
      storeId,
      pageType,
    );

    if (components === null) {
      window.alert("현재 페이지 유형은 기본 템플릿을 지원하지 않습니다.");
      return;
    }

    const confirmed = window.confirm(
      "현재 편집 중인 내용을 기본 템플릿으로 초기화하시겠습니까?\n게시 전 변경 사항은 사라집니다.",
    );

    if (!confirmed) return;

    resetHistory(components);
    setSelectedComponentIds([]);
    setServerSaveStatus("idle");
  }, [
    componentRegistry,
    storeId,
    pageType,
    isTemplateMode,
    resetHistory,
    setSelectedComponentIds,
    setServerSaveStatus,
  ]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        if (templateId !== null) {
          // 템플릿 편집 모드
          const template = await getGlobalTemplate(storeId, templateId);
          if (cancelled) return;
          setEditingTemplate(template);

          const content = parseStorefrontContent(template.contentJson);
          resetHistory(content.components);
        } else {
          // 일반 페이지 편집 모드
          const version = await getPageVersion(storeId, pageId, versionId);
          if (cancelled) return;

          const content = parseStorefrontContent(version.contentJson);
          resetHistory(content.components);
        }

        if (cancelled) return;

        setSelectedComponentIds([]);
        setServerSaveStatus("saved");
        loadedRef.current = true;
      } catch (error) {
        if (cancelled) return;

        console.error("편집 대상 불러오기 실패", error);

        setLoadError("편집 대상을 불러오지 못했습니다.");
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
  }, [
    storeId,
    pageId,
    versionId,
    templateId,
    resetHistory,
    setSelectedComponentIds,
  ]);

  useEffect(() => {
    if (isTemplateMode) return;

    let cancelled = false;

    getStoreTemplateSettings(storeId)
      .then((data) => {
        if (!cancelled) {
          setTemplateSettings(data);
        }
      })
      .catch((error) => {
        console.error("헤더·푸터 설정 조회 실패:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [storeId, isTemplateMode]);

  useEffect(() => {
    if (!loadedRef.current) {
      return;
    }
    setServerSaveStatus((current) => (current === "saved" ? "idle" : current));
  }, [components]);

  useEffect(() => {
    if (!draftComponent) {
      return;
    }

    const component = findComponentRecursive(components, draftComponent.id);

    if (component) {
      return;
    }

    resetEditForm();
  }, [components, draftComponent, resetEditForm]);

  const [snapEnabled, setSnapEnabled] = useState(true);
  const [gridSize, setGridSize] = useState(10);

  const [insertTarget, setInsertTarget] = useState<{
    parentId: string | null;
    index: number;
  } | null>(null);

  const [leftPanelTab, setLeftPanelTab] = useState<LeftPanelTab>("slides");

  const [showLayerPanel, setShowLayerPanel] = useState(
    () => window.innerWidth > 768,
  );

  const [layerSearch, setLayerSearch] = useState("");

  const [projectCustomCss, setProjectCustomCss] = useState("");

  const [showProjectCssModal, setShowProjectCssModal] = useState(false);

  const [projectCssDraft, setProjectCssDraft] = useState("");

  const {
    lastAutoSavedAt,
    restoreData,
    showRestoreModal,
    setAutoSaveBaseline,
    discardAutoSave,
    restoreAutoSave,
  } = useAutoSave({
    storageKey: isTemplateMode
      ? `builder-template-${storeId}-${templateId}`
      : `page-${storeId}-${pageId}-${versionId}`,
    enabled: !loading && !loadError,
    components,
    projectCustomCss,
    resetHistory,
    setProjectCustomCss,
    setSelectedComponentIds,
  });

  const isMobile = useMediaQuery("(max-width: 767.98px)");

  const {
    favoriteComponents,
    setFavoriteComponents,
    addSelectedComponentToFavorites,
    insertFavoriteComponent,
    removeFavoriteComponent,
  } = useFavoriteComponents({
    componentRegistry,
    components,
    selectedComponentIds,
    commitHistory,
    setSelectedComponentIds,
  });

  useEditorShortcuts({
    components,
    selectedComponentIds,
    commitHistory,
    setSelectedComponentIds,
  });

  const { hasUnsavedChanges, saveProjectFile, loadProjectFile } =
    useProjectFiles({
      componentRegistry,
      components,
      projectCustomCss,
      setProjectCustomCss,
      resetHistory,
      setSelectedComponentIds,
      setAutoSaveBaseline,
    });

  const { loadTemplateFile, saveProjectTemplate, saveSelectedTemplate } =
    useTemplates({
      components,
      selectedComponentIds,
      commitHistory,
      setSelectedComponentIds,
    });

  const { snapLayout } = useSnapLayout({
    snapEnabled,
    gridSize,
  });

  const filteredLayerComponents = useMemo(
    () => filterLayerComponents(componentRegistry, components, layerSearch),
    [componentRegistry, components, layerSearch],
  );

  const templates = useMemo(
    () => templateFiles.map((file) => file.data),
    [templateFiles],
  );

  const {
    openCreateModal,
    closeCreateModal,
    createComponent,
    deleteComponent,
    copyComponent,
    scrollToCanvasComponent,
    selectComponent,
    editComponent,
    resetEditPanelToSelected,
    saveEditedComponent,
    dropTemplate,
    updateLayout,
    updateSelectedComponentImmediate,
    handleStyleApply,
    handleCustomCssApply,
  } = useComponentActions({
    components,
    draftComponent,
    selectedComponentIds,
    setSelectedComponentIds,
    showEditModal,
    setShowEditModal,
    setShowCreateModal,
    insertTarget,
    setInsertTarget,
    setNewType,
    resetCreateForm,
    makeNewComponent,
    loadComponentToEdit,
    commitHistory,
    setComponents,
    setFavoriteComponents,
    templates,
    selectedTemplateId,
    setSelectedTemplateId,
    setEditLayout,
    snapLayout,
    resetEditForm,
  });

  const {
    draggingIds,
    droppedIds,
    activeDropTarget,
    setDraggingIds,
    setDroppedIds,
    setActiveDropTarget,
    handleDragStart,
    handleDragEnd,
    handlePointerDragStart,
    handlePointerDragMove,
    handlePointerDragEnd,
    handlePointerDragCancel,
    handleDrop,
  } = useComponentDragDrop({
    components,
    layerSearch,
    selectedComponentIds,
    dropTemplate,
    commitHistory,
    makeComponentByType,
    setSelectedComponentIds,
  });

  const { positionParentOptions, handlePositionParentChange } =
    usePositionParent({
      components,
      selectedComponentIds,
      setEditLayout,
      updateLayout,
    });

  const handleServerSave = useCallback(async () => {
    if (!loadedRef.current) throw new Error("편집 대상이 로딩되지 않았습니다.");
    setServerSaveStatus("saving");
    try {
      if (templateId !== null) {
        if (!editingTemplate) throw new Error("템플릿 정보가 없습니다.");
        const updated = await saveGlobalTemplate(
          storeId,
          templateId,
          components,
          editingTemplate.version,
        );
        setEditingTemplate(updated);
      } else {
        await savePageVersion(storeId, pageId, versionId, components);
      }
      setServerSaveStatus("saved");
    } catch (error) {
      setServerSaveStatus("error");
      console.error("편집 대상 저장 실패", error);
      throw error;
    }
  }, [storeId, pageId, versionId, templateId, editingTemplate, components]);

  const handlePublish = useCallback(async () => {
    if (publishing) return;
    setPublishing(true);
    try {
      await handleServerSave();
      if (templateId !== null) {
        const published = await publishGlobalTemplate(storeId, templateId);
        setEditingTemplate(published);
        alert("공통 템플릿이 게시되었습니다.");
      } else {
        const newVersion = await createPageVersion(storeId, pageId, components);
        await publishPageVersion(storeId, pageId, newVersion.id);
        navigate(`/admin/store/${storeId}/storefront`, { replace: true });
        alert("페이지가 게시되었습니다.");
      }
    } catch (error) {
      console.error("게시 실패", error);
      alert("게시에 실패했습니다.");
    } finally {
      setPublishing(false);
    }
  }, [
    publishing,
    handleServerSave,
    templateId,
    storeId,
    pageId,
    components,
    navigate,
  ]);

  const handleUndo = useCallback(() => {
    undo();
    setEditorSyncKey((prev) => prev + 1);
  }, [undo]);

  const handleRedo = useCallback(() => {
    redo();
    setEditorSyncKey((prev) => prev + 1);
  }, [redo]);

  const componentCustomCss = useMemo(
    () => collectComponentCustomCss(components),
    [components],
  );

  const handleCreateNewProject = useCallback(() => {
    if (
      !confirm(
        "현재 프로젝트의 편집 내용이 초기화됩니다. 새 프로젝트를 생성하시겠습니까?",
      )
    ) {
      return;
    }

    setComponents([]);

    setSelectedComponentIds([]);
    setDraggingIds([]);
    setDroppedIds([]);

    resetBuilderState();
  }, [setComponents, setDraggingIds, setDroppedIds]);

  const openProjectCssModal = useCallback(() => {
    setProjectCssDraft(projectCustomCss);
    setShowProjectCssModal(true);
  }, [projectCustomCss]);

  const closeProjectCssModal = useCallback(() => {
    setShowProjectCssModal(false);
  }, []);

  const saveProjectCustomCss = useCallback(() => {
    setProjectCustomCss(projectCssDraft);
    setShowProjectCssModal(false);
  }, [projectCssDraft]);

  const openLayerPanel = useCallback(() => {
    setShowLayerPanel(true);
  }, []);

  const closeLayerPanel = useCallback(() => {
    setShowLayerPanel(false);
  }, []);

  const builderCanvas = (
    <BuilderCanvas
      previewMode={previewMode}
      canvasWidth={canvasWidth}
      isMobile={isMobile}
      components={components}
      droppedIds={droppedIds}
      selectedComponentIds={selectedComponentIds}
      draggingIds={draggingIds}
      layerSearch={layerSearch}
      activeDropTarget={activeDropTarget}
      setActiveDropTarget={setActiveDropTarget}
      onLayoutChange={updateLayout}
      onSelect={selectComponent}
      onEdit={editComponent}
      onCopy={copyComponent}
      onDelete={deleteComponent}
      onCreate={openCreateModal}
      onDrop={handleDrop}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onPointerDragStart={handlePointerDragStart}
      onPointerDragMove={handlePointerDragMove}
      onPointerDragEnd={handlePointerDragEnd}
      onPointerDragCancel={handlePointerDragCancel}
      snapLayout={snapLayout}
    />
  );

  if (loading) return <div role="status">편집 대상을 불러오는 중...</div>;
  if (loadError) return <div role="alert">{loadError}</div>;

  return (
    <>
      <LayoutEditorStyles />
      {isTemplateMode && (
        <div
          style={{
            position: "fixed",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1500,
            padding: "6px 14px",
            background: "#172554",
            color: "white",
            borderRadius: 8,
            pointerEvents: "none",
          }}
        >
          공통 템플릿 편집 · {editingTemplate?.name ?? templateId} (
          {editingTemplate?.type})
        </div>
      )}
      {/* 프로젝트 전체 CSS */}
      <style>{projectCustomCss}</style>
      {/* 컴포넌트별 CSS */}
      <style>{componentCustomCss}</style>
      {/* 모바일에서 레이어 패널이 열려있을 때, 뒤쪽 클릭 방지용 백드롭 */}
      {isMobile && showLayerPanel && (
        <div
          className="editor-panel-backdrop"
          onClick={() => {
            closeLayerPanel();
          }}
        />
      )}
      {showLayerPanel && (
        <aside
          className="editor-left-panel"
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            bottom: 0,
            width: 280,
            zIndex: 1200,
            background: "#fff",
            borderRight: "1px solid #dee2e6",
            paddingTop: 30,

            display: "flex",
            flexDirection: "column",

            // 중요
            height: "100vh",
            overflow: "hidden",
          }}
        >
          {/* 탭 영역 */}
          <div
            className="editor-left-panel-tabs"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 4,
              padding: 8,
              borderBottom: "1px solid #dee2e6",
              flexShrink: 0,
              background: "#fff",
              position: "relative",
              zIndex: 10,
            }}
          >
            <button
              type="button"
              className={`btn btn-sm ${
                leftPanelTab === "layers" ? "btn-dark" : "btn-outline-secondary"
              }`}
              style={{ flex: 1 }}
              onClick={() => setLeftPanelTab("layers")}
            >
              레이어
            </button>

            <button
              type="button"
              className={`btn btn-sm ${
                leftPanelTab === "components"
                  ? "btn-dark"
                  : "btn-outline-secondary"
              }`}
              style={{ flex: 1 }}
              onClick={() => setLeftPanelTab("components")}
            >
              새컴포넌트
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={closeLayerPanel}
            >
              ×
            </button>
          </div>

          {/* 탭 콘텐츠 */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflow: "auto",
              position: "relative",
            }}
          >
            {leftPanelTab === "components" ? (
              <ComponentPanel />
            ) : (
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                }}
              >
                <LayerPanel
                  previewMode={previewMode}
                  visible
                  components={filteredLayerComponents}
                  selectedComponentIds={selectedComponentIds}
                  draggingIds={draggingIds}
                  search={layerSearch}
                  activeDropTarget={activeDropTarget}
                  scrollToCanvasComponent={scrollToCanvasComponent}
                  setSelectedComponentIds={setSelectedComponentIds}
                  onSearchChange={setLayerSearch}
                  onSelect={selectComponent}
                  onEdit={editComponent}
                  onAddFavorite={addSelectedComponentToFavorites}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onPointerDragStart={handlePointerDragStart}
                  onPointerDragMove={handlePointerDragMove}
                  onPointerDragEnd={handlePointerDragEnd}
                  onPointerDragCancel={handlePointerDragCancel}
                  onDrop={handleDrop}
                  onActiveDropTargetChange={setActiveDropTarget}
                />
              </div>
            )}
          </div>
        </aside>
      )}
      {!showLayerPanel && (
        <button
          type="button"
          className="
          btn
          btn-dark
          btn-sm
          desktop-layer-open-button
        "
          onClick={() => {
            setLeftPanelTab("components");
            openLayerPanel();
          }}
          style={{
            position: "fixed",

            left: 16,
            top: 16,

            zIndex: 1100,
          }}
        >
          패널
        </button>
      )}
      <div
        className="
        position-relative
        editor-main
      "
        style={{
          minHeight: "100vh",
          marginLeft: showLayerPanel ? 280 : 0,
          marginRight: showEditModal ? 400 : 0,
        }}
      >
        <ProjectToolbar
          previewMode={previewMode}
          isMobile={isMobile}
          canvasViewport={canvasViewport}
          onCreateNewProject={handleCreateNewProject}
          setShowComponentCodeModal={setShowComponentCodeModal}
          onCanvasViewportChange={setCanvasViewport}
          snapEnabled={snapEnabled}
          gridSize={gridSize}
          canUndo={canUndo}
          canRedo={canRedo}
          hasUnsavedChanges={hasUnsavedChanges}
          hasOneSelectedComponent={selectedComponentIds.length === 1}
          lastAutoSavedAt={lastAutoSavedAt}
          onClearSelection={() => setSelectedComponentIds([])}
          setPreviewMode={setPreviewMode}
          onSnapEnabledChange={setSnapEnabled}
          onGridSizeChange={setGridSize}
          onOpenProjectCss={openProjectCssModal}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onSaveProject={saveProjectFile}
          onLoadProject={loadProjectFile}
          onOpenProjectTemplate={saveProjectTemplate}
          onOpenSelectedTemplate={saveSelectedTemplate}
          onLoadTemplate={loadTemplateFile}
          serverSaveStatus={serverSaveStatus}
          publishing={publishing}
          onServerSave={handleServerSave}
          onPublish={handlePublish}
          handleResetToDefault={
            isTemplateMode ? () => {} : handleResetToDefault
          }
        />

        <StorefrontRuntimeProvider storeId={storeId} mode="builder">
          <MypageTabProvider>
            <CartRuntimeProvider>
              <ProductRuntimeProvider product={builderPreviewProductDetail}>
                <div
                  style={{
                    width: "100%",
                    maxWidth: canvasWidth,
                    margin: "0 auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: 0,
                    padding: 0,
                  }}
                >
                  {!isTemplateMode &&
                    publishedTemplates &&
                    publishedTemplates.header.length > 0 && (
                      <div
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedComponentIds([]);
                          setSelectedGlobalArea("HEADER");
                        }}
                        onDoubleClick={() => {
                          const templateId = templateSettings?.headerTemplateId;

                          if (templateId != null) {
                            window.open(
                              `/builder/store/${storeId}/template/${templateId}`,
                              "_blank",
                              "noopener,noreferrer",
                            );
                          }
                        }}
                        style={{
                          position: "relative",
                          width: "100%",
                          cursor: "pointer",
                          outline:
                            selectedGlobalArea === "HEADER"
                              ? "2px solid #8B5CF6"
                              : "2px solid transparent",
                          outlineOffset: "2px",
                        }}
                      >
                        {selectedGlobalArea === "HEADER" && (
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
                            HEADER
                          </div>
                        )}

                        <div style={{ pointerEvents: "none" }}>
                          <StorefrontRenderer
                            components={publishedTemplates.header}
                          />
                        </div>
                      </div>
                    )}

                  <div
                    onClick={() => setSelectedGlobalArea(null)}
                    onPointerDown={() => {
                      setSelectedGlobalArea(null);
                    }}
                    style={{
                      width: "100%",
                      margin: 0,
                      padding: 0,
                    }}
                  >
                    {builderCanvas}
                  </div>

                  {!isTemplateMode &&
                    publishedTemplates &&
                    publishedTemplates.footer.length > 0 && (
                      <div
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedComponentIds([]);
                          setSelectedGlobalArea("FOOTER");
                        }}
                        onDoubleClick={() => {
                          const templateId = templateSettings?.footerTemplateId;

                          if (templateId != null) {
                            window.open(
                              `/builder/store/${storeId}/template/${templateId}`,
                              "_blank",
                              "noopener,noreferrer",
                            );
                          }
                        }}
                        style={{
                          position: "relative",
                          width: "100%",
                          cursor: "pointer",
                          outline:
                            selectedGlobalArea === "FOOTER"
                              ? "2px solid #8B5CF6"
                              : "2px solid transparent",
                          outlineOffset: "2px",
                        }}
                      >
                        {selectedGlobalArea === "FOOTER" && (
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
                            FOOTER
                          </div>
                        )}

                        <div style={{ pointerEvents: "none" }}>
                          <StorefrontRenderer
                            components={publishedTemplates.footer}
                          />
                        </div>
                      </div>
                    )}
                </div>
              </ProductRuntimeProvider>
            </CartRuntimeProvider>
          </MypageTabProvider>
        </StorefrontRuntimeProvider>

        {previewMode && <BuilderConsolePanel />}
      </div>

      <AutoSaveRestoreModal
        data={showRestoreModal ? restoreData : null}
        onRestore={restoreAutoSave}
        onDiscard={discardAutoSave}
      />

      <ProjectCssModal
        open={showProjectCssModal}
        value={projectCssDraft}
        onChange={setProjectCssDraft}
        onClose={closeProjectCssModal}
        onSave={saveProjectCustomCss}
      />
      <ComponentCodeModal
        show={showComponentCodeModal}
        selectedComponentIds={selectedComponentIds}
        components={components}
        setSelectedComponentIds={setSelectedComponentIds}
        scrollToCanvasComponent={scrollToCanvasComponent}
        setComponents={setComponents}
        onClose={() => setShowComponentCodeModal(false)}
      />
      <CreateComponentModal
        open={showCreateModal}
        newType={newType}
        setNewType={changeNewType}
        newComponentName={newComponentName}
        setNewComponentName={setNewComponentName}
        newProps={newProps}
        setNewProps={setNewProps}
        onClose={closeCreateModal}
        onCreate={createComponent}
      />
      <EditComponentPanel
        components={components}
        isMobile={isMobile}
        showEditModal={showEditModal}
        setShowEditModal={setShowEditModal}
        draftComponent={draftComponent}
        updateDraftComponent={updateDraftComponent}
        selectedComponentIds={selectedComponentIds}
        editorSyncKey={editorSyncKey}
        editType={editType}
        editComponentName={editComponentName}
        editStyle={editStyle}
        setEditStyle={setEditStyle}
        editContentStyle={editContentStyle}
        setEditContentStyle={setEditContentStyle}
        editCustomCss={editCustomCss}
        setEditCustomCss={setEditCustomCss}
        resetEditPanelToSelected={resetEditPanelToSelected}
        favoriteComponents={favoriteComponents}
        addSelectedComponentToFavorites={addSelectedComponentToFavorites}
        insertFavoriteComponent={insertFavoriteComponent}
        removeFavoriteComponent={removeFavoriteComponent}
        editLayout={editLayout}
        setEditLayout={setEditLayout}
        onLayoutChange={updateLayout}
        templateFiles={templateFiles}
        setTemplateFiles={setTemplateFiles}
        selectedTemplateId={selectedTemplateId}
        setSelectedTemplateId={setSelectedTemplateId}
        onImmediateChange={updateSelectedComponentImmediate}
        onStyleApply={handleStyleApply}
        onCustomCssApply={handleCustomCssApply}
        saveEditedComponent={saveEditedComponent}
        positionParentOptions={positionParentOptions}
        onPositionParentChange={handlePositionParentChange}
        selectedGlobalArea={selectedGlobalArea}
        templateSettings={templateSettings}
        storeId={storeId}
      />
    </>
  );
}

export default ShoppingmallContent;
