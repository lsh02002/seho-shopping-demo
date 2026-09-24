import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentLayout, LayoutComponent } from "../../../types/types";
import type { ComponentRegistry } from "../registry/componentRegistry";
import { usePositionParent } from "./usePositionParent";

const mocks = vi.hoisted(() => ({
  useEditorConfig: vi.fn(),
  containsComponent: vi.fn(),
  findComponentRecursive: vi.fn(),
  getComponentDisplayName: vi.fn(),
}));

vi.mock("../../../context/usehooks", () => ({
  useEditorConfig: mocks.useEditorConfig,
}));

vi.mock("../utils/componentTree", () => ({
  containsComponent: mocks.containsComponent,
  findComponentRecursive: mocks.findComponentRecursive,
}));

vi.mock("../utils/componentDisplayName", () => ({
  getComponentDisplayName: mocks.getComponentDisplayName,
}));

const componentRegistry = {} as ComponentRegistry;

const createButton = (id: string, order = 0): LayoutComponent =>
  ({
    id,
    type: "button",
    name: id,
    order,
    props: {
      title: id,
    },
  }) as LayoutComponent;

const createContainer = (
  id: string,
  children: LayoutComponent[] = [],
  order = 0,
): LayoutComponent =>
  ({
    id,
    type: "container",
    name: id,
    order,
    props: {},
    children,
  }) as LayoutComponent;

const createProps = (
  overrides: Partial<{
    components: LayoutComponent[];
    selectedComponentIds: string[];
    setEditLayout: React.Dispatch<React.SetStateAction<ComponentLayout>>;
    updateLayout: (id: string, layout: Partial<ComponentLayout>) => void;
  }> = {},
) => ({
  components: [createButton("button-1")],
  selectedComponentIds: ["button-1"],
  setEditLayout: vi.fn(),
  updateLayout: vi.fn(),
  ...overrides,
});

