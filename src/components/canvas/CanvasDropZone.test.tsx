import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CanvasDropZone, { type CanvasDropTarget } from "./CanvasDropZone";

const mocks = vi.hoisted(() => ({
  setIsParentIdNull: vi.fn(),
}));

vi.mock("../../context/usehooks", () => ({
  useLogin: () => ({
    setIsParentIdNull: mocks.setIsParentIdNull,
  }),
}));

const createProps = () => {
  const setActiveDropTarget = vi.fn();
  const onDrop = vi.fn();
  const onCreate = vi.fn();

  return {
    previewMode: false,
    parentId: "container-1",
    index: 2,
    direction: "column" as const,
    draggingIds: [],
    activeDropTarget: null as CanvasDropTarget | null,
    setActiveDropTarget,
    onDrop,
    onCreate,
  };
};

const createDataTransfer = (types: string[]) => ({
  types,
  dropEffect: "none",
});

describe("CanvasDropZone", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("DropZone을 렌더링한다", () => {
    render(<CanvasDropZone {...createProps()} />);

    const dropZone = document.querySelector('[data-drop-zone="true"]');

    expect(dropZone).toBeInTheDocument();
    expect(dropZone).toHaveAttribute("data-drop-area", "canvas");
    expect(dropZone).toHaveAttribute("data-drop-parent", "container-1");
    expect(dropZone).toHaveAttribute("data-drop-index", "2");
  });

  it("parentId가 null이면 root로 표시한다", () => {
    render(<CanvasDropZone {...createProps()} parentId={null} />);

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveAttribute(
      "data-drop-parent",
      "root",
    );
  });

  it("column 방향에서는 row flexDirection을 사용한다", () => {
    render(<CanvasDropZone {...createProps()} direction="column" />);

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveStyle({
      "flex-direction": "row",
      "min-height": "24px",
      height: "24px",
    });
  });

  it("row 방향에서는 column flexDirection을 사용한다", () => {
    render(<CanvasDropZone {...createProps()} direction="row" />);

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveStyle({
      "flex-direction": "column",
      "min-width": "24px",
      width: "24px",
    });
  });

  it("드래그 중이면 column DropZone 높이가 32px이 된다", () => {
    render(<CanvasDropZone {...createProps()} draggingIds={["component-1"]} />);

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveStyle({
      "min-height": "32px",
      height: "32px",
    });
  });

  it("드래그 중이면 row DropZone 너비가 32px이 된다", () => {
    render(
      <CanvasDropZone
        {...createProps()}
        direction="row"
        draggingIds={["component-1"]}
      />,
    );

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveStyle({
      "min-width": "32px",
      width: "32px",
    });
  });

  it("Preview 모드에서는 DropZone을 숨긴다", () => {
    render(<CanvasDropZone {...createProps()} previewMode={true} />);

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveStyle({
      visibility: "hidden",
    });
  });

  it("Edit 모드에서는 DropZone을 표시한다", () => {
    render(<CanvasDropZone {...createProps()} />);

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveStyle({
      visibility: "visible",
    });
  });

  it("현재 DropZone이 active이면 active 스타일을 적용한다", () => {
    render(
      <CanvasDropZone
        {...createProps()}
        activeDropTarget={{ parentId: "container-1", index: 2, area: "canvas" }}
      />,
    );

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveStyle({
      background: "rgba(13, 110, 253, 0.16)",
      "outline-color": "#0d6efd",
    });
  });

  it("다른 DropZone이 active이면 active 스타일을 적용하지 않는다", () => {
    render(
      <CanvasDropZone
        {...createProps()}
        activeDropTarget={{ parentId: "container-2", index: 5, area: "canvas" }}
      />,
    );

    expect(document.querySelector('[data-drop-zone="true"]')).toHaveStyle({
      background: "transparent",
      "outline-color": "rgba(0, 0, 0, 0)",
    });
  });

  it("새 컴포넌트 dragEnter 시 현재 DropZone을 활성화한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    fireEvent.dragEnter(dropZone, {
      dataTransfer: createDataTransfer(["application/x-component-type"]),
    });

    expect(props.setActiveDropTarget).toHaveBeenCalledWith(
      expect.objectContaining({
        parentId: "container-1",
        index: 2,
        area: "canvas",
      }),
    );
  });

  it("기존 컴포넌트 dragEnter 시 현재 DropZone을 활성화한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    fireEvent.dragEnter(dropZone, {
      dataTransfer: createDataTransfer(["application/x-layout-component-id"]),
    });

    expect(props.setActiveDropTarget).toHaveBeenCalledWith({
      parentId: "container-1",
      index: 2,
      area: "canvas",
    });
  });

  it("다중 기존 컴포넌트 dragEnter도 허용한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    fireEvent.dragEnter(dropZone, {
      dataTransfer: createDataTransfer(["application/x-layout-component-ids"]),
    });

    expect(props.setActiveDropTarget).toHaveBeenCalledWith(
      expect.objectContaining({
        parentId: "container-1",
        index: 2,
        area: "canvas",
      }),
    );
  });

  it("템플릿 dragEnter도 허용한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    fireEvent.dragEnter(dropZone, {
      dataTransfer: createDataTransfer(["application/x-pagebuilder-template"]),
    });

    expect(props.setActiveDropTarget).toHaveBeenCalledWith(
      expect.objectContaining({
        parentId: "container-1",
        index: 2,
        area: "canvas",
      }),
    );
  });

  it("유효하지 않은 dragEnter이면 active target을 제거한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    fireEvent.dragEnter(dropZone, {
      dataTransfer: createDataTransfer(["text/plain"]),
    });

    expect(props.setActiveDropTarget).toHaveBeenCalledWith(null);
  });

  it("새 컴포넌트 dragOver에서는 dropEffect를 copy로 설정한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    const dataTransfer = createDataTransfer(["application/x-component-type"]);

    fireEvent.dragOver(dropZone, {
      dataTransfer,
    });

    expect(dataTransfer.dropEffect).toBe("copy");
    expect(props.setActiveDropTarget).toHaveBeenCalledWith({
      parentId: "container-1",
      index: 2,
      area: "canvas",
    });
  });

  it("템플릿 dragOver에서는 dropEffect를 copy로 설정한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    const dataTransfer = createDataTransfer([
      "application/x-pagebuilder-template",
    ]);

    fireEvent.dragOver(dropZone, {
      dataTransfer,
    });

    expect(dataTransfer.dropEffect).toBe("copy");
  });

  it("기존 컴포넌트 dragOver에서는 dropEffect를 move로 설정한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    const dataTransfer = createDataTransfer([
      "application/x-layout-component-ids",
    ]);

    fireEvent.dragOver(dropZone, {
      dataTransfer,
    });

    expect(dataTransfer.dropEffect).toBe("move");
  });

  it("유효하지 않은 dragOver이면 active target을 제거한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    const dataTransfer = createDataTransfer(["text/plain"]);

    fireEvent.dragOver(dropZone, {
      dataTransfer,
    });

    expect(props.setActiveDropTarget).toHaveBeenCalledWith(null);
  });

  it("dragLeave 시 active target을 제거한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    fireEvent.dragLeave(dropZone, { relatedTarget: null });

    expect(props.setActiveDropTarget).toHaveBeenCalledWith(null);
  });

  it("Drop 시 parentId와 index를 전달한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    const dataTransfer = createDataTransfer([
      "application/x-layout-component-id",
    ]);

    fireEvent.drop(dropZone, {
      dataTransfer,
    });

    expect(props.onDrop).toHaveBeenCalledTimes(1);
    expect(props.onDrop.mock.calls[0][1]).toBe("container-1");
    expect(props.onDrop.mock.calls[0][2]).toBe(2);
  });

  it("+ 버튼 클릭 시 컴포넌트 생성 callback을 호출한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "+" }));

    expect(props.onCreate).toHaveBeenCalledWith("container-1", 2);
  });

  it("root + 버튼 클릭 시 parentId null 상태를 설정한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} parentId={null} />);

    fireEvent.click(screen.getByRole("button", { name: "+" }));

    expect(mocks.setIsParentIdNull).toHaveBeenCalledWith(true);
    expect(props.onCreate).toHaveBeenCalledWith(null, 2);
  });

  it("자식 DropZone + 버튼 클릭시 parentId null 상태를 false로 설정한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} parentId="container-1" />);

    fireEvent.click(screen.getByRole("button", { name: "+" }));

    expect(mocks.setIsParentIdNull).toHaveBeenCalledWith(false);
  });

  it("드래그 중이면 + 버튼 pointerEvents를 none으로 설정한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} draggingIds={["component-1"]} />);

    expect(screen.getByRole("button", { name: "+" })).toHaveStyle(
      "pointer-events: none",
    );
  });

  it("마우스를 올리면 + hover 스타일을 적용한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    const button = screen.getByRole("button", { name: "+" });

    fireEvent.mouseEnter(dropZone);

    expect(button).toHaveStyle({ transform: "scale(1.08)", color: "#2563eb" });
  });

  it("마우스가 벗어나면 + 버튼 hover 스타일을 제거한다", () => {
    const props = createProps();

    render(<CanvasDropZone {...props} />);

    const dropZone = document.querySelector(
      '[data-drop-zone="true"]',
    ) as HTMLElement;

    const button = screen.getByRole("button", { name: "+" });

    fireEvent.mouseEnter(dropZone);
    fireEvent.mouseLeave(dropZone);

    expect(button).toHaveStyle({ transform: "scale(1)", color: "#64748b" });
  });
});
