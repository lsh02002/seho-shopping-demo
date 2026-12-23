import React, { memo, useMemo, useRef } from "react";
import { isLayoutContainer, type LayoutComponent } from "../../../types/types";
import { getComponentDisplayName } from "../utils/componentDisplayName";
import { useEditorConfig } from "../../../context/usehooks";
import { useComponentDrag } from "../../canvas/layoutNode/useComponentDrag";
import { findComponentRecursive } from "../utils/componentTree";
import type { PublishedSectionMap } from "../hooks/usePublishedSections";
import {
  filterLayerComponents,
  normalizeSearchText,
} from "../utils/componentSearch";
import { applySectionOverrides } from "../utils/sectionOverrideUtils";
import {
  getGlobalSectionHoverKey,
  setGlobalSectionHover,
  clearGlobalSectionHover,
} from "../utils/globalSectionHover";

type DropTarget = {
  parentId: string | null;
  index: number;
  area: "canvas" | "layer";
} | null;

type LayerPanelProps = {
  previewMode: boolean;
  visible: boolean;
  components: LayoutComponent[];
  selectedComponentIds: string[];
  draggingIds: string[];
  search: string;
  activeDropTarget: DropTarget;
  setSelectedComponentIds: React.Dispatch<React.SetStateAction<string[]>>;
  scrollToCanvasComponent: (id: string) => void;
  onSearchChange: (value: string) => void;
  onSelect: (
    id: string,
    openEditPanel?: boolean,
    multiSelect?: boolean,
  ) => void;
  onEdit: (id: string) => void;
  onAddFavorite: () => void;
  onDragStart: (
    event: React.DragEvent<HTMLElement>,
    componentId: string,
  ) => void;
  onDragEnd: () => void;
  onPointerDragStart: (
    event: React.PointerEvent<HTMLElement>,
    componentId: string,
  ) => void;
  onPointerDragMove: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerDragEnd: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerDragCancel: () => void;
  onDrop: (
    event: React.DragEvent<HTMLElement>,
    parentId: string | null,
    index: number,
  ) => void;
  onActiveDropTargetChange: (target: DropTarget) => void;
  headerComponents?: LayoutComponent[];
  footerComponents?: LayoutComponent[];
  selectedGlobalArea?: "HEADER" | "FOOTER" | null;
  onSelectGlobalArea?: (area: "HEADER" | "FOOTER") => void;
  onEditGlobalArea?: (area: "HEADER" | "FOOTER") => void;
  publishedSections?: PublishedSectionMap;
  onEditSection?: (templateId: number) => void;
};

const highlightSearchText = (text: string, keyword: string) => {
  const search = keyword.trim();

  if (!search) {
    return text;
  }

  const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.toLowerCase() !== search.toLowerCase()) {
      return <React.Fragment key={index}>{part}</React.Fragment>;
    }

    return (
      <mark
        key={index}
        style={{
          padding: "0 2px",
          borderRadius: 3,
          background: "#fff3cd",
          color: "inherit",
        }}
      >
        {part}
      </mark>
    );
  });
};

const flattenComponents = (items: LayoutComponent[]): LayoutComponent[] => {
  return items.flatMap((component) => {
    const children = "children" in component ? (component.children ?? []) : [];

    return [component, ...flattenComponents(children)];
  });
};

const collectComponentIds = (component: LayoutComponent): string[] => [
  component.id,
  ...("children" in component ? (component.children ?? []) : []).flatMap(
    collectComponentIds,
  ),
];

