import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DragEvent, PointerEvent } from "react";
import type { LayoutComponent } from "../../../types/types";
import { useComponentDragDrop } from "./useComponentDragDrop";

const mocks = vi.hoisted(() => ({
  containsComponent: vi.fn(),
  findComponentLocation: vi.fn(),
  findComponentRecursive: vi.fn(),
  insertComponentRecursive: vi.fn(),
  removeComponentRecursive: vi.fn(),
}));

vi.mock("../utils/componentTree", () => ({
  containsComponent: mocks.containsComponent,
  findComponentLocation: mocks.findComponentLocation,
  findComponentRecursive: mocks.findComponentRecursive,
  insertComponentRecursive: mocks.insertComponentRecursive,
  removeComponentRecursive: mocks.removeComponentRecursive,
}));

const createComponent = (
  id: string,
  type = "container",
  order = 0,
): LayoutComponent =>
  ({
    id,
    name: id,
    type,
    order,
    props: {},
    children: [],
  }) as LayoutComponent;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  components: [
    createComponent("slide-1", "container", 0),
    createComponent("slide-2", "container", 1),
  ],
  layerSearch: "",
  selectedComponentIds: [] as string[],
  dropTemplate: vi.fn(() => false),
  commitHistory: vi.fn(),
  makeComponentByType: vi.fn(() => createComponent("new-1", "container")),
  setSelectedComponentIds: vi.fn(),
  ...overrides,
});

const createDataTransfer = (values: Record<string, string> = {}) => ({
  effectAllowed: "",
  setData: vi.fn(),
  getData: vi.fn((type: string) => values[type] ?? ""),
});

