import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CanvasDropZone, { type CanvasDropTarget } from "./CanvasDropZone";

const createProps = () => ({
  previewMode: false,
  parentId: "container-1" as string | null,
  index: 2,
  direction: "column" as const,
  draggingIds: [] as string[],
  activeDropTarget: null as CanvasDropTarget | null,
  setActiveDropTarget: vi.fn(),
  onDrop: vi.fn(),
  onCreate: vi.fn(),
});

const createDataTransfer = (types: string[]) => ({
  types,
  dropEffect: "none",
});

const getZone = (): HTMLElement => {
  const zone = document.querySelector<HTMLElement>('[data-drop-zone="true"]');

  if (!zone) throw new Error("CanvasDropZone not found");

  return zone;
};

const getHitArea = (): HTMLElement => {
  const area = getZone().firstElementChild;

  if (!(area instanceof HTMLElement)) {
    throw new Error("Hit area not found");
  }

  return area;
};

const getButton = () => screen.getByRole("button", { name: "+" });

const activeTarget: CanvasDropTarget = {
  parentId: "container-1",
  index: 2,
  area: "canvas",
};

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

      expect(getZone()).toBeInTheDocument();
      expect(getZone()).toHaveAttribute("data-drop-area", "canvas");
      expect(getZone()).toHaveAttribute("data-drop-parent", "container-1");
      expect(getZone()).toHaveAttribute("data-drop-index", "2");
    });

    it("parentId가 null이면 root로 표시한다", () => {
      render(<CanvasDropZone {...createProps()} parentId={null} />);

      expect(getZone()).toHaveAttribute("data-drop-parent", "root");
    });

    it("column에서는 레이아웃 높이가 0px이다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getZone()).toHaveStyle({
        position: "relative",
        width: "100%",
        height: "0px",
        minWidth: "100%",
        minHeight: "0px",
      });
    });

    it("row에서는 레이아웃 너비가 0px이다", () => {
      render(<CanvasDropZone {...createProps()} direction="row" />);

      expect(getZone()).toHaveStyle({
        width: "0px",
        height: "100%",
        minWidth: "0px",
        minHeight: "100%",
      });
    });

    it("flex 공간을 차지하지 않도록 설정된다", () => {
      render(<CanvasDropZone {...createProps()} />);

      const style = getZone().style;

      expect(style.flexGrow).toBe("0");
      expect(style.flexShrink).toBe("0");
      expect(style.flexBasis).toBe("0px");
      expect(style.boxSizing).toBe("border-box");
      expect(style.overflow).toBe("visible");
    });
  });

  describe("플로팅 감지 영역", () => {
    it("감지 영역은 absolute이다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getHitArea()).toHaveStyle({
        position: "absolute",
        pointerEvents: "auto",
      });
    });

    it("column 기본 감지 영역은 12px이다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getHitArea()).toHaveStyle({
        width: "100%",
        height: "12px",
        top: "50%",
        transform: "translateY(-50%)",
        flexDirection: "row",
      });
    });

    it("row 기본 감지 영역은 12px이다", () => {
      render(<CanvasDropZone {...createProps()} direction="row" />);

      expect(getHitArea()).toHaveStyle({
        width: "12px",
        height: "100%",
        minHeight: "24px",
        transform: "translateX(-50%)",
        flexDirection: "column",
      });
    });

    it("기존 컴포넌트 드래그 중 column 감지 영역은 16px이다", () => {
      render(
        <CanvasDropZone {...createProps()} draggingIds={["component-1"]} />,
      );

      expect(getHitArea()).toHaveStyle({
        height: "16px",
      });

      expect(getZone()).toHaveStyle({
        height: "0px",
      });
    });

    it("드래그 중 row 감지 영역은 16px이다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          direction="row"
          draggingIds={["component-1"]}
        />,
      );

      expect(getHitArea()).toHaveStyle({
        width: "16px",
      });

      expect(getZone()).toHaveStyle({
        width: "0px",
      });
    });

    it("활성화 시 column 감지 영역은 32px이다", () => {
      render(
        <CanvasDropZone {...createProps()} activeDropTarget={activeTarget} />,
      );

      expect(getHitArea()).toHaveStyle({
        height: "32px",
      });

      expect(getZone()).toHaveStyle({
        height: "0px",
      });
    });

    it("활성화 시 row 감지 영역은 32px이다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          direction="row"
          activeDropTarget={activeTarget}
        />,
      );

      expect(getHitArea()).toHaveStyle({
        width: "32px",
      });

      expect(getZone()).toHaveStyle({
        width: "0px",
      });
    });

    it("다른 DropZone이 활성화되면 확장되지 않는다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          activeDropTarget={{
            parentId: "other",
            index: 0,
            area: "canvas",
          }}
        />,
      );

      expect(getHitArea()).toHaveStyle({
        height: "12px",
      });
    });
  });

  describe("활성화 스타일", () => {
    it("활성화 시 배경과 outline을 적용한다", () => {
      render(
        <CanvasDropZone {...createProps()} activeDropTarget={activeTarget} />,
      );

      const style = getHitArea().style;

      expect(style.backgroundColor).toBe("rgba(13, 110, 253, 0.16)");
      expect(style.outlineColor).toBe("rgb(13, 110, 253)");

      expect(getZone().style.zIndex).toBe("100");
    });

    it("비활성 상태에서는 투명하다", () => {
      render(<CanvasDropZone {...createProps()} />);

      const style = getHitArea().style;

      expect(["transparent", "rgba(0, 0, 0, 0)"]).toContain(
        style.backgroundColor,
      );

      expect(["transparent", "rgba(0, 0, 0, 0)"]).toContain(style.outlineColor);

      expect(getZone().style.zIndex).toBe("0");
    });

    it("드래그 중 z-index는 50이다", () => {
      render(
        <CanvasDropZone {...createProps()} draggingIds={["component-1"]} />,
      );

      expect(getZone().style.zIndex).toBe("50");
      expect(getHitArea().style.zIndex).toBe("50");
    });
  });

  describe("Preview 모드", () => {
    it("Preview 모드에서는 숨긴다", () => {
      render(<CanvasDropZone {...createProps()} previewMode={true} />);

      expect(getZone()).toHaveStyle({
        visibility: "hidden",
        pointerEvents: "none",
      });
    });

    it("Edit 모드에서는 표시한다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getZone()).toHaveStyle({
        visibility: "visible",
        pointerEvents: "auto",
      });
    });

    it("Preview에서는 active여도 32px로 확장되지 않는다", () => {
      render(
        <CanvasDropZone
          {...createProps()}
          previewMode={true}
          activeDropTarget={activeTarget}
        />,
      );

      expect(getHitArea()).toHaveStyle({
        height: "12px",
      });
    });
  });

  describe("Drag Enter", () => {
    it.each([
      "application/x-pagebuilder-template",
      "application/x-component-type",
      "application/x-layout-component-id",
      "application/x-layout-component-ids",
    ])("%s 드래그를 인식한다", (type) => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.dragEnter(getHitArea(), {
        dataTransfer: createDataTransfer([type]),
      });

      expect(props.setActiveDropTarget).toHaveBeenCalledWith(activeTarget);
    });

    it("유효하지 않은 드래그는 활성화를 해제한다", () => {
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
    ])("%s 드래그는 copy로 설정한다", (type) => {
      const props = createProps();
      const dataTransfer = createDataTransfer([type]);

      render(<CanvasDropZone {...props} />);

      fireEvent.dragOver(getHitArea(), {
        dataTransfer,
      });

      expect(dataTransfer.dropEffect).toBe("copy");

      expect(props.setActiveDropTarget).toHaveBeenCalledWith(activeTarget);
    });

    it.each([
      "application/x-layout-component-id",
      "application/x-layout-component-ids",
    ])("%s 드래그는 move로 설정한다", (type) => {
      const props = createProps();
      const dataTransfer = createDataTransfer([type]);

      render(<CanvasDropZone {...props} />);

      fireEvent.dragOver(getHitArea(), {
        dataTransfer,
      });

      expect(dataTransfer.dropEffect).toBe("move");
    });

    it("유효하지 않은 dragOver는 활성화를 해제한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.dragOver(getHitArea(), {
        dataTransfer: createDataTransfer(["text/plain"]),
      });

      expect(props.setActiveDropTarget).toHaveBeenCalledWith(null);
    });
  });

  describe("Drag Leave", () => {
    it("감지 영역 밖으로 나가면 활성화를 해제한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.dragLeave(getHitArea(), {
        relatedTarget: null,
        clientX: -100,
        clientY: -100,
      });

      expect(props.setActiveDropTarget).toHaveBeenCalledWith(null);
    });

    it("내부 요소로 이동하면 활성화를 해제하지 않는다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      const hitArea = getHitArea();
      const button = getButton();

      // jsdom에서 relatedTarget을 직접 지정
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
  });

  describe("Drop", () => {
    it("Drop 시 parentId와 index를 전달한다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} />);

      fireEvent.drop(getHitArea(), {
        dataTransfer: createDataTransfer(["application/x-layout-component-id"]),
      });

      expect(props.onDrop).toHaveBeenCalledTimes(1);
      expect(props.onDrop.mock.calls[0][1]).toBe("container-1");
      expect(props.onDrop.mock.calls[0][2]).toBe(2);
    });

    it("root Drop 시 parentId는 null이다", () => {
      const props = createProps();

      render(<CanvasDropZone {...props} parentId={null} />);

      fireEvent.drop(getHitArea(), {
        dataTransfer: createDataTransfer(["application/x-component-type"]),
      });

      expect(props.onDrop.mock.calls[0][1]).toBe(null);
      expect(props.onDrop.mock.calls[0][2]).toBe(2);
    });
  });

  describe("+ 버튼", () => {
    it("버튼을 렌더링한다", () => {
      render(<CanvasDropZone {...createProps()} />);

      expect(getButton()).toBeInTheDocument();
    });

    it("버튼 클릭 시 onCreate를 호출한다", () => {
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

    it("드래그 중 버튼의 pointerEvents를 검사한다", () => {
      render(
        <CanvasDropZone {...createProps()} draggingIds={["component-1"]} />,
      );

      // 현재 제공된 컴포넌트 코드 기준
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

  describe("Hover", () => {
    it("column 호버 시 버튼 높이가 24px이 된다", () => {
      render(<CanvasDropZone {...createProps()} />);

      fireEvent.mouseEnter(getHitArea());

      expect(getButton()).toHaveStyle({
        height: "24px",
        transform: "scale(1.08)",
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

    it("마우스가 벗어나면 기본 크기로 돌아온다", () => {
      render(<CanvasDropZone {...createProps()} />);

      fireEvent.mouseEnter(getHitArea());
      fireEvent.mouseLeave(getHitArea());

      expect(getButton()).toHaveStyle({
        height: "3px",
        transform: "scale(1)",
      });
    });

    it("호버해도 레이아웃 공간은 0px이다", () => {
      render(<CanvasDropZone {...createProps()} />);

      fireEvent.mouseEnter(getHitArea());

      expect(getZone()).toHaveStyle({
        height: "0px",
      });
    });
  });

  describe("구분선", () => {
    it("column에서는 구분선 2개가 존재한다", () => {
      render(<CanvasDropZone {...createProps()} />);

      const lines = Array.from(getHitArea().children).filter(
        (element) => element.tagName === "DIV",
      );

      expect(lines).toHaveLength(2);
    });

    it("row에서는 구분선이 없다", () => {
      render(<CanvasDropZone {...createProps()} direction="row" />);

      const lines = Array.from(getHitArea().children).filter(
        (element) => element.tagName === "DIV",
      );

      expect(lines).toHaveLength(0);
    });
  });
});
