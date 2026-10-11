import { useMemo, useRef, useState, useEffect } from "react";

import LayoutComponentNode from "../canvas/LayoutComponentNode";
import { useMediaQuery } from "../editor/hooks/useMediaQuery";
import type { LayoutComponent } from "../../types/types";
import { useMypageTab } from "./context/useMypageTab";

type Props = {
  components: LayoutComponent[];
};

const STOREFRONT_WIDTH = 1100;

function StorefrontRenderer({ components }: Props) {
  const isMobile = useMediaQuery("(max-width: 767.98px)");
  const { activeTab } = useMypageTab();

  const sortedComponents = useMemo(() => {
    const filterPanels = (nodes: LayoutComponent[]): LayoutComponent[] =>
      nodes
        .filter((node) => {
          if (node.type === "flex" && "mypageTabId" in node.props) {
            return node.props.mypageTabId === activeTab;
          }

          return true;
        })
        .map((node) => {
          if ("children" in node && Array.isArray(node.children)) {
            return {
              ...node,
              children: filterPanels(node.children),
            };
          }

          return node;
        });

    return filterPanels(components).sort((a, b) => a.order - b.order);
  }, [components, activeTab]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(STOREFRONT_WIDTH);

  useEffect(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const canvasWidth = Math.min(containerWidth, STOREFRONT_WIDTH);

  const noop = () => {};
  const snapLayout = <T,>(layout: T): T => layout;

  if (sortedComponents.length === 0) {
    return null;
  }

  return (
    <div style={{ width: "100%" }}>
      {sortedComponents.map((component) => (
        <div
          key={component.id}
          ref={containerRef}
          style={{
            width: "100%",
            maxWidth: STOREFRONT_WIDTH,
            margin: "0 auto",
          }}
        >
          <LayoutComponentNode
            previewMode
            canvasWidth={canvasWidth}
            isMobile={isMobile}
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
      ))}
    </div>
  );
}

export default StorefrontRenderer;