const createDragEvent = (values: Record<string, string> = {}) => {
  const dataTransfer = createDataTransfer(values);
  const event = {
    dataTransfer,
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  } as unknown as DragEvent<HTMLElement>;
  return {
    event,
    dataTransfer,
  };
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal("alert", vi.fn());
  mocks.containsComponent.mockReturnValue(false);
});

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("useComponentDragDrop", () => {
  describe("moveComponent", () => {
    it("source component를 찾지 못하면 이동하지 않는다", () => {
      mocks.findComponentLocation.mockReturnValue(null);
      mocks.findComponentRecursive.mockReturnValue(null);
      const options = createOptions();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.moveComponent("missing", null, 0);
      });
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("자기 자식 안으로 이동할 수 없다", () => {
      const component = createComponent("container-1");
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.containsComponent.mockReturnValue(true);
      const options = createOptions();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.moveComponent("container-1", "child-1", 0);
      });
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("같은 부모에서 뒤쪽으로 이동하면 target index를 보정한다", () => {
      const component = createComponent("slide-1");
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.moveComponent("slide-1", null, 2);
      });
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = options.components;
      const removedItems = [createComponent("slide-2")];
      mocks.removeComponentRecursive.mockReturnValue({
        items: removedItems,
        removed: component,
      });
      mocks.insertComponentRecursive.mockReturnValue([
        ...removedItems,
        component,
      ]);
      updater(previous);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        removedItems,
        null,
        1,
        component,
      );
    });

    it("보정된 위치가 원래 위치와 같으면 이동하지 않는다", () => {
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(createComponent("slide-1"));
      const options = createOptions();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.moveComponent("slide-1", null, 1);
      });
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("remove에 실패하면 기존 배열을 반환한다", () => {
      const component = createComponent("slide-1");
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.removeComponentRecursive.mockReturnValue({
        items: [],
        removed: null,
      });
      const options = createOptions();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.moveComponent("slide-1", null, 2);
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = options.components;
      expect(updater(previous)).toBe(previous);
      expect(mocks.insertComponentRecursive).not.toHaveBeenCalled();
    });
  });

  describe("handleDragStart", () => {
    it("선택되지 않은 component는 단독으로 drag한다", () => {
      const options = createOptions({
        selectedComponentIds: ["slide-1"],
      });
      const { event, dataTransfer } = createDragEvent();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDragStart(event, "slide-2");
      });
      expect(dataTransfer.effectAllowed).toBe("move");
      expect(dataTransfer.setData).toHaveBeenCalledWith(
        "application/x-layout-component-ids",
        JSON.stringify(["slide-2"]),
      );
      expect(result.current.draggingIds).toEqual(["slide-2"]);
    });

    it("선택된 component를 drag하면 전체 selection을 drag한다", () => {
      const options = createOptions({
        selectedComponentIds: ["slide-1", "slide-2"],
      });
      const { event, dataTransfer } = createDragEvent();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDragStart(event, "slide-1");
      });
      expect(dataTransfer.setData).toHaveBeenCalledWith(
        "application/x-layout-component-ids",
        JSON.stringify(["slide-1", "slide-2"]),
      );
      expect(result.current.draggingIds).toEqual(["slide-1", "slide-2"]);
    });

    it("호환용 단일 id와 text/plain도 저장한다", () => {
      const options = createOptions();
      const { event, dataTransfer } = createDragEvent();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDragStart(event, "slide-1");
      });
      expect(dataTransfer.setData).toHaveBeenCalledWith(
        "application/x-layout-component-id",
        "slide-1",
      );
      expect(dataTransfer.setData).toHaveBeenCalledWith(
        "text/plain",
        "slide-1",
      );
    });
  });

  describe("handleDragEnd", () => {
    it("dragging 상태와 active target을 초기화한다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.setDraggingIds(["slide-1"]);
        result.current.setActiveDropTarget({
          parentId: null,
          index: 1,
          area: "canvas",
        });
      });
      act(() => {
        result.current.handleDragEnd();
      });
      expect(result.current.draggingIds).toEqual([]);
      expect(result.current.activeDropTarget).toBeNull();
    });
  });

  describe("handlePointerDragStart", () => {
    it("layerSearch 중에는 pointer drag를 시작하지 않는다", () => {
      const options = createOptions({
        layerSearch: "button",
      });
      const currentTarget = {
        setPointerCapture: vi.fn(),
      };
      const event = {
        pointerType: "touch",
        pointerId: 1,
        currentTarget,
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      } as unknown as PointerEvent<HTMLElement>;
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handlePointerDragStart(event, "slide-1");
      });
      expect(currentTarget.setPointerCapture).not.toHaveBeenCalled();
      expect(result.current.draggingIds).toEqual([]);
    });

    it("mouse pointer는 처리하지 않는다", () => {
      const options = createOptions();
      const currentTarget = {
        setPointerCapture: vi.fn(),
      };
      const event = {
        pointerType: "mouse",
        pointerId: 1,
        currentTarget,
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      } as unknown as PointerEvent<HTMLElement>;
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handlePointerDragStart(event, "slide-1");
      });
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(currentTarget.setPointerCapture).not.toHaveBeenCalled();
    });

    it("touch pointer drag를 시작한다", () => {
      const options = createOptions();
      const currentTarget = {
        setPointerCapture: vi.fn(),
      };
      const event = {
        pointerType: "touch",
        pointerId: 7,
        currentTarget,
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      } as unknown as PointerEvent<HTMLElement>;
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handlePointerDragStart(event, "slide-1");
      });
      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(currentTarget.setPointerCapture).toHaveBeenCalledWith(7);
      expect(result.current.draggingIds).toEqual(["slide-1"]);
    });

    it("다중 선택 중 선택된 component를 touch drag하면 전체를 dragging 상태로 만든다", () => {
      const options = createOptions({
        selectedComponentIds: ["slide-1", "slide-2"],
      });
      const event = {
        pointerType: "touch",
        pointerId: 1,
        currentTarget: {
          setPointerCapture: vi.fn(),
        },
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      } as unknown as PointerEvent<HTMLElement>;
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handlePointerDragStart(event, "slide-1");
      });
      expect(result.current.draggingIds).toEqual(["slide-1", "slide-2"]);
    });
  });

  describe("handleDrop", () => {
    it("drop event의 기본 동작과 전파를 막는다", () => {
      const options = createOptions();
      const { event } = createDragEvent();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDrop(event, null, 0);
      });
      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it("새 component type을 drop하면 생성 후 삽입한다", () => {
      const newComponent = createComponent("new-slide", "container");
      const options = createOptions({
        makeComponentByType: vi.fn(() => newComponent),
      });
      const { event } = createDragEvent({
        "application/x-component-type": "container",
      });
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDrop(event, null, 1);
      });
      expect(options.makeComponentByType).toHaveBeenCalledWith("container");
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
        "new-slide",
      ]);
    });

    it("루트에 일반 component를 새로 drop할 수 없다", () => {
      const options = createOptions();
      const { event } = createDragEvent({
        "application/x-component-type": "button",
      });
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDrop(event, null, 0);
      });
      expect(alert).toHaveBeenCalledWith(
        "루트에 드롭할 수 없는 컴포넌트입니다.",
      );
      expect(options.makeComponentByType).not.toHaveBeenCalled();
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("자식 위치에는 일반 component를 drop할 수 있다", () => {
      const newComponent = createComponent("button-1", "button");
      const options = createOptions({
        makeComponentByType: vi.fn(() => newComponent),
      });
      const { event } = createDragEvent({
        "application/x-component-type": "button",
      });
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDrop(event, "slide-1", 0);
      });
      expect(options.makeComponentByType).toHaveBeenCalledWith("button");
      expect(options.commitHistory).toHaveBeenCalled();
    });

    it("template drop이 처리되면 기존 component drop을 진행하지 않는다", () => {
      const options = createOptions({
        dropTemplate: vi.fn(() => true),
      });
      const { event } = createDragEvent();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDrop(event, null, 0);
      });
      expect(options.dropTemplate).toHaveBeenCalledWith(event, null, 0);
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("잘못된 multi JSON은 단일 drag fallback을 사용한다", () => {
      const component = createComponent("slide-1");
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions();
      const { event } = createDragEvent({
        "application/x-layout-component-ids": "{invalid",
        "application/x-layout-component-id": "slide-1",
      });
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDrop(event, null, 2);
      });
      expect(options.commitHistory).toHaveBeenCalled();
    });

    it("일반 component를 root로 이동할 수 없다", () => {
      const component = createComponent("button-1", "button");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions();
      const { event } = createDragEvent({
        "application/x-layout-component-id": "button-1",
      });
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDrop(event, null, 0);
      });
      expect(alert).toHaveBeenCalledWith(
        "루트에 드롭할 수 없는 컴포넌트입니다.",
      );
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("drop id가 없으면 active target만 초기화한다", () => {
      const options = createOptions();
      const { event } = createDragEvent();
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.setActiveDropTarget({
          parentId: null,
          index: 2,
          area: "canvas",
        });
      });
      act(() => {
        result.current.handleDrop(event, null, 0);
      });
      expect(result.current.activeDropTarget).toBeNull();
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("drop animation은 250ms 후 제거된다", () => {
      const newComponent = createComponent("new-slide", "container");
      const options = createOptions({
        makeComponentByType: vi.fn(() => newComponent),
      });
      const { event } = createDragEvent({
        "application/x-component-type": "container",
      });
      const { result } = renderHook(() => useComponentDragDrop(options));
      act(() => {
        result.current.handleDrop(event, null, 0);
      });
      expect(result.current.droppedIds).toEqual(["new-slide"]);
      act(() => {
        vi.advanceTimersByTime(249);
      });
      expect(result.current.droppedIds).toEqual(["new-slide"]);
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(result.current.droppedIds).toEqual([]);
    });
  });
});
