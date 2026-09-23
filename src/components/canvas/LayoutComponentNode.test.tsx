import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentLayout, LayoutComponent } from "../../types/types";
import LayoutComponentNode from "./LayoutComponentNode";

const builderValues = new Map<string, unknown>();

vi.mock("../editor/utils/builderState.ts", () => {
  return {
    builderState: {
      subscribe: vi.fn(() => () => {}),
      getVersion: vi.fn(() => 0),
      get: vi.fn((key: string, fallback: unknown) => {
        return builderValues.has(key) ? builderValues.get(key) : fallback;
      }),
    },
  };
});

vi.mock("../../context/usehooks", () => ({
  useEditorConfig: () => ({
    components: {},
  }),
}));

vi.mock("./layoutNode/createBuilderApi", () => ({
  createBuilderApi: vi.fn(() => ({
    nextSlide: vi.fn(),
    prevSlide: vi.fn(),
    gotoSlide: vi.fn(),
  })),
}));

vi.mock("./layoutNode/usePositionParent", () => ({
  usePositionParent: vi.fn(() => ({
    componentRef: {
      current: null,
    },
    handleComponentRef: vi.fn(),
    renderWithPositionParent: (node: React.ReactNode) => node,
  })),
}));

vi.mock("./layoutNode/useComponentDrag", () => ({
  useComponentDrag: vi.fn(() => ({
    handleNativeDragStart: vi.fn(),
    handleNativeDragEnd: vi.fn(),
  })),
}));

vi.mock("./ComponentDragHandle", () => ({
  default: () => <div data-testid="drag-handle">drag</div>,
}));

vi.mock("./CanvasComponentContent", () => ({
  default: ({ component }: { component: LayoutComponent }) => (
    <div data-testid="component-content" data-component-type={component.type}>
      {"text" in component.props
        ? String(component.props.text ?? "")
        : "value" in component.props
          ? String(component.props.value ?? "")
          : component.id}
    </div>
  ),
}));

vi.mock("./CanvasDropZone", () => ({
  default: ({
    parentId,
    index,
    direction,
  }: {
    parentId: string;
    index: number;
    direction: string;
  }) => (
    <div
      data-testid="drop-zone"
      data-parent-id={parentId}
      data-index={index}
      data-direction={direction}
    >
      drop zone
    </div>
  ),
}));

vi.mock("./DivBox", () => ({
  default: ({
    children,
    isSelected,
    style,
    onComponentSelect,
    onEdit,
    onCopy,
    onDelete,
  }: {
    children: React.ReactNode;
    isSelected: boolean;
    style?: React.CSSProperties;
    onComponentSelect: (multiSelect: boolean) => void;
    onEdit: () => void;
    onCopy: () => void;
    onDelete: () => void;
  }) => (
    <div
      data-testid="div-box"
      data-selected={isSelected ? "true" : "false"}
      style={style}
    >
      <button data-testid="select" onClick={() => onComponentSelect?.(false)}>
        Select
      </button>
      <button data-testid="edit" onClick={() => onEdit?.()}>
        Edit
      </button>
      <button data-testid="copy" onClick={() => onCopy?.()}>
        Copy
      </button>
      <button data-testid="delete" onClick={() => onDelete?.()}>
        Delete
      </button>
      {children}
    </div>
  ),
}));

vi.mock("./layoutNode/ContentContainer", () => ({
  default: ({
    component,
    children,
    isSelected,
    renderChildNode,
  }: {
    component: LayoutComponent;
    children: LayoutComponent[];
    isSelected: boolean;
    renderChildNode: (child: LayoutComponent) => React.ReactNode;
  }): React.ReactNode => (
    <div
      data-testid="content-container"
      data-component-id={component.id}
      data-selected={isSelected ? "true" : "false"}
    >
      {children?.map(renderChildNode)}
    </div>
  ),
}));

