import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../../types/types";
import { useCrudActions } from "./useCrudActions";

const mocks = vi.hoisted(() => ({
  removeComponentRecursive: vi.fn(),
  findComponentRecursive: vi.fn(),
  findComponentLocation: vi.fn(),
  cloneComponent: vi.fn(),
  insertComponentRecursive: vi.fn(),
}));

vi.mock("../../utils/componentTree", () => ({
  removeComponentRecursive: mocks.removeComponentRecursive,
  findComponentRecursive: mocks.findComponentRecursive,
  findComponentLocation: mocks.findComponentLocation,
  cloneComponent: mocks.cloneComponent,
  insertComponentRecursive: mocks.insertComponentRecursive,
}));

afterEach(() => {
  vi.clearAllMocks();
});

const createButton = (id: string, order = 0): LayoutComponent =>
  ({
    id,
    type: "button",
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
    order,
    props: {},
    children,
  }) as LayoutComponent;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  components: [createButton("button-1", 0), createButton("button-2", 1)],
  selectedComponentIds: [] as string[],
  setSelectedComponentIds: vi.fn(),
  commitHistory: vi.fn(),
  resetEditForm: vi.fn(),
  ...overrides,
});

describe("useCrudActions", () => {
  describe("deleteComponent", () => {
    it("history를 commit한다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteComponent("button-1");
      });
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      expect(options.commitHistory.mock.calls[0][0]).toEqual(
        expect.any(Function),
      );
    });

    it("removeComponentRecursive 결과의 items를 반환한다", () => {
      const options = createOptions();
      const previous = [
        createButton("button-1", 0),
        createButton("button-2", 1),
      ];
      const next = [createButton("button-2", 0)];
      mocks.removeComponentRecursive.mockReturnValue({
        items: next,
      });
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteComponent("button-1");
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      expect(updater(previous)).toBe(next);
      expect(mocks.removeComponentRecursive).toHaveBeenCalledWith(
        previous,
        "button-1",
      );
    });

    it("삭제 대상이 선택되어 있으면 선택 목록에서 제거한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteComponent("button-1");
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledTimes(1);
      const updater = options.setSelectedComponentIds.mock.calls[0][0] as (
        prev: string[],
      ) => string[];
      expect(updater(["button-1", "button-2"])).toEqual(["button-2"]);
    });

    it("삭제 대상이 선택되어 있으면 edit form을 초기화한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1"],
      });
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteComponent("button-1");
      });
      expect(options.resetEditForm).toHaveBeenCalledTimes(1);
    });

    it("삭제 대상이 선택되어 있지 않으면 selection을 변경하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-2"],
      });
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteComponent("button-1");
      });
      expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
      expect(options.resetEditForm).not.toHaveBeenCalled();
    });
  });

  describe("deleteSelectedComponents", () => {
    it("선택된 컴포넌트가 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteSelectedComponents();
      });
      expect(options.commitHistory).not.toHaveBeenCalled();
      expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
      expect(options.resetEditForm).not.toHaveBeenCalled();
    });

    it("선택된 root 컴포넌트를 모두 삭제한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-3"],
      });
      const previous = [
        createButton("button-1", 0),
        createButton("button-2", 1),
        createButton("button-3", 2),
      ];
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteSelectedComponents();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      expect(updater(previous)).toEqual([
        {
          ...previous[1],
          order: 0,
        },
      ]);
    });

    it("중첩된 선택 컴포넌트도 재귀적으로 삭제한다", () => {
      const options = createOptions({
        selectedComponentIds: ["child-2"],
      });
      const previous = [
        createContainer("container-1", [
          createButton("child-1", 0),
          createButton("child-2", 1),
          createButton("child-3", 2),
        ]),
      ];
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteSelectedComponents();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater(previous);
      expect(next).toHaveLength(1);
      const container = next[0];
      expect("children" in container).toBe(true);
      if ("children" in container) {
        expect(container.children.map((child) => child.id)).toEqual([
          "child-1",
          "child-3",
        ]);
      }
    });

    it("삭제 후 자식 order를 다시 정렬한다", () => {
      const options = createOptions({
        selectedComponentIds: ["child-2"],
      });
      const previous = [
        createContainer("container-1", [
          createButton("child-1", 0),
          createButton("child-2", 1),
          createButton("child-3", 2),
        ]),
      ];
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteSelectedComponents();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater(previous);
      const container = next[0];
      if ("children" in container) {
        expect(container.children.map((child) => child.order)).toEqual([0, 1]);
      }
    });

    it("삭제 후 root order도 다시 정렬한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-2"],
      });
      const previous = [
        createButton("button-1", 0),
        createButton("button-2", 1),
        createButton("button-3", 2),
      ];
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteSelectedComponents();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater(previous);
      expect(
        next.map((component) => ({
          id: component.id,
          order: component.order,
        })),
      ).toEqual([
        {
          id: "button-1",
          order: 0,
        },
        {
          id: "button-3",
          order: 1,
        },
      ]);
    });

    it("선택된 부모가 삭제되면 그 자식도 함께 사라진다", () => {
      const options = createOptions({
        selectedComponentIds: ["container-1", "child-1"],
      });
      const previous = [
        createContainer("container-1", [createButton("child-1")], 0),
        createButton("button-1", 1),
      ];
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteSelectedComponents();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      expect(updater(previous).map((component) => component.id)).toEqual([
        "button-1",
      ]);
    });

    it("삭제 후 selection을 초기화한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteSelectedComponents();
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([]);
    });

    it("삭제 후 edit form을 초기화한다", () => {
      const options = createOptions({
        selectedComponentIds: ["button-1"],
      });
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.deleteSelectedComponents();
      });
      expect(options.resetEditForm).toHaveBeenCalledTimes(1);
    });
  });

  describe("copyComponent", () => {
    it("component를 찾지 못하면 아무 작업도 하지 않는다", () => {
      mocks.findComponentRecursive.mockReturnValue(null);
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      const options = createOptions();
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.copyComponent("missing");
      });
      expect(mocks.cloneComponent).not.toHaveBeenCalled();
      expect(options.commitHistory).not.toHaveBeenCalled();
      expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
    });

    it("location을 찾지 못하면 아무 작업도 하지 않는다", () => {
      mocks.findComponentRecursive.mockReturnValue(createButton("button-1"));
      mocks.findComponentLocation.mockReturnValue(null);
      const options = createOptions();
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.copyComponent("button-1");
      });
      expect(mocks.cloneComponent).not.toHaveBeenCalled();
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("components에서 component와 location을 찾는다", () => {
      const component = createButton("button-1");
      const options = createOptions({
        components: [component],
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.cloneComponent.mockReturnValue(createButton("clone-1"));
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.copyComponent("button-1");
      });
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "button-1",
      );
      expect(mocks.findComponentLocation).toHaveBeenCalledWith(
        options.components,
        "button-1",
      );
    });

    it("찾은 component를 clone한다", () => {
      const component = createButton("button-1");
      const options = createOptions({
        components: [component],
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.cloneComponent.mockReturnValue(createButton("clone-1"));
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.copyComponent("button-1");
      });
      expect(mocks.cloneComponent).toHaveBeenCalledWith(component);
    });

    it("복사본을 원본 바로 다음 위치에 삽입한다", () => {
      const component = createButton("button-1");
      const cloned = createButton("clone-1");
      const options = createOptions({
        components: [component],
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.findComponentLocation.mockReturnValue({
        parentId: "container-1",
        index: 2,
      });
      mocks.cloneComponent.mockReturnValue(cloned);
      mocks.insertComponentRecursive.mockReturnValue([]);
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.copyComponent("button-1");
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous: LayoutComponent[] = [];
      updater(previous);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        previous,
        "container-1",
        3,
        cloned,
      );
    });

    it("root component 복사도 바로 다음 위치에 삽입한다", () => {
      const component = createButton("button-1");
      const cloned = createButton("clone-1");
      const options = createOptions({
        components: [component],
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 1,
      });
      mocks.cloneComponent.mockReturnValue(cloned);
      mocks.insertComponentRecursive.mockReturnValue([]);
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.copyComponent("button-1");
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous: LayoutComponent[] = [];
      updater(previous);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        previous,
        null,
        2,
        cloned,
      );
    });

    it("복사된 component를 선택한다", () => {
      const component = createButton("button-1");
      const cloned = createButton("clone-123");
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.cloneComponent.mockReturnValue(cloned);
      const options = createOptions({
        components: [component],
      });
      const { result } = renderHook(() => useCrudActions(options));
      act(() => {
        result.current.copyComponent("button-1");
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
        "clone-123",
      ]);
    });
  });
});
