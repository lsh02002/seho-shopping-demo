import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentLayout, LayoutComponent } from "../../../../types/types";
import { useLayoutActions } from "./useLayoutActions";

const mocks = vi.hoisted(() => ({
  updateLayoutRecursive: vi.fn(),
  updateComponentRecursive: vi.fn(),
}));

vi.mock("../../utils/componentTree", () => ({
  updateLayoutRecursive: mocks.updateLayoutRecursive,
  updateComponentRecursive: mocks.updateComponentRecursive,
}));

afterEach(() => {
  vi.clearAllMocks();
});

const createComponent = (id = "button-1"): LayoutComponent =>
  ({
    id,
    type: "button",
    order: 0,
    props: {
      title: "버튼",
    },
    layout: {
      position: "relative",
    },
  }) as LayoutComponent;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  selectedComponentIds: ["button-1"],
  setComponents: vi.fn(),
  setEditLayout: vi.fn(),
  snapLayout: vi.fn((layout: Partial<ComponentLayout>) => layout),
  ...overrides,
});

describe("useLayoutActions", () => {
  describe("updateLayout", () => {
    it("새 layout에 snapLayout을 적용한다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout("button-1", {
          x: 123,
          y: 456,
        });
      });
      expect(options.snapLayout).toHaveBeenCalledWith({
        x: 123,
        y: 456,
      });
    });

    it("snapped layout으로 component layout을 변경한다", () => {
      const snappedLayout = {
        x: 120,
        y: 460,
      };
      const options = createOptions({
        snapLayout: vi.fn(() => snappedLayout),
      });
      const previous = [createComponent()];
      mocks.updateLayoutRecursive.mockReturnValue(previous);
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout("button-1", {
          x: 123,
          y: 456,
        });
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      updater(previous);
      expect(mocks.updateLayoutRecursive).toHaveBeenCalledWith(
        previous,
        "button-1",
        snappedLayout,
      );
    });

    it("updateLayoutRecursive 결과를 그대로 반환한다", () => {
      const options = createOptions();
      const previous = [createComponent()];
      const updated = [
        {
          ...previous[0],
          layout: {
            x: 100,
          },
        },
      ] as LayoutComponent[];
      mocks.updateLayoutRecursive.mockReturnValue(updated);
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout("button-1", {
          x: 100,
        });
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      expect(updater(previous)).toBe(updated);
    });

    it("recordHistory 기본값은 true이다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout("button-1", {
          x: 100,
        });
      });
      expect(options.setComponents).toHaveBeenCalledWith(
        expect.any(Function),
        true,
      );
    });

    it("recordHistory false를 전달할 수 있다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout(
          "button-1",
          {
            x: 100,
          },
          false,
        );
      });
      expect(options.setComponents).toHaveBeenCalledWith(
        expect.any(Function),
        false,
      );
    });

    it("primary selected component이면 editLayout도 변경한다", () => {
      const snappedLayout = {
        x: 120,
        y: 80,
      };
      const options = createOptions({
        selectedComponentIds: ["button-1"],
        snapLayout: vi.fn(() => snappedLayout),
      });
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout("button-1", {
          x: 123,
          y: 77,
        });
      });
      expect(options.setEditLayout).toHaveBeenCalledTimes(1);
      const updater = options.setEditLayout.mock.calls[0][0] as (
        prev: ComponentLayout,
      ) => ComponentLayout;
      expect(
        updater({
          position: "absolute",
          x: 10,
          y: 20,
          width: 300,
        }),
      ).toEqual({
        position: "absolute",
        x: 120,
        y: 80,
        width: 300,
      });
    });

    it("primary selected가 아닌 component는 editLayout을 변경하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout("button-1", {
          x: 100,
        });
      });
      expect(options.setEditLayout).not.toHaveBeenCalled();
    });

    it("마지막 selected id를 primary로 사용한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout("button-2", {
          x: 100,
        });
      });
      expect(options.setEditLayout).toHaveBeenCalledTimes(1);
    });

    it("선택된 component가 없어도 layout 자체는 변경한다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateLayout("button-1", {
          x: 100,
        });
      });
      expect(options.setComponents).toHaveBeenCalledTimes(1);
      expect(options.setEditLayout).not.toHaveBeenCalled();
    });
  });

  describe("updateSelectedComponentImmediate", () => {
    it("선택된 component가 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useLayoutActions(options));
      const componentUpdater = vi.fn((component: LayoutComponent) => component);
      act(() => {
        result.current.updateSelectedComponentImmediate(componentUpdater);
      });
      expect(options.setComponents).not.toHaveBeenCalled();
      expect(mocks.updateComponentRecursive).not.toHaveBeenCalled();
    });

    it("선택된 component가 있으면 setComponents를 호출한다", () => {
      const options = createOptions();
      const componentUpdater = vi.fn((component: LayoutComponent) => component);
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateSelectedComponentImmediate(componentUpdater);
      });
      expect(options.setComponents).toHaveBeenCalledTimes(1);
      expect(options.setComponents.mock.calls[0][0]).toEqual(
        expect.any(Function),
      );
    });

    it("primary selected id로 recursive update를 실행한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const componentUpdater = vi.fn((component: LayoutComponent) => ({
        ...component,
        name: "변경됨",
      }));
      const previous = [
        createComponent("button-1"),
        createComponent("button-2"),
      ];
      mocks.updateComponentRecursive.mockReturnValue(previous);
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateSelectedComponentImmediate(componentUpdater);
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      updater(previous);
      expect(mocks.updateComponentRecursive).toHaveBeenCalledWith(
        previous,
        "button-2",
        componentUpdater,
      );
    });

    it("전달받은 component updater를 그대로 사용한다", () => {
      const options = createOptions();
      const componentUpdater = vi.fn((component: LayoutComponent) => ({
        ...component,
        name: "새 이름",
      }));
      const previous = [createComponent("button-1")];
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((component: LayoutComponent) =>
          component.id === id ? updater(component) : component,
        ),
      );
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateSelectedComponentImmediate(componentUpdater);
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater(previous);
      expect(componentUpdater).toHaveBeenCalledWith(previous[0]);
      expect(next[0].name).toBe("새 이름");
    });

    it("updateComponentRecursive 결과를 그대로 반환한다", () => {
      const options = createOptions();
      const previous = [createComponent()];
      const updated = [
        {
          ...previous[0],
          name: "변경됨",
        },
      ] as LayoutComponent[];
      mocks.updateComponentRecursive.mockReturnValue(updated);
      const componentUpdater = vi.fn((component: LayoutComponent) => component);
      const { result } = renderHook(() => useLayoutActions(options));
      act(() => {
        result.current.updateSelectedComponentImmediate(componentUpdater);
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      expect(updater(previous)).toBe(updated);
    });

    it("rerender 후 최신 primary selected id를 사용한다", () => {
      const setComponents = vi.fn();
      const setEditLayout = vi.fn();
      const snapLayout = vi.fn((layout: Partial<ComponentLayout>) => layout);
      const { result, rerender } = renderHook(
        ({ selectedComponentIds }) =>
          useLayoutActions({
            selectedComponentIds,
            setComponents,
            setEditLayout,
            snapLayout,
          }),
        {
          initialProps: {
            selectedComponentIds: ["button-1"],
          },
        },
      );
      rerender({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const componentUpdater = vi.fn((component: LayoutComponent) => component);
      act(() => {
        result.current.updateSelectedComponentImmediate(componentUpdater);
      });
      const updater = setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = [
        createComponent("button-1"),
        createComponent("button-2"),
      ];
      updater(previous);
      expect(mocks.updateComponentRecursive).toHaveBeenCalledWith(
        previous,
        "button-2",
        componentUpdater,
      );
    });
  });
});
