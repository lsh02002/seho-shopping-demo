import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../../types/types";
import { useSelectionActions } from "./useSelectionActions";

const mocks = vi.hoisted(() => ({
  findComponentRecursive: vi.fn(),
}));

vi.mock("../../utils/componentTree", () => ({
  findComponentRecursive: mocks.findComponentRecursive,
}));

afterEach(() => {
  cleanupDom();
  vi.clearAllMocks();
});

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  if (!CSS.escape) {
    Object.defineProperty(CSS, "escape", {
      configurable: true,
      value: (value: string) => value,
    });
  }
});

const cleanupDom = () => {
  document.body.innerHTML = "";
};

const createComponent = (id: string): LayoutComponent =>
  ({
    id,
    type: "button",
    order: 0,
    props: {
      title: id,
    },
  }) as LayoutComponent;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  components: [
    createComponent("button-1"),
    createComponent("button-2"),
    createComponent("button-3"),
  ],
  selectedComponentIds: [] as string[],
  setSelectedComponentIds: vi.fn(),
  setShowEditModal: vi.fn(),
  loadComponentToEdit: vi.fn(),
  ...overrides,
});

describe("useSelectionActions", () => {
  describe("selectComponent", () => {
    it("존재하지 않는 component면 아무 작업도 하지 않는다", () => {
      mocks.findComponentRecursive.mockReturnValue(null);
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("missing");
      });
      expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
      expect(options.loadComponentToEdit).not.toHaveBeenCalled();
      expect(options.setShowEditModal).not.toHaveBeenCalled();
    });

    it("component를 찾을 때 전체 components를 사용한다", () => {
      const component = createComponent("button-1");
      const options = createOptions();
      mocks.findComponentRecursive.mockReturnValue(component);
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-1");
      });
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "button-1",
      );
    });

    it("일반 선택은 기존 선택을 새 id 하나로 교체한다", () => {
      const component = createComponent("button-2");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-3"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-2");
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
        "button-2",
      ]);
    });

    it("일반 선택 시 component를 edit form에 불러온다", () => {
      const component = createComponent("button-1");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-1");
      });
      expect(options.loadComponentToEdit).toHaveBeenCalledWith(component);
    });

    it("openEditPanel 기본값은 false이다", () => {
      mocks.findComponentRecursive.mockReturnValue(createComponent("button-1"));
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-1");
      });
      expect(options.setShowEditModal).not.toHaveBeenCalled();
    });

    it("openEditPanel이 true면 edit modal을 연다", () => {
      mocks.findComponentRecursive.mockReturnValue(createComponent("button-1"));
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-1", true);
      });
      expect(options.setShowEditModal).toHaveBeenCalledWith(true);
    });

    it("multiSelect에서 새 component를 기존 선택 뒤에 추가한다", () => {
      const component = createComponent("button-3");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-3", false, true);
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
        "button-1",
        "button-2",
        "button-3",
      ]);
    });

    it("multiSelect에서 새 component를 primary edit component로 불러온다", () => {
      const component = createComponent("button-3");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        selectedComponentIds: ["button-1"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-3", false, true);
      });
      expect(options.loadComponentToEdit).toHaveBeenCalledWith(component);
    });

    it("multiSelect에서 새 component 추가 시 modal도 열 수 있다", () => {
      mocks.findComponentRecursive.mockReturnValue(createComponent("button-2"));
      const options = createOptions({
        selectedComponentIds: ["button-1"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-2", true, true);
      });
      expect(options.setShowEditModal).toHaveBeenCalledWith(true);
    });

    it("multiSelect에서 이미 선택된 component를 해제한다", () => {
      const component = createComponent("button-1");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-1", false, true);
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
        "button-2",
      ]);
    });

    it("primary가 아닌 component를 해제하면 edit component를 다시 불러오지 않는다", () => {
      mocks.findComponentRecursive.mockReturnValue(createComponent("button-1"));
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-1", false, true);
      });
      expect(options.loadComponentToEdit).not.toHaveBeenCalled();
    });

    it("primary component를 해제하면 이전 선택을 새 primary로 불러온다", () => {
      const selected = createComponent("button-2");
      const nextPrimary = createComponent("button-1");
      mocks.findComponentRecursive.mockImplementation((_, id: string) => {
        if (id === "button-2") {
          return selected;
        }
        if (id === "button-1") {
          return nextPrimary;
        }
        return null;
      });
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-2", false, true);
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
        "button-1",
      ]);
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "button-1",
      );
      expect(options.loadComponentToEdit).toHaveBeenCalledWith(nextPrimary);
    });

    it("마지막 primary를 해제하면 새 component를 불러오지 않는다", () => {
      mocks.findComponentRecursive.mockReturnValue(createComponent("button-1"));
      const options = createOptions({
        selectedComponentIds: ["button-1"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-1", false, true);
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([]);
      expect(options.loadComponentToEdit).not.toHaveBeenCalled();
    });

    it("primary 해제 후 next component를 찾지 못하면 edit form을 변경하지 않는다", () => {
      const selected = createComponent("button-2");
      mocks.findComponentRecursive.mockImplementation((_, id: string) => {
        if (id === "button-2") {
          return selected;
        }
        return null;
      });
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.selectComponent("button-2", false, true);
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
        "button-1",
      ]);
      expect(options.loadComponentToEdit).not.toHaveBeenCalled();
    });
  });

  describe("editComponent", () => {
    it("component를 단일 선택한다", () => {
      const component = createComponent("button-2");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        selectedComponentIds: ["button-1"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.editComponent("button-2");
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
        "button-2",
      ]);
      expect(options.loadComponentToEdit).toHaveBeenCalledWith(component);
    });

    it("edit modal을 연다", () => {
      mocks.findComponentRecursive.mockReturnValue(createComponent("button-1"));
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.editComponent("button-1");
      });
      expect(options.setShowEditModal).toHaveBeenCalledWith(true);
    });
  });

  describe("resetEditPanelToSelected", () => {
    it("primary selection이 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.resetEditPanelToSelected();
      });
      expect(mocks.findComponentRecursive).not.toHaveBeenCalled();
      expect(options.loadComponentToEdit).not.toHaveBeenCalled();
    });

    it("마지막 selected id의 component를 불러온다", () => {
      const component = createComponent("button-2");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.resetEditPanelToSelected();
      });
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "button-2",
      );
      expect(options.loadComponentToEdit).toHaveBeenCalledWith(component);
    });

    it("primary component를 찾지 못하면 edit form을 변경하지 않는다", () => {
      mocks.findComponentRecursive.mockReturnValue(null);
      const options = createOptions({
        selectedComponentIds: ["button-1"],
      });
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.resetEditPanelToSelected();
      });
      expect(options.loadComponentToEdit).not.toHaveBeenCalled();
    });
  });

  describe("scrollToCanvasComponent", () => {
    const createCanvasElement = (rect: Partial<DOMRect>) => {
      const canvas = document.createElement("div");
      canvas.setAttribute("data-builder-canvas", "");
      const element = document.createElement("div");
      element.setAttribute("data-component-id", "button-1");
      element.getBoundingClientRect = vi.fn(() => ({
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        top: 200,
        left: 200,
        right: 300,
        bottom: 300,
        toJSON: vi.fn(),
        ...rect,
      }));
      element.scrollIntoView = vi.fn();
      canvas.appendChild(element);
      document.body.appendChild(canvas);
      return {
        canvas,
        element,
      };
    };

    it("canvas가 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      expect(() => {
        act(() => {
          result.current.scrollToCanvasComponent("button-1");
        });
      }).not.toThrow();
    });

    it("component element가 없으면 아무 작업도 하지 않는다", () => {
      const canvas = document.createElement("div");
      canvas.setAttribute("data-builder-canvas", "");
      document.body.appendChild(canvas);
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      expect(() => {
        act(() => {
          result.current.scrollToCanvasComponent("missing");
        });
      }).not.toThrow();
    });

    it("component가 화면 안에 있으면 scroll하지 않는다", () => {
      const { element } = createCanvasElement({
        top: 200,
        left: 200,
        right: 400,
        bottom: 400,
      });
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.scrollToCanvasComponent("button-1");
      });
      expect(element.scrollIntoView).not.toHaveBeenCalled();
    });

    it("component가 화면 위쪽 영역을 벗어나면 scroll한다", () => {
      const { element } = createCanvasElement({
        top: 100,
        left: 200,
        right: 400,
        bottom: 300,
      });
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.scrollToCanvasComponent("button-1");
      });
      expect(element.scrollIntoView).toHaveBeenCalledWith({
        behavior: "smooth",
        block: "start",
        inline: "nearest",
      });
    });

    it("component가 화면 왼쪽 영역을 벗어나면 scroll한다", () => {
      const { element } = createCanvasElement({
        top: 200,
        left: 100,
        right: 300,
        bottom: 400,
      });
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.scrollToCanvasComponent("button-1");
      });
      expect(element.scrollIntoView).toHaveBeenCalledTimes(1);
    });

    it("component가 화면 아래쪽을 벗어나면 scroll한다", () => {
      const { element } = createCanvasElement({
        top: 200,
        left: 200,
        right: 400,
        bottom: window.innerHeight - 100,
      });
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.scrollToCanvasComponent("button-1");
      });
      expect(element.scrollIntoView).toHaveBeenCalledTimes(1);
    });

    it("component가 화면 오른쪽을 벗어나면 scroll한다", () => {
      const { element } = createCanvasElement({
        top: 200,
        left: 200,
        right: window.innerWidth - 100,
        bottom: 400,
      });
      const options = createOptions();
      const { result } = renderHook(() => useSelectionActions(options));
      act(() => {
        result.current.scrollToCanvasComponent("button-1");
      });
      expect(element.scrollIntoView).toHaveBeenCalledTimes(1);
    });
  });
});
