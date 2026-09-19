import { memo, useEffect, useMemo, useState, type DragEvent } from "react";
import { isLayoutContainer, type LayoutComponent } from "../../../types/types";
import { containsComponent } from "../utils/componentTree";

type Props = {
  components: LayoutComponent[];
  activeSlide: number;
  snapshots: Record<string, string>;
  selectedComponentIds: string[];
  onSlideChange: (index: number) => void;
  onSelect: (
    id: string,
    openEditPanel?: boolean,
    multiSelect?: boolean,
  ) => void;
  scrollToCanvasComponent: (id: string) => void;
  onDragStart: (event: DragEvent<HTMLElement>, componentId: string) => void;
  onDragEnd: () => void;
  onDrop: (
    event: DragEvent<HTMLElement>,
    parentId: string | null,
    index: number,
  ) => void;
};

function SlideNavigatorPanel({
  components,
  activeSlide,
  snapshots,
  selectedComponentIds,
  onSlideChange,
  onSelect,
  onDragStart,
  onDragEnd,
  onDrop,
  scrollToCanvasComponent,
}: Props) {
  const primarySelectedId = selectedComponentIds.at(-1) ?? null;
  const [activeDropIndex, setActiveDropIndex] = useState<number | null>(null);
  const [hoveredSlideId, setHoveredSlideId] = useState<string | null>(null);

  const slides = useMemo(
    () => [...components].filter((component) => isLayoutContainer(component)),
    [components],
  );

  const findRootSlideId = (
    components: LayoutComponent[],
    targetId: string,
  ): string | null => {
    for (const component of components) {
      if (
        isLayoutContainer(component) &&
        containsComponent(component, targetId)
      ) {
        return component.id;
      }
    }

    return null;
  };

  useEffect(() => {
    if (!primarySelectedId) {
      return;
    }

    const slideId = findRootSlideId(components, primarySelectedId);
    if (!slideId) {
      return;
    }

    const slideIndex = slides.findIndex((slide) => slide.id === slideId);
    if (slideIndex < 0) {
      return;
    }

    onSlideChange(slideIndex);
  }, [
    components,
    onSlideChange,
    selectedComponentIds,
    primarySelectedId,
    slides,
  ]);

  const setCanvasHover = (componentId: string, hovered: boolean) => {
    const element = document.querySelector<HTMLElement>(
      `.builder-preview [data-component-id="${CSS.escape(componentId)}"] [data-layout-box]`,
    );

    if (!element) {
      return;
    }

    if (hovered) {
      element.dataset.layerHover = "true";
    } else {
      delete element.dataset.layerHover;
    }
  };

  const renderDropZone = (index: number) => {
    const active = activeDropIndex === index;

    return (
      <div
        onDragEnter={(event) => {
          event.preventDefault();
          event.stopPropagation();

          setActiveDropIndex(index);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();

          event.dataTransfer.dropEffect = "move";

          setActiveDropIndex(index);
        }}
        onDragLeave={(event) => {
          event.stopPropagation();

          if (event.currentTarget.contains(event.relatedTarget as Node)) {
            return;
          }

          setActiveDropIndex((current) => (current === index ? null : current));
        }}
        onDrop={(event) => {
          event.preventDefault();
          event.stopPropagation();

          onDrop(event, null, index);

          setActiveDropIndex(null);
        }}
        style={{
          position: "relative",
          width: "100%",
          height: active ? 14 : 8,
          transition: "height 120ms ease",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 2,
            right: 2,
            top: "50%",
            height: active ? 3 : 1,
            borderRadius: 999,
            background: active ? "#0d6efd" : "transparent",
            transform: "translateY(-50%)",
            pointerEvents: "none",
          }}
        />
      </div>
    );
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: 0,
        overflowY: "auto",
        padding: 8,
      }}
    >
      {slides.map((slide, index) => {
        const active = index === activeSlide;

        const snapshot = snapshots[slide.id];

        return (
          <div
            key={slide.id}
            style={{
              width: "100%",
            }}
            onMouseEnter={() => {
              setHoveredSlideId(slide.id);
              setCanvasHover(slide.id, true);
            }}
            onMouseLeave={() => {
              setHoveredSlideId(null);
              setCanvasHover(slide.id, false);
            }}
          >
            {renderDropZone(index)}

            <button
              type="button"
              draggable
              onClick={() => {
                onSelect(slide.id, false, false);
                onSlideChange(index);
                requestAnimationFrame(() => {
                  scrollToCanvasComponent(slide.id);
                });
              }}
              onDragStart={(event) => {
                onDragStart(event, slide.id);
              }}
              onDragEnd={() => {
                setActiveDropIndex(null);

                onDragEnd();
              }}
              style={{
                width: "100%",
                padding: 6,
                margin: 0,
                borderRadius: 6,
                border:
                  active && primarySelectedId
                    ? "2px solid #0d6efd"
                    : hoveredSlideId === slide.id
                      ? "1px solid #6f42c1"
                      : "1px solid #dee2e6",
                background: active ? "rgba(13, 110, 253, 0.08)" : "#fff",
                textAlign: "left",
                cursor: "grab",
                transition: "border-color 120ms ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 5,
                }}
              >
                <small
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontWeight: 600,
                  }}
                >
                  {slide.name}
                </small>

                <small
                  className="text-secondary"
                  style={{
                    flexShrink: 0,
                  }}
                >
                  {slide.type}
                </small>
              </div>

              <div
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "16 / 9",
                  border: "1px solid #dee2e6",
                  borderRadius: 4,
                  background: "#f8f9fa",
                  overflow: "hidden",
                }}
              >
                {snapshot ? (
                  <img
                    src={snapshot}
                    alt={`Slide ${slide.name}`}
                    draggable={false}
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "block",
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      pointerEvents: "none",
                      userSelect: "none",
                    }}
                  />
                ) : (
                  <div
                    className="text-secondary"
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      pointerEvents: "none",
                    }}
                  >
                    Slide {slide.name}
                  </div>
                )}
              </div>
            </button>
          </div>
        );
      })}

      {slides.length > 0 && renderDropZone(slides.length)}

      {slides.length === 0 && (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            event.stopPropagation();

            event.dataTransfer.dropEffect = "move";
          }}
          onDrop={(event) => {
            event.preventDefault();
            event.stopPropagation();

            onDrop(event, null, 0);
          }}
          className="text-secondary text-center"
          style={{
            width: "100%",
            minHeight: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            padding: 20,
          }}
        >
          슬라이드가 없습니다.
        </div>
      )}
    </div>
  );
}

export default memo(SlideNavigatorPanel);
