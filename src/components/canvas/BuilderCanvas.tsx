import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type DragEvent,
  type PointerEvent,
} from "react";
import {
  isLayoutContainer,
  type ComponentLayout,
  type LayoutComponent,
} from "../../types/types";
import CanvasDropZone, { type CanvasDropTarget } from "./CanvasDropZone";
import LayoutComponentNode from "./LayoutComponentNode";
import { findComponentRecursive } from "../editor/utils/componentTree";
import {
  resetBuilderState,
  setBuilderSlideControls,
} from "../editor/utils/builderState";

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
  activeSlide: number;
  setActiveSlide: React.Dispatch<React.SetStateAction<number>>;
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

const SLIDE_WIDTH = 960;
const SLIDE_HEIGHT = 540;
const SLIDE_ASPECT_RATIO = `${SLIDE_WIDTH} / ${SLIDE_HEIGHT}`;

type SlideTransition =
  | "fade"
  | "slide-left"
  | "slide-right"
  | "slide-up"
  | "zoom"
  | "flip";

const SLIDE_TRANSITIONS: SlideTransition[] = [
  "fade",
  "slide-left",
  "slide-right",
  "slide-up",
  "zoom",
  "flip",
];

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
  activeSlide,
  setActiveSlide,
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
  const [slideTransition, setSlideTransition] = useState("fade");

  const [transitionKey, setTransitionKey] = useState(0);

  const randomTransition = useCallback(() => {
    setSlideTransition(() => {
      const available = SLIDE_TRANSITIONS.filter(
        (transition) => transition !== slideTransition,
      );

      return available[Math.floor(Math.random() * available.length)];
    });

    setTransitionKey((current) => current + 1);
  }, [slideTransition]);

  const sortedComponents = useMemo(
    () =>
      [...components]
        .filter((component) => isLayoutContainer(component))
        .sort((a, b) => a.order - b.order),
    [components],
  );

  const slideCount = sortedComponents.length;

  const currentSlide =
    slideCount === 0 ? 0 : Math.min(activeSlide, slideCount - 1);

  const prevSlide = useCallback(() => {
    if (slideCount === 0) {
      return;
    }

    randomTransition();

    setActiveSlide((current) => {
      const safeCurrent = Math.min(current, slideCount - 1);

      return safeCurrent <= 0 ? slideCount - 1 : safeCurrent - 1;
    });
  }, [randomTransition, setActiveSlide, slideCount]);

  const nextSlide = useCallback(() => {
    if (slideCount === 0) {
      return;
    }

    randomTransition();

    setActiveSlide((current) => {
      const safeCurrent = Math.min(current, slideCount - 1);

      return safeCurrent >= slideCount - 1 ? 0 : safeCurrent + 1;
    });
  }, [randomTransition, setActiveSlide, slideCount]);

  const goToSlide = useCallback(
    (index: number) => {
      if (slideCount === 0) {
        return;
      }

      const targetIndex = Math.max(0, Math.min(index, slideCount - 1));

      randomTransition();

      setActiveSlide(targetIndex);
    },
    [randomTransition, setActiveSlide, slideCount],
  );

  useEffect(() => {
    if (previewMode) {
      return;
    }

    const canvas = document.querySelector("[data-builder-canvas]");

    canvas
      ?.querySelectorAll<HTMLElement>(
        `
        [data-builder-original-style],
        [data-builder-original-class],
        [data-builder-original-attributes]
        `,
      )
      .forEach((element) => {
        if (element.dataset.builderOriginalStyle !== undefined) {
          const originalStyle = element.dataset.builderOriginalStyle;
          if (originalStyle) {
            element.setAttribute("style", originalStyle);
          } else {
            element.removeAttribute("style");
          }
          delete element.dataset.builderOriginalStyle;

          const componentRoot = element.closest<HTMLElement>(
            "[data-component-id]",
          );

          const componentId = componentRoot?.dataset.componentId;
          if (componentId) {
            const component = findComponentRecursive(components, componentId);
            if (
              component?.type === "container" ||
              component?.type === "flex" ||
              component?.type === "grid" ||
              component?.type === "form"
            ) {
              element.style.opacity = "1";
              element.style.pointerEvents = "auto";
              element.style.zIndex = "auto";
            }
          }
        }

        if (element.dataset.builderOriginalClass !== undefined) {
          const originalClass = element.dataset.builderOriginalClass;
          if (originalClass) {
            element.setAttribute("class", originalClass);
          } else {
            element.removeAttribute("class");
          }
          delete element.dataset.builderOriginalClass;
        }

        if (element.dataset.builderOriginalAttributes) {
          const originalAttributes = JSON.parse(
            element.dataset.builderOriginalAttributes,
          ) as Record<string, string | null>;
          Object.entries(originalAttributes).forEach(
            ([name, originalValue]) => {
              if (originalValue === null) {
                element.removeAttribute(name);
              } else {
                element.setAttribute(name, originalValue);
              }
            },
          );
          delete element.dataset.builderOriginalAttributes;
        }
      });

    canvas
      ?.querySelectorAll<
        | HTMLInputElement
        | HTMLTextAreaElement
        | HTMLSelectElement
        | HTMLButtonElement
      >("input, textarea, select, button")
      .forEach((element) => {
        if (element.dataset.builderOriginalDisabled !== undefined) {
          element.disabled = element.dataset.builderOriginalDisabled === "true";

          delete element.dataset.builderOriginalDisabled;
        }

        if (
          element.dataset.builderOriginalValue !== undefined &&
          "value" in element
        ) {
          element.value = element.dataset.builderOriginalValue;

          delete element.dataset.builderOriginalValue;
        }

        if (
          element instanceof HTMLInputElement &&
          element.dataset.builderOriginalChecked !== undefined
        ) {
          element.checked = element.dataset.builderOriginalChecked === "true";
          delete element.dataset.builderOriginalChecked;
        }
      });
  }, [components, previewMode]);

  useEffect(() => {
    if (!previewMode) {
      return;
    }
    resetBuilderState();
  }, [previewMode]);

  useEffect(() => {
    setBuilderSlideControls({
      prevSlide,
      nextSlide,
      goToSlide,
    });

    return () => {
      setBuilderSlideControls(null);
    };
  }, [prevSlide, nextSlide, goToSlide]);

  if (previewMode) {
    const component = sortedComponents[currentSlide];

    return (
      <div
        className="presentation-preview"
        style={{
          width: "100%",
          maxWidth: canvasWidth,
          margin: "0 auto",
        }}
      >
        <div
          data-builder-canvas
          className="builder-preview"
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            minHeight: 0,
            maxWidth: canvasWidth,
          }}
          onDragStart={(event) => {
            const target = event.target as HTMLElement;
            const draggableElement = target.closest('[draggable="true"]');
            if (!draggableElement) {
              event.preventDefault();
            }
          }}
        >
          <div style={{ height: "36px" }} />

          {component && (
            <div
              data-builder-slide-id={component.id}
              key={`${currentSlide}-${transitionKey}`}
              style={{
                position: "relative",
                width: "100%",
                scrollMarginTop: "150px",
                aspectRatio: SLIDE_ASPECT_RATIO,
                overflow: "hidden",
                animation: `builder-${slideTransition} 500ms ease both`,
                backgroundColor: "white",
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
            </div>
          )}
          {slideCount > 1 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                marginTop: "56px",
              }}
            >
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={prevSlide}
              >
                ←
              </button>

              <span>
                {currentSlide + 1} / {slideCount}
              </span>

              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={nextSlide}
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      data-builder-canvas
      className="builder-preview"
      style={{
        maxWidth: canvasWidth,
        background: "transparent",
      }}
      onDragStart={(event) => {
        const target = event.target as HTMLElement;
        const draggableElement = target.closest('[draggable="true"]');

        if (!draggableElement) {
          event.preventDefault();
        }
      }}
    >
      <div style={{ marginBottom: "12px" }}>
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
              marginBottom: "12px",
              scrollMarginTop: "150px",
            }}
          >
            <div
              data-builder-slide-id={component.id}
              style={{
                position: "relative",
                width: "100%",
                aspectRatio: SLIDE_ASPECT_RATIO,
                backgroundColor: "#ffffff",
                boxShadow: "0 4px 18px rgba(0, 0, 0, 0.12)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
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
              </div>
            </div>
            {!isAbsolute && (
              <div
                style={{
                  position: "relative",
                  marginTop: "12px",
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
