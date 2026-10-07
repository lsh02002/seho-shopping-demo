import type { CSSProperties, ReactNode } from "react";

import type { CanvasComponent, LayoutComponent } from "../../types/types";
import CanvasComponentContent from "../canvas/CanvasComponentContent";

type Props = {
  components: LayoutComponent[];
};

type NodeProps = {
  component: LayoutComponent;
};

function getLayoutStyle(component: LayoutComponent): CSSProperties {
  const isAbsolute = component.layout?.position === "absolute";

  return {
    position: isAbsolute ? "absolute" : "relative",
    left: isAbsolute ? (component.layout?.x ?? 0) : undefined,
    top: isAbsolute ? (component.layout?.y ?? 0) : undefined,
    zIndex: isAbsolute ? (component.layout?.zIndex ?? 100) : undefined,

    width: isAbsolute ? "max-content" : "100%",
    minWidth: 0,

    ...component.style,
  };
}

function renderChildren(children: LayoutComponent[]): ReactNode[] {
  return [...children]
    .sort((a, b) => a.order - b.order)
    .map((child) => <StorefrontLayoutNode key={child.id} component={child} />);
}

function StorefrontLayoutNode({ component }: NodeProps) {
  const style = getLayoutStyle(component);

  if (component.type === "grid") {
    const columns = Math.max(1, component.props.columns ?? 2);

    const gap = component.props.gap ?? 8;

    return (
      <div data-component-id={component.id} style={style}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gap,
            width: "100%",
            minWidth: 0,
            position: "relative",
          }}
        >
          {renderChildren(component.children)}
        </div>
      </div>
    );
  }

  if (component.type === "container") {
    return (
      <div
        data-component-id={component.id}
        style={{
          ...style,
          maxWidth: component.props.maxWidth,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        {renderChildren(component.children)}
      </div>
    );
  }

  if (component.type === "flex") {
    return (
      <div
        data-component-id={component.id}
        style={{
          ...style,
          display: "flex",
          flexDirection: component.props.direction ?? "row",
          gap: component.props.gap ?? 8,
          alignItems: component.props.alignItems,
          justifyContent: component.props.justifyContent,
        }}
      >
        {renderChildren(component.children)}
      </div>
    );
  }

  if (component.type === "form") {
    return (
      <form
        data-component-id={component.id}
        style={style}
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        {renderChildren(component.children)}
      </form>
    );
  }

  return (
    <div data-component-id={component.id} style={style}>
      <CanvasComponentContent component={component as CanvasComponent} />
    </div>
  );
}

export function StorefrontLayoutRenderer({ components }: Props) {
  const sortedComponents = [...components].sort((a, b) => a.order - b.order);

  return (
    <>
      {sortedComponents.map((component) => (
        <StorefrontLayoutNode key={component.id} component={component} />
      ))}
    </>
  );
}
