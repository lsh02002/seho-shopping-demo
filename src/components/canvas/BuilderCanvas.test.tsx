import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BuilderCanvas from "./BuilderCanvas";
import type { LayoutComponent } from "../../types/types";

const layoutComponentNodeMock = vi.fn();
const canvasDropZoneMock = vi.fn();

vi.mock("./LayoutComponentNode", () => ({
  default: (props: { component: LayoutComponent; previewMode: boolean }) => {
    layoutComponentNodeMock(props);

    return (
      <div data-testid={`component-${props.component.id}`}>
        {props.component.name}
      </div>
    );
  },
}));

vi.mock("./CanvasDropZone", () => ({
  default: (props: {
    parentId: string | null;
    index: number;
    previewMode: boolean;
  }) => {
    canvasDropZoneMock(props);
    return (
      <div
        data-testid="drop-zone"
        data-parent-id={props.parentId ?? "root"}
        data-index={props.index}
      />
    );
  },
}));

vi.mock("../editor/utils/builderState", () => ({
  resetBuilderState: vi.fn(),
}));

const createComponent = (
  id: string,
  order: number,
  position?: "absolute" | "relative",
): LayoutComponent =>
  ({
    id,
    name: `Component ${id}`,
    type: "heading",
    order,
    props: {
      text: `Heading ${id}`,
      level: 2,
    },
    layout: position
      ? {
          position,
        }
      : undefined,
  }) as LayoutComponent;

function createProps(
  overrides: Partial<React.ComponentProps<typeof BuilderCanvas>> = {},
): React.ComponentProps<typeof BuilderCanvas> {
  return {
    previewMode: false,
    canvasWidth: 960,
    isMobile: false,
    components: [],
    selectedComponentIds: [],
    draggingIds: [],
    droppedIds: [],
    layerSearch: "",
    activeDropTarget: null,
    setActiveDropTarget: vi.fn(),
    onLayoutChange: vi.fn(() => {}),
    onSelect: vi.fn(),
    onEdit: vi.fn(),
    onCopy: vi.fn(),
    onDelete: vi.fn(),
    onCreate: vi.fn(),
    onDrop: vi.fn(),
    onDragStart: vi.fn(),
    onDragEnd: vi.fn(),
    onPointerDragStart: vi.fn(),
    onPointerDragMove: vi.fn(),
    onPointerDragEnd: vi.fn(),
    onPointerDragCancel: vi.fn(),
    snapLayout: vi.fn((layout) => layout),
    ...overrides,
  };
}

describe("BuilderCanvas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("order 기준으로 컴포넌트를 정렬한다", () => {
    const components = [
      createComponent("third", 3),
      createComponent("first", 1),
      createComponent("second", 2),
    ];
    render(
      <BuilderCanvas
        {...createProps({
          components,
        })}
      />,
    );
    const renderedComponents = screen.getAllByTestId(/^component-/);
    expect(renderedComponents).toHaveLength(3);
    expect(renderedComponents[0]).toHaveAttribute(
      "data-testid",
      "component-first",
    );
    expect(renderedComponents[1]).toHaveAttribute(
      "data-testid",
      "component-second",
    );
    expect(renderedComponents[2]).toHaveAttribute(
      "data-testid",
      "component-third",
    );
  });

  it("일반 모드에서는 root drop zone을 렌더링한다", () => {
    render(
      <BuilderCanvas
        {...createProps({
          components: [],
        })}
      />,
    );
    const dropZones = screen.getAllByTestId("drop-zone");
    expect(dropZones).toHaveLength(1);
    expect(dropZones[0]).toHaveAttribute("data-parent-id", "root");
    expect(dropZones[0]).toHaveAttribute("data-index", "0");
  });

  it("일반 컴포넌트 뒤에 drop zone을 생성한다", () => {
    const components = [
      createComponent("first", 1),
      createComponent("second", 2),
    ];
    render(
      <BuilderCanvas
        {...createProps({
          components,
        })}
      />,
    );
    const dropZones = screen.getAllByTestId("drop-zone");
    expect(dropZones).toHaveLength(3);
    expect(dropZones[0]).toHaveAttribute("data-index", "0");
    expect(dropZones[1]).toHaveAttribute("data-index", "1");
    expect(dropZones[2]).toHaveAttribute("data-index", "2");
  });

  it("absolute 컴포넌트 뒤에는 drop zone을 생성하지 않는다", () => {
    const components = [
      createComponent("normal", 1),
      createComponent("absolute", 2, "absolute"),
    ];
    render(
      <BuilderCanvas
        {...createProps({
          components,
        })}
      />,
    );
    const dropZones = screen.getAllByTestId("drop-zone");
    // root + normal 뒤
    expect(dropZones).toHaveLength(2);
    expect(dropZones[0]).toHaveAttribute("data-index", "0");
    expect(dropZones[1]).toHaveAttribute("data-index", "1");
  });

  it("LayoutComponentNode에 previewMode를 전달한다", () => {
    render(
      <BuilderCanvas
        {...createProps({
          previewMode: true,
          components: [createComponent("first", 1)],
        })}
      />,
    );
    expect(layoutComponentNodeMock).toHaveBeenCalled();
    const props = layoutComponentNodeMock.mock.calls[0][0];
    expect(props.previewMode).toBe(true);
    expect(props.component.id).toBe("first");
  });

  it("draggable이 아닌 요소의 dragStart를 막는다", () => {
    const { container } = render(
      <BuilderCanvas
        {...createProps({
          components: [],
        })}
      />,
    );
    const canvas = container.querySelector("[data-builder-canvas]");
    expect(canvas).not.toBeNull();
    const event = new Event("dragstart", {
      bubbles: true,
      cancelable: true,
    });
    canvas?.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("canvasWidth를 maxWidth로 적용한다", () => {
    const { container } = render(
      <BuilderCanvas
        {...createProps({
          canvasWidth: 720,
        })}
      />,
    );
    const canvas = container.querySelector("[data-builder-canvas]");
    expect(canvas).toHaveStyle({
      maxWidth: "720px",
    });
  });
});
