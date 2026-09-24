import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../../types/types";
import { useStyleActions } from "./useStyleActions";

const mocks = vi.hoisted(() => ({
  updateComponentRecursive: vi.fn(),
}));

vi.mock("../../utils/componentTree", () => ({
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
    style: {
      backgroundColor: "white",
      padding: "10px",
    },
    contentStyle: {
      color: "black",
      fontSize: "16px",
    },
    customCss: "",
  }) as LayoutComponent;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  selectedComponentIds: ["button-1"],
  setComponents: vi.fn(),
  ...overrides,
});

describe("useStyleActions", () => {
  describe("handleStyleApply", () => {
    it("선택된 component가 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("style", "backgroundColor", "red");
      });
      expect(options.setComponents).not.toHaveBeenCalled();
      expect(mocks.updateComponentRecursive).not.toHaveBeenCalled();
    });

    it("선택된 component가 있으면 setComponents를 호출한다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("style", "backgroundColor", "red");
      });
      expect(options.setComponents).toHaveBeenCalledTimes(1);
      expect(options.setComponents.mock.calls[0][0]).toEqual(
        expect.any(Function),
      );
    });

    it("마지막 selected id를 primary로 사용한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2", "button-3"],
      });
      const previous = [
        createComponent("button-1"),
        createComponent("button-2"),
        createComponent("button-3"),
      ];
      mocks.updateComponentRecursive.mockReturnValue(previous);
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("style", "backgroundColor", "red");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      updater(previous);
      expect(mocks.updateComponentRecursive).toHaveBeenCalledWith(
        previous,
        "button-3",
        expect.any(Function),
      );
    });

    it("style 값을 변경한다", () => {
      const component = createComponent();
      const options = createOptions();
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((item: LayoutComponent) =>
          item.id === id ? updater(item) : item,
        ),
      );
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("style", "backgroundColor", "red");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([component]);
      expect(next[0].style).toEqual({
        backgroundColor: "red",
        padding: "10px",
      });
    });

    it("style의 기존 값을 유지한다", () => {
      const component = createComponent();
      const options = createOptions();
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((item: LayoutComponent) =>
          item.id === id ? updater(item) : item,
        ),
      );
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("style", "borderRadius", "20px");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([component]);
      expect(next[0].style).toEqual({
        backgroundColor: "white",
        padding: "10px",
        borderRadius: "20px",
      });
    });

    it("contentStyle 값을 변경한다", () => {
      const component = createComponent();
      const options = createOptions();
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((item: LayoutComponent) =>
          item.id === id ? updater(item) : item,
        ),
      );
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("contentStyle", "color", "red");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([component]);
      expect(next[0].contentStyle).toEqual({
        color: "red",
        fontSize: "16px",
      });
    });

    it("contentStyle 변경 시 style은 변경하지 않는다", () => {
      const component = createComponent();
      const options = createOptions();
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((item: LayoutComponent) =>
          item.id === id ? updater(item) : item,
        ),
      );
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("contentStyle", "color", "red");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([component]);
      expect(next[0].style).toEqual(component.style);
    });

    it("style 변경 시 contentStyle은 변경하지 않는다", () => {
      const component = createComponent();
      const options = createOptions();
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((item: LayoutComponent) =>
          item.id === id ? updater(item) : item,
        ),
      );
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("style", "backgroundColor", "red");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([component]);
      expect(next[0].contentStyle).toEqual(component.contentStyle);
    });

    it("updateComponentRecursive 결과를 그대로 반환한다", () => {
      const options = createOptions();
      const previous = [createComponent()];
      const updated = [
        {
          ...previous[0],
          style: {
            backgroundColor: "red",
          },
        },
      ] as LayoutComponent[];
      mocks.updateComponentRecursive.mockReturnValue(updated);
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleStyleApply("style", "backgroundColor", "red");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      expect(updater(previous)).toBe(updated);
    });
  });

  describe("handleCustomCssApply", () => {
    it("선택된 component가 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleCustomCssApply("& { color: red; }");
      });
      expect(options.setComponents).not.toHaveBeenCalled();
      expect(mocks.updateComponentRecursive).not.toHaveBeenCalled();
    });

    it("customCss를 적용한다", () => {
      const component = createComponent();
      const options = createOptions();
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((item: LayoutComponent) =>
          item.id === id ? updater(item) : item,
        ),
      );
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleCustomCssApply("& { color: red; }");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([component]);
      expect(next[0].customCss).toBe("& { color: red; }");
    });

    it("빈 customCss도 적용할 수 있다", () => {
      const component = {
        ...createComponent(),
        customCss: "& { color: red; }",
      } as LayoutComponent;
      const options = createOptions();
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((item: LayoutComponent) =>
          item.id === id ? updater(item) : item,
        ),
      );
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleCustomCssApply("");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([component]);
      expect(next[0].customCss).toBe("");
    });

    it("customCss 적용 시 기존 component 속성을 유지한다", () => {
      const component = createComponent();
      const options = createOptions();
      mocks.updateComponentRecursive.mockImplementation((items, id, updater) =>
        items.map((item: LayoutComponent) =>
          item.id === id ? updater(item) : item,
        ),
      );
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleCustomCssApply("&:hover { opacity: 0.5; }");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([component]);
      expect(next[0]).toEqual({
        ...component,
        customCss: "&:hover { opacity: 0.5; }",
      });
    });

    it("마지막 selected id에 customCss를 적용한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const previous = [
        createComponent("button-1"),
        createComponent("button-2"),
      ];
      mocks.updateComponentRecursive.mockReturnValue(previous);
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleCustomCssApply("& { color: red; }");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      updater(previous);
      expect(mocks.updateComponentRecursive).toHaveBeenCalledWith(
        previous,
        "button-2",
        expect.any(Function),
      );
    });

    it("updateComponentRecursive 결과를 그대로 반환한다", () => {
      const options = createOptions();
      const previous = [createComponent()];
      const updated = [
        {
          ...previous[0],
          customCss: "body {}",
        },
      ] as LayoutComponent[];
      mocks.updateComponentRecursive.mockReturnValue(updated);
      const { result } = renderHook(() => useStyleActions(options));
      act(() => {
        result.current.handleCustomCssApply("body {}");
      });
      const updater = options.setComponents.mock.calls[0][0] as (
        items: LayoutComponent[],
      ) => LayoutComponent[];
      expect(updater(previous)).toBe(updated);
    });
  });
});
