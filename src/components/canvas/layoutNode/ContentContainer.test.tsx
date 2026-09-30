import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type { CSSProperties, ReactNode } from "react";
import type { ComponentLayout, LayoutComponent } from "../../../types/types";
import ContentContainer from "./ContentContainer";

vi.mock("../DivBox", () => ({
  default: ({
    children,
    style,
    onComponentSelect,
    onEdit,
    onCopy,
    onDelete,
  }: {
    children: ReactNode;
    style?: CSSProperties;
    onComponentSelect?: (multiSelect: boolean) => void;
    onEdit?: () => void;
    onCopy?: () => void;
    onDelete?: () => void;
  }) => (
    <div data-testid="div-box" style={style}>
      <button data-testid="select" onClick={() => onComponentSelect?.(false)}>
        Select
      </button>
      <button data-testid="edit" onClick={onEdit}>
        Edit
      </button>
      <button data-testid="copy" onClick={onCopy}>
        Copy
      </button>
      <button data-testid="delete" onClick={onDelete}>
        Delete
      </button>

      {children}
    </div>
  ),
}));

vi.mock("../CanvasDropZone.tsx", () => ({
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
    />
  ),
}));

const createComponent = (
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
      justifyContent: "space-between",
      alignItems: "stretch",
    },
    layout: {},
    style: {},
    children: [],
    ...overrides,
  }) as LayoutComponent;

const createChild = (
  id: string,
  layout: LayoutComponent["layout"] = {},
): LayoutComponent =>
  ({
    id,
    name: id,
    type: "heading",
    order: 0,
    props: { text: id },
    layout,
    style: {},
  }) as LayoutComponent;

const createProps = (component: LayoutComponent = createComponent()) => {
  const onLayoutChange = vi.fn();
  const onSelect = vi.fn();
  const onEdit = vi.fn();
  const onCopy = vi.fn();
  const onDelete = vi.fn();
  const onCreate = vi.fn();
  const onDrop = vi.fn();
  const executeJsActions = vi.fn();
  return {
    previewMode: false,
    canvasWidth: 960,
    isMobile: false,
    component: component as Extract<
      LayoutComponent,
      { type: "container" | "flex" | "form" }
    >,
    children: "children" in component ? component.children : [],
    draggingIds: [],
    activeDropTarget: null,
    setActiveDropTarget: vi.fn(),
    onLayoutChange,
    onSelect,
    onEdit,
    onCopy,
    onDelete,
    onCreate,
    onDrop,
    snapLayout: (layout: Partial<ComponentLayout>): Partial<ComponentLayout> =>
      layout,
    nodeStyle: {},
    jsEventProps: {},
    executeJsActions,
    handleComponentRef: vi.fn(),
    renderWithPositionParent: (node: React.ReactNode) => node,
    dragHandleView: <div data-testid="drag-handle">drag</div>,
    isPrimarySelected: false,
    isSelected: false,
    presentationEditStyle: {},
    setEditToolbarVisible: vi.fn(),
    renderChildNode: (child: LayoutComponent) => (
      <div data-testid={`child-${child.id}`}>{child.id}</div>
    ),
  };
};