function LayerPanel({
  previewMode,
  visible,
  components,
  selectedComponentIds,
  draggingIds,
  search,
  activeDropTarget,
  setSelectedComponentIds,
  scrollToCanvasComponent,
  onSearchChange,
  onSelect,
  onEdit,
  onAddFavorite,
  onDragStart,
  onDragEnd,
  onPointerDragStart,
  onPointerDragMove,
  onPointerDragEnd,
  onPointerDragCancel,
  onDrop,
  onActiveDropTargetChange,

  headerComponents = [],
  footerComponents = [],
  selectedGlobalArea = null,
  onSelectGlobalArea,
  onEditGlobalArea,

  publishedSections = {},
  onEditSection,
}: LayerPanelProps) {
  const { components: componentRegistry } = useEditorConfig();
  const { handleNativeDragStart, handleNativeDragEnd } = useComponentDrag({
    selectedComponentIds,
    onDragStart,
    onDragEnd,
  });
  const primarySelectedId = selectedComponentIds.at(-1) ?? null;

  const flatComponents = useMemo(
    () => flattenComponents(components),
    [components],
  );

  const flatComponentIds = useMemo(
    () => flatComponents.map((component) => component.id),
    [flatComponents],
  );

  const lastSelectedIdRef = useRef<string | null>(null);

  const draggingComponentIds = useMemo(() => {
    const ids = new Set<string>();

    draggingIds.forEach((draggingId) => {
      const draggingComponent = findComponentRecursive(components, draggingId);

      if (!draggingComponent) {
        return;
      }

      collectComponentIds(draggingComponent).forEach((id) => {
        ids.add(id);
      });
    });

    return ids;
  }, [components, draggingIds]);

  const filteredHeaderComponents = useMemo(
    () =>
      filterLayerComponents(
        componentRegistry,
        headerComponents,
        search,
        publishedSections,
      ),
    [componentRegistry, headerComponents, search, publishedSections],
  );

  const filteredFooterComponents = useMemo(
    () =>
      filterLayerComponents(
        componentRegistry,
        footerComponents,
        search,
        publishedSections,
      ),
    [componentRegistry, footerComponents, search, publishedSections],
  );

  const hasSearch = normalizeSearchText(search).length > 0;

  const hasSearchResults =
    components.length > 0 ||
    filteredHeaderComponents.length > 0 ||
    filteredFooterComponents.length > 0;

  if (!visible) {
    return null;
  }

  const setCanvasHover = (componentId: string, hovered: boolean) => {
    if (previewMode && hovered) {
      return;
    }

    const elements = document.querySelectorAll<HTMLElement>(
      `:is([data-builder-page-preview], .builder-preview)
     [data-component-id="${CSS.escape(componentId)}"]`,
    );

    elements.forEach((element) => {
      const target =
        element.querySelector<HTMLElement>(":scope > [data-layout-box]") ??
        element;

      if (hovered) {
        target.dataset.layerHover = "true";
      } else {
        delete target.dataset.layerHover;
      }
    });
  };

  const getCanvasHoverProps = (componentId: string) => ({
    "data-layer-component-id": componentId,
    onMouseEnter: () => setCanvasHover(componentId, true),
    onMouseLeave: () => setCanvasHover(componentId, false),
  });

  const renderDropZone = (
    parentId: string | null,
    index: number,
    depth: number,
  ) => {
    const isActive =
      activeDropTarget?.area === "layer" &&
      activeDropTarget.parentId === parentId &&
      activeDropTarget.index === index;

    return (
      <div
        data-drop-zone="true"
        data-drop-area="layer"
        data-drop-parent={parentId ?? "root"}
        data-drop-index={index}
        onDragEnter={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onActiveDropTargetChange({ parentId, index, area: "layer" });
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();
          const isTemplate = event.dataTransfer.types.includes(
            "application/x-pagebuilder-template",
          );
          event.dataTransfer.dropEffect = isTemplate ? "copy" : "move";
          onActiveDropTargetChange({
            parentId,
            index,
            area: "layer",
          });
        }}
        onDragLeave={(event) => {
          event.stopPropagation();

          if (event.currentTarget.contains(event.relatedTarget as Node)) {
            return;
          }

          onActiveDropTargetChange(null);
        }}
        onDrop={(event) => {
          event.preventDefault();
          event.stopPropagation();

          onDrop(event, parentId, index);
          onActiveDropTargetChange(null);
        }}
        style={{
          marginLeft: depth * 14,
          height: isActive ? 18 : 8,
          marginTop: 2,
          marginBottom: 2,
          borderRadius: 4,
          position: "relative",
          zIndex: 20,
          pointerEvents: "auto",
          background: isActive ? "rgba(13, 110, 253, 0.18)" : "transparent",
          borderTop: isActive ? "2px solid #0d6efd" : "2px solid transparent",
          transition: "height 80ms ease, background 80ms ease",
        }}
      />
    );
  };

  const filterSectionComponents = (
    items: LayoutComponent[],
    visitedTemplateIds: number[] = [],
  ) => {
    return filterLayerComponents(
      componentRegistry,
      items,
      search,
      publishedSections,
      visitedTemplateIds,
    );
  };

  const getEffectiveSectionComponents = (
    component: LayoutComponent,
    items: LayoutComponent[],
  ) => {
    return applySectionOverrides(
      items,
      component.type === "globalSection"
        ? component.props.overrides
        : undefined,
    );
  };

  const renderSectionTree = (
    items: LayoutComponent[],
    depth: number,
    onSelectSection: () => void,
    onOpenSection: () => void,
    visitedTemplateIds: number[] = [],
    isSectionSelected = false,
    sectionPath: string[] = [],
  ): React.ReactNode => {
    return [...items]
      .sort((a, b) => a.order - b.order)
      .map((component) => {
        const isParent = isLayoutContainer(component);
        const templateId =
          component.type === "globalSection"
            ? component.props.templateId
            : null;

        const section =
          templateId !== null && !visitedTemplateIds.includes(templateId)
            ? publishedSections[templateId]
            : undefined;

        return (
          <React.Fragment key={component.id}>
            <div
              className="layer-tree-item"
              data-global-section-hover-key={getGlobalSectionHoverKey(
                sectionPath,
                component.id,
              )}
              onMouseEnter={() => {
                if (!previewMode) {
                  setGlobalSectionHover(sectionPath, component.id);
                }
              }}
              onMouseLeave={clearGlobalSectionHover}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();

                if (previewMode) return;

                onSelectSection();
              }}
              onDoubleClick={(event) => {
                event.preventDefault();
                event.stopPropagation();

                if (previewMode) return;

                if (section) {
                  onEditSection?.(section.id);
                } else {
                  onOpenSection();
                }
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                paddingLeft: 24 + depth * 8,
                cursor: previewMode ? "default" : "pointer",
                userSelect: "none",
                overflow: "hidden",
              }}
              title="더블 클릭하여 템플릿 편집"
            >
              <span
                style={{
                  width: 14,
                  textAlign: "center",
                  flexShrink: 0,
                }}
              >
                {isParent || section ? "▾" : "•"}
              </span>

              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontSize: 13,
                  fontWeight: isParent || section ? 600 : 400,
                  color: section ? "#8B5CF6" : undefined,
                }}
              >
                {highlightSearchText(
                  section?.name ??
                    getComponentDisplayName(componentRegistry, component) ??
                    "",
                  search,
                )}
              </span>

              <small
                className="text-muted"
                style={{
                  fontSize: 12,
                  flexShrink: 0,
                }}
              >
                {highlightSearchText(component.type, search)}
              </small>
            </div>

            {isParent &&
              renderSectionTree(
                component.children ?? [],
                depth + 1,
                onSelectSection,
                onOpenSection,
                visitedTemplateIds,
                isSectionSelected,
                sectionPath,
              )}

            {section &&
              renderSectionTree(
                filterSectionComponents(
                  getEffectiveSectionComponents(component, section.components),
                  [...visitedTemplateIds, section.id],
                ),
                depth + 1,
                onSelectSection,
                () => onEditSection?.(section.id),
                [...visitedTemplateIds, section.id],
                isSectionSelected,
                [...sectionPath, component.id],
              )}
          </React.Fragment>
        );
      });
  };

  const renderTree = (
    items: LayoutComponent[],
    parentId: string | null = null,
    depth = 0,
  ): React.ReactNode => {
    const sorted = [...items].sort((a, b) => a.order - b.order);

    return (
      <>
        {renderDropZone(parentId, 0, depth)}

        {sorted.map((component, index) => {
          const isParent = isLayoutContainer(component);
          const isSection = component.type === "globalSection";
          const section =
            component.type === "globalSection"
              ? publishedSections[component.props.templateId]
              : undefined;
          const isSelected = selectedComponentIds.includes(component.id);
          const isDragging = draggingComponentIds.has(component.id);
          return (
            <React.Fragment key={component.id}>
              <div
                style={
                  isSection
                    ? {
                        marginBottom: 8,
                        border:
                          !previewMode && isSelected
                            ? "1px solid #8B5CF6"
                            : "1px solid #dee2e6",
                        background:
                          !previewMode && isSelected
                            ? "rgba(139, 92, 246, 0.12)"
                            : "transparent",
                        borderRadius: 6,
                        overflow: "hidden",
                      }
                    : { display: "contents" }
                }
              >
                <div
                  className="layer-tree-item"
                  onClick={(event) => {
                    if (previewMode) {
                      return;
                    }

                    event.preventDefault();
                    event.stopPropagation();

                    const currentId = component.id;
                    // Shift + 클릭 → 범위 선택
                    if (event.shiftKey) {
                      const anchorId =
                        lastSelectedIdRef.current ?? primarySelectedId;
                      if (anchorId) {
                        const startIndex = flatComponentIds.indexOf(anchorId);
                        const endIndex = flatComponentIds.indexOf(currentId);
                        if (startIndex !== -1 && endIndex !== -1) {
                          const from = Math.min(startIndex, endIndex);
                          const to = Math.max(startIndex, endIndex);
                          const rangeIds = flatComponentIds.slice(from, to + 1);

                          // 현재 클릭한 항목을 항상 마지막에 둠
                          const orderedRangeIds = [
                            ...rangeIds.filter((id) => id !== currentId),
                            currentId,
                          ];

                          if (event.ctrlKey || event.metaKey) {
                            setSelectedComponentIds((prev) => {
                              const existing = prev.filter(
                                (id) => !orderedRangeIds.includes(id),
                              );
                              return [...existing, ...orderedRangeIds];
                            });
                          } else {
                            setSelectedComponentIds(orderedRangeIds);
                          }

                          return;
                        }
                      }
                    }
                    // Ctrl / Cmd + 클릭
                    const multiSelect = event.ctrlKey || event.metaKey;
                    onSelect(currentId, false, multiSelect);
                    scrollToCanvasComponent(currentId);
                    // Shift 범위 선택의 anchor
                    lastSelectedIdRef.current = currentId;
                  }}
                  onDoubleClick={(event) => {
                    if (previewMode) {
                      return;
                    }

                    event.preventDefault();
                    event.stopPropagation();

                    onEdit(component.id);
                  }}
                  {...getCanvasHoverProps(component.id)}
                  style={{
                    marginLeft: depth * 8,
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    cursor: previewMode ? "default" : "pointer",
                    userSelect: "none",
                    opacity: isDragging ? 0.4 : 1,
                    background:
                      !isSection && !previewMode && isSelected
                        ? "rgba(13, 110, 253, 0.12)"
                        : "transparent",

                    border:
                      !isSection && !previewMode && isSelected
                        ? "1px solid rgba(13, 110, 253, 0.35)"
                        : "1px solid transparent",
                  }}
                >
                  <button
                    type="button"
                    className="layer-drag-handle"
                    draggable={!previewMode && !search}
                    onDragStart={(event) => {
                      event.stopPropagation();

                      if (search || previewMode) {
                        event.preventDefault();
                        return;
                      }

                      handleNativeDragStart(event, component.id);
                    }}
                    onDragEnd={handleNativeDragEnd}
                    onPointerDown={(event) => {
                      event.stopPropagation();

                      if (search) {
                        event.preventDefault();
                        return;
                      }

                      if (previewMode) {
                        event.preventDefault();
                        return;
                      }

                      onPointerDragStart(event, component.id);
                    }}
                    onPointerMove={(event) => {
                      event.stopPropagation();

                      if (search) {
                        event.preventDefault();
                        return;
                      }

                      if (previewMode) {
                        event.preventDefault();
                        return;
                      }

                      onPointerDragMove(event);
                    }}
                    onPointerUp={(event) => {
                      event.stopPropagation();

                      if (search) {
                        event.preventDefault();
                        return;
                      }

                      if (previewMode) {
                        event.preventDefault();
                        return;
                      }

                      onPointerDragEnd(event);
                    }}
                    onPointerCancel={(event) => {
                      event.stopPropagation();

                      if (search) {
                        event.preventDefault();
                        return;
                      }

                      if (previewMode) {
                        event.preventDefault();
                        return;
                      }

                      onPointerDragCancel();
                    }}
                    onContextMenu={(event) => event.preventDefault()}
                    onClick={(event) => event.stopPropagation()}
                    style={{
                      cursor: previewMode ? "default" : "grab",
                      touchAction: "none",
                      userSelect: "none",
                      WebkitUserSelect: "none",
                      width: 36,
                      height: 36,
                      minWidth: 36,
                      padding: 0,
                      border: 0,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      flexShrink: 0,
                      fontWeight: 700,
                    }}
                    title="드래그하여 이동"
                  >
                    ⋮⋮
                  </button>

                  <span
                    style={{ width: 14, textAlign: "center", flexShrink: 0 }}
                  >
                    {isParent || section ? "▾" : "•"}
                  </span>

                  <span
                    style={{
                      flex: 1,
                      minWidth: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      fontSize: 13,
                      fontWeight: isParent || section ? 600 : 400,
                      color: section ? "#8B5CF6" : "inherit",
                    }}
                  >
                    {highlightSearchText(
                      section
                        ? `SECTION (섹션) · ${section.name}`
                        : (getComponentDisplayName(
                            componentRegistry,
                            component,
                          ) ?? ""),
                      search,
                    )}
                  </span>

                  {(component?.jsActions?.length ?? 0) > 0 && (
                    <small
                      className="text-primary"
                      style={{ fontSize: 12, flexShrink: 0, color: "green" }}
                    >
                      (JS)
                    </small>
                  )}

                  <small
                    className="text-secondary"
                    style={{
                      fontSize: 12,
                      flexShrink: 0,
                      color: section ? "#8B5CF6" : "inherit",
                    }}
                  >
                    {highlightSearchText(component.type, search)}
                  </small>
                </div>

                {isParent && (
                  <div>
                    {renderTree(component.children, component.id, depth + 1)}
                  </div>
                )}

                {section && (
                  <>
                    {renderSectionTree(
                      filterSectionComponents(
                        getEffectiveSectionComponents(
                          component,
                          section.components,
                        ),
                        [section.id],
                      ),
                      depth + 1,
                      () => {
                        onSelect(component.id, false, false);
                        scrollToCanvasComponent(component.id);
                      },
                      () => onEditSection?.(section.id),
                      [section.id],
                      false,
                      [component.id],
                    )}
                  </>
                )}
              </div>

              {renderDropZone(parentId, index + 1, depth)}
            </React.Fragment>
          );
        })}
      </>
    );
  };

  const renderGlobalTree = (
    items: LayoutComponent[],
    area: "HEADER" | "FOOTER",
    depth = 0,
  ): React.ReactNode => {
    return [...items]
      .sort((a, b) => a.order - b.order)
      .map((component) => {
        const isParent = isLayoutContainer(component);

        const section =
          component.type === "globalSection"
            ? publishedSections[component.props.templateId]
            : undefined;

        return (
          <React.Fragment key={component.id}>
            <div
              {...getCanvasHoverProps(component.id)}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();

                if (previewMode) return;

                onSelectGlobalArea?.(area);
                scrollToCanvasComponent(component.id);
              }}
              onDoubleClick={(event) => {
                if (!section) return;

                event.preventDefault();
                event.stopPropagation();

                if (previewMode) return;

                onEditSection?.(section.id);
              }}
              className="layer-tree-item"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                paddingLeft: 24 + depth * 8,
                cursor: previewMode ? "default" : "pointer",
              }}
            >
              <span>{isParent || section ? "▾" : "•"}</span>

              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontSize: 13,
                  color: section ? "#8B5CF6" : undefined,
                }}
              >
                {highlightSearchText(
                  section
                    ? `SECTION (섹션) · ${section.name}`
                    : getComponentDisplayName(componentRegistry, component),
                  search,
                )}
              </span>

              <small className="text-muted">
                {highlightSearchText(component.type, search)}
              </small>
            </div>

            {isParent &&
              renderGlobalTree(component.children ?? [], area, depth + 1)}

            {section &&
              renderSectionTree(
                filterSectionComponents(
                  getEffectiveSectionComponents(component, section.components),
                  [section.id],
                ),
                depth + 1,
                () => {
                  onSelectGlobalArea?.(area);
                  scrollToCanvasComponent(component.id);
                },
                () => onEditSection?.(section.id),
                [section.id],
                false,
                [`global-${area}`, component.id],
              )}
          </React.Fragment>
        );
      });
  };

  const renderGlobalArea = (
    area: "HEADER" | "FOOTER",
    items: LayoutComponent[],
  ) => {
    if (items.length === 0) {
      return null;
    }

    const isSelected = selectedGlobalArea === area;

    return (
      <div
        data-component-id={`global-${area}`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();

          onSelectGlobalArea?.(area);
          scrollToCanvasComponent?.(`global-${area}`);
        }}
        onDoubleClick={(event) => {
          event.preventDefault();
          event.stopPropagation();

          onEditGlobalArea?.(area);
        }}
        style={{
          marginBottom: 8,
          border: isSelected ? "1px solid #8B5CF6" : "1px solid #dee2e6",
          background: isSelected ? "rgba(139, 92, 246, 0.12)" : "transparent",
          borderRadius: 6,
          cursor: "pointer",
          overflow: "hidden",
        }}
        title="더블 클릭하여 템플릿 편집"
      >
        <div
          {...getCanvasHoverProps(`global-${area}`)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 8px",
            color: "#8B5CF6",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <span>▾</span>

          <span style={{ flex: 1 }}>
            {area === "HEADER" ? "HEADER (헤더)" : "FOOTER (푸터)"}
          </span>

          <small style={{ fontSize: 10 }}>공통</small>
        </div>

        {renderGlobalTree(items, area)}
      </div>
    );
  };

  return (
    <aside
      onDragOver={(event) => {
        if (draggingIds.length > 0) {
          event.preventDefault();
        }
      }}
      onDrop={(event) => event.preventDefault()}
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        minHeight: 0,
      }}
    >
      <div className="p-2 border-bottom">
        <div className="input-group input-group-sm">
          <span className="input-group-text">🔍</span>
          <input
            type="text"
            className="form-control"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="이름 또는 타입 검색"
          />
          {search && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => onSearchChange("")}
              aria-label="검색 초기화"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 8 }}>
        {renderGlobalArea("HEADER", filteredHeaderComponents)}

        {components.length > 0 ? (
          renderTree(components)
        ) : !hasSearch ? (
          <div
            className="text-secondary text-center p-1"
            style={{ fontSize: 13 }}
          >
            <div className="mb-2">컴포넌트가 없습니다.</div>

            {renderDropZone(null, 0, 0)}
          </div>
        ) : null}

        {renderGlobalArea("FOOTER", filteredFooterComponents)}

        {hasSearch && !hasSearchResults && (
          <div
            className="text-secondary text-center p-3"
            style={{ fontSize: 13 }}
          >
            "{search}" 검색 결과가 없습니다.
          </div>
        )}
      </div>

      {primarySelectedId && selectedComponentIds?.length === 1 && (
        <div className="p-2">
          <button
            type="button"
            className="btn btn-outline-warning btn-sm w-100"
            onClick={onAddFavorite}
          >
            ⭐ 즐겨찾기 등록
          </button>
        </div>
      )}
    </aside>
  );
}

export default memo(LayerPanel);
