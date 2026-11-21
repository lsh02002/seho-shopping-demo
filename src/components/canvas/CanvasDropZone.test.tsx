import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CanvasDropZone, { type CanvasDropTarget } from "./CanvasDropZone";

const createProps = () => {
  const setActiveDropTarget = vi.fn();
  const onDrop = vi.fn();
  const onCreate = vi.fn();

  return {
    previewMode: false,
    parentId: "container-1",
    index: 2,
    direction: "column" as const,
    draggingIds: [] as string[],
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

const getDropZone = () => {
  const zone = document.querySelector<HTMLElement>('[data-drop-zone="true"]');

  if (!zone) {
    throw new Error("CanvasDropZone을 찾을 수 없습니다.");
  }

  return zone;
};

const getHitArea = () => {
  const hitArea = getDropZone().firstElementChild;

  if (!(hitArea instanceof HTMLElement)) {
    throw new Error("DropZone 감지 영역이 없습니다.");
  }

  return hitArea;
};

const getButton = () => screen.getByRole("button", { name: "+" });

describe("CanvasDropZone", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe("기본 렌더링", () => {
    it("DropZone을 렌더링한다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getDropZone()).toBeInTheDocument();
      expect(getDropZone()).toHaveAttribute("data-drop-area", "canvas");
      expect(getDropZone()).toHaveAttribute("data-drop-parent", "container-1");
      expect(getDropZone()).toHaveAttribute("data-drop-index", "2");
    });

    it("parentId가 null이면 root로 표시한다", () => {
      render(<CanvasDropZone {...createProps()} parentId={null} />);

      expect(getDropZone()).toHaveAttribute("data-drop-parent", "root");
    });

    it("column 방향에서는 레이아웃 높이가 0px이다", () => {
      render(<CanvasDropZone {...createProps()} direction="column" />);

      expect(getDropZone()).toHaveStyle({
        width: "100%",
        height: "0px",
        minHeight: "0px",
        minWidth: "0px",
        position: "relative",
        overflow: "visible",
      });
    });

    it("row 방향에서는 레이아웃 너비가 0px이다", () => {
      render(<CanvasDropZone {...createProps()} direction="row" />);

      expect(getDropZone()).toHaveStyle({
        width: "0px",
        height: "100%",
        minWidth: "0px",
        minHeight: "0px",
        position: "relative",
      });
    });

    it("DropZone은 flex 공간을 차지하지 않도록 설정된다", () => {
      render(<CanvasDropZone {...createProps()} />);

      const dropZone = getDropZone();
      const style = dropZone.style;

      expect(style.flex).toBe("0 0 0px");
      expect(style.margin).toBe("0px");
      expect(style.padding).toBe("0px");
      expect(style.borderWidth).toBe("0px");
      expect(style.boxSizing).toBe("border-box");

      expect(style.minWidth).toBe("0px");
      expect(style.minHeight).toBe("0px");
    });
  });

  describe("플로팅 감지 영역", () => {
    it("감지 영역은 absolute로 배치된다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getHitArea()).toHaveStyle({
        position: "absolute",
        pointerEvents: "auto",
      });
    });

    it("column 기본 감지 영역 높이는 3px이다", () => {
      render(<CanvasDropZone {...createProps()} direction="column" />);

      expect(getHitArea()).toHaveStyle({
        width: "100%",
        height: "3px",
        top: "50%",
        left: "0px",
        transform: "translateY(-50%)",
        flexDirection: "row",
      });
    });

    it("row 기본 감지 영역 너비는 3px이다", () => {
      render(<CanvasDropZone {...createProps()} direction="row" />);

      expect(getHitArea()).toHaveStyle({
        width: "3px",
        height: "100%",
        top: "0px",
        left: "50%",
        transform: "translateX(-50%)",
        flexDirection: "column",
      });
    });

    it("column 활성화 시 감지 영역만 32px로 확장된다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          activeDropTarget={{
            parentId: "container-1",
            index: 2,
            area: "canvas",
          }}
        />,
      );

      expect(getDropZone()).toHaveStyle({
        height: "0px",
      });

      expect(getHitArea()).toHaveStyle({
        height: "32px",
      });
    });

    it("row 활성화 시 감지 영역만 32px로 확장된다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          direction="row"
          activeDropTarget={{
            parentId: "container-1",
            index: 2,
            area: "canvas",
          }}
        />,
      );

      expect(getDropZone()).toHaveStyle({
        width: "0px",
      });

      expect(getHitArea()).toHaveStyle({
        width: "32px",
      });
    });

    it("다른 DropZone이 활성화되면 확장되지 않는다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          activeDropTarget={{
            parentId: "container-2",
            index: 5,
            area: "canvas",
          }}
        />,
      );

      expect(getHitArea()).toHaveStyle({
        height: "3px",
        background: "transparent",
      });
    });
  });

  describe("활성화 스타일", () => {
    it("현재 DropZone이 active이면 활성화 스타일을 적용한다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          activeDropTarget={{
            parentId: "container-1",
            index: 2,
            area: "canvas",
          }}
        />,
      );

      expect(getHitArea()).toHaveStyle({
        background: "rgba(13, 110, 253, 0.16)",
        outlineColor: "#0d6efd",
      });

      expect(getDropZone()).toHaveStyle({
        zIndex: "100",
      });
    });

    it("비활성 상태에서는 배경이 투명하다", () => {
      render(<CanvasDropZone {...createProps()} />);

      const hitArea = getHitArea();
      const style = window.getComputedStyle(hitArea);

      expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
      expect(style.outlineColor).toBe("rgba(0, 0, 0, 0)");

      expect(getDropZone()).toHaveStyle({
        zIndex: "10",
      });
    });
  });

  describe("Preview 모드", () => {
    it("Preview 모드에서는 DropZone을 숨긴다", () => {
      render(<CanvasDropZone {...createProps()} previewMode={true} />);

      expect(getDropZone()).toHaveStyle({
        visibility: "hidden",
        pointerEvents: "none",
      });
    });

    it("Edit 모드에서는 DropZone을 표시한다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getDropZone()).toHaveStyle({
        visibility: "visible",
        pointerEvents: "auto",
      });
    });

    it("Preview 모드에서는 active여도 확장되지 않는다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          previewMode={true}
          activeDropTarget={{
            parentId: "container-1",
            index: 2,
            area: "canvas",
          }}
        />,
      );

      expect(getHitArea()).toHaveStyle({
        height: "3px",
      });
    });
  });

  describe("Drag Enter", () => {
    it.each([
      "application/x-pagebuilder-template",
      "application/x-component-type",
      "application/x-layout-component-id",
      "application/x-layout-component-ids",
    ])("%s dragEnter 시 DropZone을 활성화한다", (type) => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.dragEnter(getHitArea(), {
        dataTransfer: createDataTransfer([type]),
      });

      expect(props.setActiveDropTarget).toHaveBeenCalledWith({
        parentId: "container-1",
        index: 2,
        area: "canvas",
      });
    });

    it("유효하지 않은 dragEnter이면 active를 제거한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.dragEnter(getHitArea(), {
        dataTransfer: createDataTransfer(["text/plain"]),
      });

      expect(props.setActiveDropTarget).toHaveBeenCalledWith(null);
    });
  });

  describe("Drag Over", () => {
    it.each([
      "application/x-pagebuilder-template",
      "application/x-component-type",
    ])("%s dragOver에서는 copy를 설정한다", (type) => {
      const props = createProps();
      const dataTransfer = createDataTransfer([type]);

      render(<CanvasDropZone {...props} />);

      fireEvent.dragOver(getHitArea(), {
        dataTransfer,
      });

      expect(dataTransfer.dropEffect).toBe("copy");

      expect(props.setActiveDropTarget).toHaveBeenCalledWith({
        parentId: "container-1",
        index: 2,
        area: "canvas",
      });
    });

    it.each([
      "application/x-layout-component-id",
      "application/x-layout-component-ids",
    ])("%s dragOver에서는 move를 설정한다", (type) => {
      const props = createProps();
      const dataTransfer = createDataTransfer([type]);

      render(<CanvasDropZone {...props} />);

      fireEvent.dragOver(getHitArea(), {
        dataTransfer,
      });

      expect(dataTransfer.dropEffect).toBe("move");
    });

    it("유효하지 않은 dragOver이면 active를 제거한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.dragOver(getHitArea(), {
        dataTransfer: createDataTransfer(["text/plain"]),
      });

      expect(props.setActiveDropTarget).toHaveBeenCalledWith(null);
    });
  });

  describe("Drag Leave 및 Drop", () => {
    it("dragLeave 시 active target을 제거한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.dragLeave(getHitArea(), {
        relatedTarget: null,
      });

      expect(props.setActiveDropTarget).toHaveBeenCalledWith(null);
    });

    it("내부 요소로 이동하면 active를 제거하지 않는다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      const hitArea = getHitArea();
      const button = getButton();

      const event = new Event("dragleave", {
        bubbles: true,
        cancelable: true,
      });

      Object.defineProperty(event, "relatedTarget", {
        configurable: true,
        value: button,
      });

      hitArea.dispatchEvent(event);

      expect(props.setActiveDropTarget).not.toHaveBeenCalledWith(null);
    });

    it("Drop 시 parentId와 index를 전달한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      const dataTransfer = createDataTransfer([
        "application/x-layout-component-id",
      ]);

      fireEvent.drop(getHitArea(), {
        dataTransfer,
      });

      expect(props.onDrop).toHaveBeenCalledTimes(1);
      expect(props.onDrop.mock.calls[0][1]).toBe("container-1");
      expect(props.onDrop.mock.calls[0][2]).toBe(2);
    });
  });

  describe("+ 버튼", () => {
    it("+ 버튼을 렌더링한다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getButton()).toBeInTheDocument();
    });

    it("+ 버튼 클릭 시 onCreate를 호출한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.click(getButton());

      expect(props.onCreate).toHaveBeenCalledWith("container-1", 2);
    });

    it("root 버튼 클릭 시 parentId null을 전달한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} parentId={null} />);

      fireEvent.click(getButton());

      expect(props.onCreate).toHaveBeenCalledWith(null, 2);
    });

    it("드래그 중이면 버튼 pointerEvents가 none이다", () => {
      render(
        <CanvasDropZone {...createProps()} draggingIds={["component-1"]} />,
      );

      expect(getButton()).toHaveStyle({
        pointerEvents: "none",
      });
    });

    it("드래그 중이 아니면 버튼 클릭이 가능하다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getButton()).toHaveStyle({
        pointerEvents: "auto",
      });
    });

    it("column 기본 버튼 높이는 3px이다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getButton()).toHaveStyle({
        width: "72px",
        height: "3px",
      });
    });

    it("row 기본 버튼 너비는 3px이다", () => {
      render(<CanvasDropZone {...createProps()} direction="row" />);

      expect(getButton()).toHaveStyle({
        width: "3px",
        height: "32px",
      });
    });
  });

  describe("마우스 Hover", () => {
    it("마우스를 올리면 버튼 hover 스타일을 적용한다", () => {
      render(<CanvasDropZone {...createProps()} />);

      fireEvent.mouseEnter(getHitArea());

      expect(getButton()).toHaveStyle({
        height: "24px",
        transform: "scale(1.08)",
        color: "#356abe",
      });
    });

    it("마우스가 벗어나면 hover 스타일을 제거한다", () => {
      render(<CanvasDropZone {...createProps()} />);

      fireEvent.mouseEnter(getHitArea());
      fireEvent.mouseLeave(getHitArea());

      expect(getButton()).toHaveStyle({
        height: "3px",
        transform: "scale(1)",
        color: "#64748b",
      });
    });

    it("row 호버 시 버튼 너비가 24px이 된다", () => {
      render(<CanvasDropZone {...createProps()} direction="row" />);

      fireEvent.mouseEnter(getHitArea());

      expect(getButton()).toHaveStyle({
        width: "24px",
        height: "32px",
      });
    });

    it("호버해도 부모 DropZone 크기는 0px이다", () => {
      render(<CanvasDropZone {...createProps()} />);

      fireEvent.mouseEnter(getHitArea());

      expect(getDropZone()).toHaveStyle({
        height: "0px",
      });
    });
  });

  describe("구분선", () => {
    it("column 방향에서는 구분선 2개를 렌더링한다", () => {
      render(<CanvasDropZone {...createProps()} direction="column" />);

      const lines = Array.from(getHitArea().children).filter(
        (element) => element.tagName === "DIV",
      );

      expect(lines).toHaveLength(2);

      lines.forEach((line) => {
        expect(line).toHaveStyle({
          height: "1px",
          pointerEvents: "none",
        });
      });
    });

    it("row 방향에서는 구분선을 렌더링하지 않는다", () => {
      render(<CanvasDropZone {...createProps()} direction="row" />);

      const lines = Array.from(getHitArea().children).filter(
        (element) => element.tagName === "DIV",
      );

      expect(lines).toHaveLength(0);
    });
  });
});