describe("ContentContainer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("container를 렌더링한다", () => {
    const component = createComponent();
    render(<ContentContainer {...createProps(component)} />);
    expect(
      document.querySelector(`[data-component-id="container-1"]`),
    ).toBeInTheDocument();
    expect(screen.getByTestId("div-box")).toBeInTheDocument();
  });

  it("자식 컴포넌트를 렌더링한다", () => {
    const child1 = createChild("child-1");
    const child2 = createChild("child-2");
    const component = createComponent({
      children: [child1, child2],
    });
    render(<ContentContainer {...createProps(component)} />);
    expect(screen.getByTestId("child-child-1")).toBeInTheDocument();
    expect(screen.getByTestId("child-child-2")).toBeInTheDocument();
  });

  it("row에서는 처음과 중간 그리고 마지막에 DropZone을 렌더링한다", () => {
    const component = createComponent({
      children: [createChild("child-1"), createChild("child-2")],
    });
    render(<ContentContainer {...createProps(component)} />);
    const dropZones = screen.getAllByTestId("drop-zone");
    expect(dropZones).toHaveLength(3);
    expect(dropZones[0]).toHaveAttribute("data-index", "0");
    expect(dropZones[1]).toHaveAttribute("data-index", "1");
    expect(dropZones[2]).toHaveAttribute("data-index", "2");
  });

  it("column에서는 각 자식 뒤에 DropZone을 렌더링한다", () => {
    const component = createComponent({
      props: {
        direction: "column",
        gap: 8,
      },
      children: [createChild("child-1"), createChild("child-2")],
    });
    render(<ContentContainer {...createProps(component)} />);
    const dropZones = screen.getAllByTestId("drop-zone");
    expect(dropZones).toHaveLength(3);
    expect(dropZones[0]).toHaveAttribute("data-index", "0");
    expect(dropZones[1]).toHaveAttribute("data-index", "1");
    expect(dropZones[2]).toHaveAttribute("data-index", "2");
  });

  it("모바일에서는 row를 column으로 변경한다", () => {
    const component = createComponent({
      props: {
        direction: "row",
        gap: 8,
      },
      children: [createChild("child-1")],
    });
    const { getAllByTestId } = render(
      <ContentContainer
        {...createProps(component)}
        canvasWidth={960}
        isMobile={true}
      />,
    );
    const dropZones = getAllByTestId("drop-zone");
    expect(dropZones).toHaveLength(2);
    dropZones.forEach((dropZone) => {
      expect(dropZone).toHaveAttribute("data-direction", "column");
    });
  });

  it("canvasWidth가 420보다 크고 모바일이 아니면 row를 유지한다", () => {
    const component = createComponent({
      props: {
        direction: "row",
        gap: 8,
      },
      children: [createChild("child-1")],
    });
    const { getAllByTestId } = render(
      <ContentContainer
        {...createProps(component)}
        canvasWidth={421}
        isMobile={false}
      />,
    );
    getAllByTestId("drop-zone").forEach((dropZone: HTMLElement) => {
      expect(dropZone).toHaveAttribute("data-direction", "row");
    });
  });

  it("canvasWidth가 420 이하이면 row를 column으로 변경한다", () => {
    const component = createComponent({
      children: [createChild("child-1")],
    });
    const { getAllByTestId } = render(
      <ContentContainer
        {...createProps(component)}
        canvasWidth={420}
        isMobile={true}
      />,
    );
    getAllByTestId("drop-zone").forEach((dropZone: HTMLElement) => {
      expect(dropZone).toHaveAttribute("data-direction", "column");
    });
  });

  it("absolute 자식 뒤에는 column DropZone을 추가하지 않는다", () => {
    const component = createComponent({
      props: { direction: "column" },
      children: [createChild("child-1", { position: "absolute" })],
    });
    render(<ContentContainer {...createProps(component)} />);
    expect(screen.queryAllByTestId("drop-zone")).toHaveLength(1);
  });

  it("선택된 컴포넌트에 파란 outline을 적용한다", () => {
    const component = createComponent();
    render(<ContentContainer {...createProps(component)} isSelected />);
    expect(screen.getByTestId("div-box")).toHaveStyle(
      "outline: 2px solid #0d6efd; outline-offset: 2px",
    );
  });

  it("선택되지 않은 Edit 모드에서는 dashed outline을 적용한다", () => {
    const component = createComponent();
    render(<ContentContainer {...createProps(component)} />);
    expect(screen.getByTestId("div-box")).toHaveStyle({
      outline: "1px dashed #adb5bd",
    });
  });

  it("select 이벤트를 전달한다", () => {
    const props = createProps();
    render(<ContentContainer {...props} />);
    fireEvent.click(screen.getByTestId("select"));
    expect(props.onSelect).toHaveBeenCalledWith("container-1", false, false);
  });

  it("edit 이벤트를 전달한다", () => {
    const props = createProps();
    render(<ContentContainer {...props} />);
    fireEvent.click(screen.getByTestId("edit"));
    expect(props.onEdit).toHaveBeenCalledWith("container-1");
  });

  it("copy 이벤트를 전달한다", () => {
    const props = createProps();
    render(<ContentContainer {...props} />);
    fireEvent.click(screen.getByTestId("copy"));
    expect(props.onCopy).toHaveBeenCalledWith("container-1");
  });

  it("delete 이벤트를 전달한다", () => {
    const props = createProps();
    render(<ContentContainer {...props} />);
    fireEvent.click(screen.getByTestId("delete"));
    expect(props.onDelete).toHaveBeenCalledWith("container-1");
  });

  it("컴포넌트 클릭 시 Js Action을 실행한다", () => {
    const props = createProps();
    render(<ContentContainer {...props} />);
    const element = document.querySelector(`[data-component-id="container-1"]`);
    expect(element).not.toBeNull();
    fireEvent.click(element!);
    expect(props.executeJsActions.mock.calls[0][0]).toBe("click");
  });

  it("form 타입이면 form을 렌더링한다", () => {
    const component = createComponent({
      type: "form",
      props: {
        direction: "column",
        action: "/submit",
        method: "post",
      },
    });
    const { container } = render(
      <ContentContainer {...createProps(component)} />,
    );
    const form = container.querySelector("form");
    expect(form).toBeInTheDocument();
    expect(form).toHaveAttribute("action", "/submit");
    expect(form).toHaveAttribute("method", "post");
  });

  it("form submit 기본 동작을 막는다", () => {
    const component = createComponent({
      type: "form",
      props: {
        direction: "column",
      },
    });
    const { container } = render(
      <ContentContainer {...createProps(component)} />,
    );
    const form = container.querySelector("form");
    expect(form).not.toBeNull();
    const submitEvent = new Event("submit", {
      bubbles: true,
      cancelable: true,
    });
    form!.dispatchEvent(submitEvent);
    expect(submitEvent.defaultPrevented).toBe(true);
  });
});
