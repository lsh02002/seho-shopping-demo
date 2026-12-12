import {
  memo,
  useEffect,
  useMemo,
  type DragEvent,
  type PointerEvent,
} from "react";
import { type ComponentLayout, type LayoutComponent } from "../../types/types";
import CanvasDropZone, { type CanvasDropTarget } from "./CanvasDropZone";
import LayoutComponentNode from "./LayoutComponentNode";
import { resetBuilderState } from "../editor/utils/builderState";

type Props = {
  previewMode: boolean;
  canvasWidth: number;
  isMobile: boolean;
  components: LayoutComponent[];
  selectedComponentIds: string[];
  draggingIds: string[];
  droppedIds: string[];
  layerSearch: string;
  activeDropTarget: CanvasDropTarget | null;
  setActiveDropTarget: (target: CanvasDropTarget | null) => void;
  onLayoutChange: (
    id: string,
    layout: Partial<ComponentLayout>,
    recordHistory?: boolean,
  ) => void;
  onSelect: (
    id: string,
    openEditPanel?: boolean,
    multiSelect?: boolean,
  ) => void;
  onEdit: (id: string) => void;
  onCopy: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: (parentId: string | null, index: number) => void;
  onDrop: (
    event: DragEvent<HTMLElement>,
    parentId: string | null,
    index: number,
  ) => void;
  onDragStart: (event: DragEvent<HTMLElement>, componentId: string) => void;
  onDragEnd: () => void;
  onPointerDragStart: (
    event: PointerEvent<HTMLElement>,
    componentId: string,
  ) => void;
  onPointerDragMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerDragEnd: (event: PointerEvent<HTMLElement>) => void;
  onPointerDragCancel: () => void;
  snapLayout: (layout: Partial<ComponentLayout>) => Partial<ComponentLayout>;
};

function BuilderCanvas({
  previewMode,
  canvasWidth,
  isMobile,
  components,
  selectedComponentIds,
  draggingIds,
  droppedIds,
  layerSearch,
  activeDropTarget,
  setActiveDropTarget,
  onLayoutChange,
  onSelect,
  onEdit,
  onCopy,
  onDelete,
  onCreate,
  onDrop,
  onDragStart,
  onDragEnd,
  onPointerDragStart,
  onPointerDragMove,
  onPointerDragEnd,
  onPointerDragCancel,
  snapLayout,
}: Props) {
  const sortedComponents = useMemo(
    () => [...components].sort((a, b) => a.order - b.order),
    [components],
  );

  useEffect(() => {
    if (!previewMode) {
      return;
    }
    resetBuilderState();
  }, [previewMode]);

  return (
    <div
      data-builder-canvas
      data-preview-mode={previewMode}
      className="builder-preview"
      style={{
        maxWidth: canvasWidth,
        background: "white",
        minHeight: previewMode ? 0 : 200,
        margin: 0,
        padding: 0,
        display: "flow-root",
      }}
      onDragStart={(event) => {
        const target = event.target as HTMLElement;
        const draggableElement = target.closest('[draggable="true"]');

        if (!draggableElement) {
          event.preventDefault();
        }
      }}
    >
      <div>
        <CanvasDropZone
          previewMode={previewMode}
          parentId={null}
          index={0}
          direction="column"
          draggingIds={draggingIds}
          activeDropTarget={activeDropTarget}
          setActiveDropTarget={setActiveDropTarget}
          onDrop={onDrop}
          onCreate={onCreate}
        />
      </div>

      {sortedComponents.map((component, index) => {
        const isAbsolute = component.layout?.position === "absolute";

        return (
          <div
            key={component.id}
            style={{
              position: "relative",
              scrollMarginTop: "150px",
            }}
          >
            <LayoutComponentNode
              previewMode={previewMode}
              canvasWidth={canvasWidth}
              isMobile={isMobile}
              component={component}
              selectedComponentIds={selectedComponentIds}
              draggingIds={draggingIds}
              droppedIds={droppedIds}
              layerSearch={layerSearch}
              activeDropTarget={activeDropTarget}
              setActiveDropTarget={setActiveDropTarget}
              onLayoutChange={onLayoutChange}
              onSelect={onSelect}
              onEdit={onEdit}
              onCopy={onCopy}
              onDelete={onDelete}
              onCreate={onCreate}
              onDrop={onDrop}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onPointerDragStart={onPointerDragStart}
              onPointerDragMove={onPointerDragMove}
              onPointerDragEnd={onPointerDragEnd}
              onPointerDragCancel={onPointerDragCancel}
              snapLayout={snapLayout}
            />

            {!isAbsolute && (
              <div
                style={{
                  position: "relative",
                }}
              >
                <CanvasDropZone
                  previewMode={previewMode}
                  parentId={null}
                  index={index + 1}
                  direction="column"
                  draggingIds={draggingIds}
                  activeDropTarget={activeDropTarget}
                  setActiveDropTarget={setActiveDropTarget}
                  onDrop={onDrop}
                  onCreate={onCreate}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default memo(BuilderCanvas);
