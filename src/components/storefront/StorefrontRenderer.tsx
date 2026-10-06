import { useMemo, useState } from "react";

import LayoutComponentNode from "../canvas/LayoutComponentNode";

import { isLayoutContainer, type LayoutComponent } from "../../types/types";

type Props = {
  components: LayoutComponent[];
};

const STOREFRONT_WIDTH = 960;
const STOREFRONT_ASPECT_RATIO = "960 / 540";

function StorefrontRenderer({ components }: Props) {
  const [activeSlide, setActiveSlide] = useState(0);

  const sortedComponents = useMemo(
    () =>
      [...components]
        .filter((component) => isLayoutContainer(component))
        .sort((a, b) => a.order - b.order),
    [components],
  );

  const slideCount = sortedComponents.length;

  if (slideCount === 0) {
    return <div>표시할 콘텐츠가 없습니다.</div>;
  }

  const currentSlide = Math.min(activeSlide, slideCount - 1);
  const component = sortedComponents[currentSlide];

  const noop = () => {};
  const snapLayout = <T,>(layout: T): T => layout;

  return (
    <main
      style={{
        width: "100%",
        minHeight: "100vh",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: STOREFRONT_WIDTH,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: STOREFRONT_ASPECT_RATIO,
            overflow: "hidden",
            backgroundColor: "white",
          }}
        >
          <LayoutComponentNode
            previewMode
            canvasWidth={STOREFRONT_WIDTH}
            isMobile={false}
            component={component}
            selectedComponentIds={[]}
            draggingIds={[]}
            droppedIds={[]}
            layerSearch=""
            activeDropTarget={null}
            setActiveDropTarget={noop}
            onLayoutChange={noop}
            onSelect={noop}
            onEdit={noop}
            onCopy={noop}
            onDelete={noop}
            onCreate={noop}
            onDrop={noop}
            onDragStart={noop}
            onDragEnd={noop}
            onPointerDragStart={noop}
            onPointerDragMove={noop}
            onPointerDragEnd={noop}
            onPointerDragCancel={noop}
            snapLayout={snapLayout}
          />
        </div>

        {slideCount > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 12,
              marginTop: 20,
            }}
          >
            <button
              type="button"
              onClick={() =>
                setActiveSlide((current) =>
                  current <= 0 ? slideCount - 1 : current - 1,
                )
              }
            >
              ←
            </button>

            <span>
              {currentSlide + 1} / {slideCount}
            </span>

            <button
              type="button"
              onClick={() =>
                setActiveSlide((current) =>
                  current >= slideCount - 1 ? 0 : current + 1,
                )
              }
            >
              →
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default StorefrontRenderer;