const createHeading = (
  overrides: Partial<LayoutComponent> = {},
): LayoutComponent =>
  ({
    id: "heading-1",
    name: "Heading",
    type: "heading",
    order: 0,
    props: { text: "Hello" },
    layout: {},
    style: {},
    ...overrides,
  }) as LayoutComponent;

const createContainer = (
  overrides: Partial<LayoutComponent> = {},
): LayoutComponent =>
  ({
    id: "container-1",
    name: "Container",
    type: "container",
    order: 0,
    props: {
      direction: "row",
      gap: 8,
    },
    layout: {},
    style: {},
    children: [],
    ...overrides,
  }) as LayoutComponent;

const createGrid = (
  overrides: Partial<LayoutComponent> = {},
): LayoutComponent =>
  ({
    id: "grid-1",
    name: "Grid",
    type: "grid",
    order: 0,
    props: {
      columns: 2,
      gap: 8,
    },
    layout: {},
    style: {},
    children: [],
    ...overrides,
  }) as LayoutComponent;

const createProps = (component: LayoutComponent = createHeading()) => {
  const onLayoutChange = vi.fn();
  const onSelect = vi.fn();
  const onEdit = vi.fn();
  const onCopy = vi.fn();
  const onDelete = vi.fn();
  const onCreate = vi.fn();
  const onDrop = vi.fn();
  const onDragStart = vi.fn();
  const onDragEnd = vi.fn();

  const onPointerDragStart = vi.fn();
  const onPointerDragMove = vi.fn();
  const onPointerDragEnd = vi.fn();
  const onPointerDragCancel = vi.fn();

  return {
    previewMode: false,
    canvasWidth: 960,
    isMobile: false,
    component,
    selectedComponentIds: [],
    draggingIds: [],
    droppedIds: [],
    layerSearch: "",
    activeDropTarget: null,
    setActiveDropTarget: vi.fn(),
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
    snapLayout: (layout: Partial<ComponentLayout>): Partial<ComponentLayout> =>
      layout,
  };
};