beforeEach(() => {
  mocks.useEditorConfig.mockReturnValue({
    components: componentRegistry,
  });
  mocks.containsComponent.mockReturnValue(false);
  mocks.getComponentDisplayName.mockImplementation(
    (_registry: ComponentRegistry, component: LayoutComponent) =>
      component.name ?? component.type,
  );
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("usePositionParent", () => {
  describe("positionParentOptions", () => {
    it("selection이 없으면 빈 배열을 반환한다", () => {
      const props = createProps({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => usePositionParent(props));
      expect(result.current.positionParentOptions).toEqual([]);
      expect(mocks.findComponentRecursive).not.toHaveBeenCalled();
    });

    it("마지막 selected id를 primary로 사용한다", () => {
      const selected = createButton("button-2");
      mocks.findComponentRecursive.mockReturnValue(selected);
      const props = createProps({
        selectedComponentIds: ["button-1", "button-2"],
      });
      renderHook(() => usePositionParent(props));
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        props.components,
        "button-2",
      );
    });

    it("선택 component를 찾지 못하면 빈 배열을 반환한다", () => {
      mocks.findComponentRecursive.mockReturnValue(null);
      const { result } = renderHook(() => usePositionParent(createProps()));
      expect(result.current.positionParentOptions).toEqual([]);
    });

    it("선택 component 자기 자신은 옵션에서 제외한다", () => {
      const selected = createButton("button-1");
      const other = createButton("button-2", 1);
      mocks.findComponentRecursive.mockReturnValue(selected);
      const props = createProps({
        components: [selected, other],
      });
      const { result } = renderHook(() => usePositionParent(props));
      expect(result.current.positionParentOptions).toEqual([
        {
          id: "button-2",
          label: "button-2",
        },
      ]);
    });

    it("선택 component의 자손은 옵션에서 제외한다", () => {
      const child = createButton("child-1");
      const selected = createContainer("container-1", [child]);
      const other = createButton("button-2", 1);
      mocks.findComponentRecursive.mockReturnValue(selected);
      mocks.containsComponent.mockImplementation(
        (component: LayoutComponent, targetId: string) =>
          component.id === "container-1" && targetId === "child-1",
      );
      const props = createProps({
        components: [selected, other],
      });
      const { result } = renderHook(() => usePositionParent(props));
      expect(result.current.positionParentOptions).toEqual([
        {
          id: "button-2",
          label: "button-2",
        },
      ]);
      expect(
        result.current.positionParentOptions.some(
          (option) => option.id === "child-1",
        ),
      ).toBe(false);
    });

    it("선택 component의 부모는 옵션에 포함한다", () => {
      const selected = createButton("child-1");
      const parent = createContainer("container-1", [selected]);
      mocks.findComponentRecursive.mockReturnValue(selected);
      const props = createProps({
        components: [parent],
      });
      const { result } = renderHook(() => usePositionParent(props));
      expect(result.current.positionParentOptions).toContainEqual({
        id: "container-1",
        label: "container-1",
      });
    });

    it("다른 중첩 component도 옵션에 포함한다", () => {
      const selected = createButton("selected-1");
      const child = createButton("child-1");
      const container = createContainer("container-1", [child], 1);
      mocks.findComponentRecursive.mockReturnValue(selected);
      const props = createProps({
        components: [selected, container],
      });
      const { result } = renderHook(() => usePositionParent(props));
      expect(
        result.current.positionParentOptions.map((option) => option.id),
      ).toEqual(["container-1", "child-1"]);
    });

    it("중첩 depth만큼 전각 공백을 label 앞에 추가한다", () => {
      const selected = createButton("selected-1");
      const grandchild = createButton("grandchild-1");
      const childContainer = createContainer("child-container", [grandchild]);
      const rootContainer = createContainer(
        "root-container",
        [childContainer],
        1,
      );
      mocks.findComponentRecursive.mockReturnValue(selected);
      const props = createProps({
        components: [selected, rootContainer],
      });
      const { result } = renderHook(() => usePositionParent(props));
      expect(result.current.positionParentOptions).toEqual([
        {
          id: "root-container",
          label: "root-container",
        },
        {
          id: "child-container",
          label: "　child-container",
        },
        {
          id: "grandchild-1",
          label: "　　grandchild-1",
        },
      ]);
    });

    it("display name 생성에 registry와 component를 전달한다", () => {
      const selected = createButton("selected-1");
      const other = createButton("button-2");
      mocks.findComponentRecursive.mockReturnValue(selected);
      mocks.getComponentDisplayName.mockReturnValue("표시 이름");
      const props = createProps({
        components: [selected, other],
      });
      const { result } = renderHook(() => usePositionParent(props));
      expect(mocks.getComponentDisplayName).toHaveBeenCalledWith(
        componentRegistry,
        other,
      );
      expect(result.current.positionParentOptions).toEqual([
        {
          id: "button-2",
          label: "표시 이름",
        },
      ]);
    });

    it("원래 component 순회 순서를 유지한다", () => {
      const selected = createButton("selected-1");
      const third = createButton("third", 2);
      const first = createButton("first", 0);
      const second = createButton("second", 1);
      mocks.findComponentRecursive.mockReturnValue(selected);
      const props = createProps({
        components: [selected, third, first, second],
      });
      const { result } = renderHook(() => usePositionParent(props));
      expect(
        result.current.positionParentOptions.map((option) => option.id),
      ).toEqual(["third", "first", "second"]);
    });
  });

  describe("handlePositionParentChange", () => {
    it("selection이 없으면 아무 작업도 하지 않는다", () => {
      const props = createProps({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => usePositionParent(props));
      act(() => {
        result.current.handlePositionParentChange("container-1");
      });
      expect(props.setEditLayout).not.toHaveBeenCalled();
      expect(props.updateLayout).not.toHaveBeenCalled();
    });

    it("editLayout의 positionParentId를 변경한다", () => {
      const setEditLayout = vi.fn();
      const props = createProps({
        setEditLayout,
      });
      const { result } = renderHook(() => usePositionParent(props));
      act(() => {
        result.current.handlePositionParentChange("container-1");
      });
      expect(setEditLayout).toHaveBeenCalledTimes(1);
      const updater = setEditLayout.mock.calls[0][0] as (
        prev: ComponentLayout,
      ) => ComponentLayout;
      expect(
        updater({
          position: "absolute",
          x: 10,
          y: 20,
        }),
      ).toEqual({
        position: "absolute",
        x: 10,
        y: 20,
        positionParentId: "container-1",
      });
    });

    it("실제 component layout도 변경한다", () => {
      const updateLayout = vi.fn();
      const props = createProps({
        selectedComponentIds: ["button-1"],
        updateLayout,
      });
      const { result } = renderHook(() => usePositionParent(props));
      act(() => {
        result.current.handlePositionParentChange("container-1");
      });
      expect(updateLayout).toHaveBeenCalledWith("button-1", {
        positionParentId: "container-1",
      });
    });

    it("마지막 selected component의 layout을 변경한다", () => {
      const updateLayout = vi.fn();
      const props = createProps({
        selectedComponentIds: ["button-1", "button-2"],
        updateLayout,
      });
      const { result } = renderHook(() => usePositionParent(props));
      act(() => {
        result.current.handlePositionParentChange("container-1");
      });
      expect(updateLayout).toHaveBeenCalledWith("button-2", {
        positionParentId: "container-1",
      });
    });

    it("null을 전달하면 position parent를 해제한다", () => {
      const setEditLayout = vi.fn();
      const updateLayout = vi.fn();
      const props = createProps({
        setEditLayout,
        updateLayout,
      });
      const { result } = renderHook(() => usePositionParent(props));
      act(() => {
        result.current.handlePositionParentChange(null);
      });
      const updater = setEditLayout.mock.calls[0][0] as (
        prev: ComponentLayout,
      ) => ComponentLayout;
      expect(
        updater({
          position: "absolute",
          positionParentId: "container-1",
        }),
      ).toEqual({
        position: "absolute",
        positionParentId: null,
      });
      expect(updateLayout).toHaveBeenCalledWith("button-1", {
        positionParentId: null,
      });
    });
  });
});