describe("LayoutComponentNode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    builderValues.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("일반 컴포넌트를 렌더링한다", () => {
    const component = createHeading();

    render(<LayoutComponentNode {...createProps(component)} />);

    expect(screen.getByTestId("component-content")).toBeInTheDocument();
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("컴포넌트 id를 DOM에 적용한다", () => {
    const component = createHeading();

    render(<LayoutComponentNode {...createProps(component)} />);

    expect(
      document.querySelector(`[data-component-id="heading-1"]`),
    ).toBeInTheDocument();
  });

  it("선택된 컴포넌트를 DivBox에 전달한다", () => {
    const component = createHeading();

    render(
      <LayoutComponentNode
        {...createProps(component)}
        selectedComponentIds={["heading-1"]}
      />,
    );

    expect(screen.getByTestId("div-box")).toHaveAttribute(
      "data-selected",
      "true",
    );
  });

  it("마지막 선택 컴포넌트만 primary selected가 된다", () => {
    const component = createContainer({
      children: [
        createHeading({
          id: "heading-1",
          order: 0,
        }),
        createHeading({
          id: "heading-2",
          order: 1,
        }),
      ],
    });

    render(
      <LayoutComponentNode
        {...createProps(component)}
        selectedComponentIds={["heading-1", "heading-2"]}
      />,
    );

    const divBoxes = screen.getAllByTestId("div-box");

    expect(divBoxes[0]).toHaveAttribute("data-selected", "false");
    expect(divBoxes[1]).toHaveAttribute("data-selected", "true");
  });

  it("선택되지 않은 컴포넌트는 primary selected가 아니다", () => {
    const component = createHeading({ id: "heading-1" });

    render(
      <LayoutComponentNode
        {...createProps(component)}
        selectedComponentIds={["other"]}
      />,
    );

    expect(screen.getByTestId("div-box")).toHaveAttribute(
      "data-selected",
      "false",
    );
  });

  it("Edit 모드에서 선택된 일반 컴포넌트에 outline을 적용한다", () => {
    const component = createHeading();

    render(
      <LayoutComponentNode
        {...createProps(component)}
        selectedComponentIds={["heading-1"]}
      />,
    );

    expect(screen.getByTestId("div-box")).toHaveStyle(
      "outline: 2px solid #0d6efd",
    );
  });

  it("일반 컴포넌트 선택 이벤트를 전달한다", () => {
    const props = createProps();

    render(<LayoutComponentNode {...props} />);

    fireEvent.click(screen.getByTestId("select"));

    expect(props.onSelect).toHaveBeenCalledWith("heading-1", false, false);
  });

  it("일반 컴포넌트 edit 이벤트를 전달한다", () => {
    const props = createProps();

    render(<LayoutComponentNode {...props} />);

    fireEvent.click(screen.getByTestId("edit"));

    expect(props.onEdit).toHaveBeenCalledWith("heading-1");
  });

  it("일반 컴포넌트 copy 이벤트를 전달한다", () => {
    const props = createProps();

    render(<LayoutComponentNode {...props} />);

    fireEvent.click(screen.getByTestId("copy"));

    expect(props.onCopy).toHaveBeenCalledWith("heading-1");
  });

  it("일반 컴포넌트 delete 이벤트를 전달한다", () => {
    const props = createProps();

    render(<LayoutComponentNode {...props} />);

    fireEvent.click(screen.getByTestId("delete"));

    expect(props.onDelete).toHaveBeenCalledWith("heading-1");
  });

  it("absolute 컴포넌트에 위치 스타일을 적용한다", () => {
    const component = createHeading({
      layout: { position: "absolute", x: 120, y: 80, zIndex: 15 },
    });

    render(<LayoutComponentNode {...createProps(component)} />);

    const element = document.querySelector('[data-component-id="heading-1"]');

    expect(element).toHaveStyle({
      position: "absolute",
      left: "120px",
      top: "80px",
      "z-index": "15",
    });
  });

  it("일반 컴포넌트는 relative 위치를 사용한다", () => {
    const component = createHeading();

    render(<LayoutComponentNode {...createProps(component)} />);

    expect(
      document.querySelector(`[data-component-id="heading-1"]`),
    ).toHaveStyle({
      position: "relative",
    });
  });

  it("droppedIds에 포함된 컴포넌트에 drop animation을 적용한다", () => {
    const component = createHeading();

    render(
      <LayoutComponentNode
        {...createProps(component)}
        droppedIds={["heading-1"]}
      />,
    );

    const element = document.querySelector('[data-component-id="heading-1"]');

    expect(element).toHaveStyle({
      transform: "translateY(-6px) scale(1.015)",
    });
  });

  it("dropped 상태가 아니면 기본 transform을 적용한다", () => {
    const component = createHeading();

    render(<LayoutComponentNode {...createProps(component)} />);

    const element = document.querySelector('[data-component-id="heading-1"]');

    expect(element).toHaveStyle({
      transform: "translateY(0) scale(1)",
    });
  });

  it("visible state binding이 false이면 렌더링하지 않는다", () => {
    builderValues.set("visible", false);

    const component = createHeading({
      stateBindings: [{ target: "visible", stateKey: "visible" }],
    });

    const { container } = render(
      <LayoutComponentNode {...createProps(component)} previewMode />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("visible state binding이 true이면 렌더링한다", () => {
    builderValues.set("visible", true);

    const component = createHeading({
      stateBindings: [{ target: "visible", stateKey: "visible" }],
    });

    render(<LayoutComponentNode {...createProps(component)} previewMode />);

    expect(screen.getByTestId("component-content")).toBeInTheDocument();
  });

  it("preview에서 text state binding을 적용한다", () => {
    builderValues.set("title", "Bound Text");

    const component = createHeading({
      stateBindings: [{ target: "text", stateKey: "title" }],
    });

    render(<LayoutComponentNode {...createProps(component)} previewMode />);

    expect(screen.getByText("Bound Text")).toBeInTheDocument();
  });

  it("Edit에서는 text state binding을 적용하지 않는다", () => {
    builderValues.set("title", "Bound Text");

    const component = createHeading({
      stateBindings: [{ target: "text", stateKey: "title" }],
    });

    render(
      <LayoutComponentNode {...createProps(component)} previewMode={false} />,
    );

    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.queryByText("Bound Text")).not.toBeInTheDocument();
  });

  it("container 타입은 ContentContainer로 전달한다", () => {
    const component = createContainer();

    render(<LayoutComponentNode {...createProps(component)} />);

    expect(screen.getByTestId("content-container")).toHaveAttribute(
      "data-component-id",
      "container-1",
    );
  });

  it("container 자식을 order 순서로 정렬한다", () => {
    const component = createContainer({
      children: [
        createHeading({ id: "heading-2", order: 2, props: { text: "Second" } }),
        createHeading({ id: "heading-1", order: 1, props: { text: "First" } }),
      ],
    });

    render(<LayoutComponentNode {...createProps(component)} />);

    const contents = screen.getAllByTestId("component-content");

    expect(contents[0]).toHaveTextContent("First");
    expect(contents[1]).toHaveTextContent("Second");
  });

  it("빈 grid는 index 0 DropZone을 렌더링한다", () => {
    const component = createGrid();

    render(<LayoutComponentNode {...createProps(component)} />);

    const dropZones = screen.getAllByTestId("drop-zone");
    expect(dropZones).toHaveLength(1);
    expect(dropZones[0]).toHaveAttribute("data-index", "0");
    expect(dropZones[0]).toHaveAttribute("data-direction", "column");
  });

  it("grid 자식 뒤에 DropZone을 렌더링한다", () => {
    const component = createGrid({
      children: [
        createHeading({ id: "child-1" }),
        createHeading({ id: "child-2" }),
      ],
    });

    render(<LayoutComponentNode {...createProps(component)} />);

    const dropZones = screen.getAllByTestId("drop-zone");
    expect(dropZones).toHaveLength(2);
    expect(dropZones[0]).toHaveAttribute("data-index", "1");
    expect(dropZones[1]).toHaveAttribute("data-index", "2");
  });

  it("grid의 absolute 자식 뒤에는 DropZone을 추가하지 않는다", () => {
    const component = createGrid({
      children: [
        createHeading({
          id: "absolute-child",
          layout: { position: "absolute" },
        }),
      ],
    });

    render(<LayoutComponentNode {...createProps(component)} />);

    expect(screen.queryAllByTestId("drop-zone")).toHaveLength(0);
  });

  it("Edit 모드에서 선택된 일반 컴포넌트에 drag handle을 표시한다", () => {
    const component = createHeading();

    render(
      <LayoutComponentNode
        {...createProps(component)}
        selectedComponentIds={["heading-1"]}
      />,
    );

    expect(screen.getByTestId("drag-handle")).toBeInTheDocument();
  });

  it("Preview 모드에서는 drag handle을 표시하지 않는다", () => {
    const component = createHeading();

    render(
      <LayoutComponentNode
        {...createProps(component)}
        selectedComponentIds={["heading-1"]}
        previewMode={true}
      />,
    );

    expect(screen.queryByTestId("drag-handle")).not.toBeInTheDocument();
  });

  it("absolute 컴포넌트에는 drag handle을 표시하지 않는다", () => {
    const component = createHeading({
      layout: { position: "absolute" },
    });

    render(
      <LayoutComponentNode
        {...createProps(component)}
        selectedComponentIds={["heading-1"]}
      />,
    );

    expect(screen.queryByTestId("drag-handle")).not.toBeInTheDocument();
  });
});
