import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import { useEditorShortcuts } from "./useEditorShortcuts";

const mocks = vi.hoisted(() => ({
  cloneComponent: vi.fn(),
  findComponentLocation: vi.fn(),
  findComponentRecursive: vi.fn(),
  insertComponentRecursive: vi.fn(),
  normalizeOrder: vi.fn(),
}));

vi.mock("../utils/componentTree", () => ({
  cloneComponent: mocks.cloneComponent,
  findComponentLocation: mocks.findComponentLocation,
  findComponentRecursive: mocks.findComponentRecursive,
  insertComponentRecursive: mocks.insertComponentRecursive,
  normalizeOrder: mocks.normalizeOrder,
}));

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
  components: [createButton("button-1")],
  selectedComponentIds: ["button-1"],
  commitHistory: vi.fn(),
  setSelectedComponentIds: vi.fn(),
  ...overrides,
});

const dispatchShortcut = (
  key: string,
  options: KeyboardEventInit = {},
  target: HTMLElement | Window = window,
) => {
  const event = new KeyboardEvent("keydown", {
    key,
    ctrlKey: true,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  document.body.innerHTML = "";
});

describe("useEditorShortcuts", () => {
  describe("복사", () => {
    it("Ctrl+C로 선택 component를 복사한다", () => {
      const component = createButton("button-1");
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        components: [component],
      });
      renderHook(() => useEditorShortcuts(options));
      const event = dispatchShortcut("c");
      expect(event.defaultPrevented).toBe(true);
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "button-1",
      );
    });

    it("선택이 없으면 Ctrl+C를 처리하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      renderHook(() => useEditorShortcuts(options));
      const event = dispatchShortcut("c");
      expect(event.defaultPrevented).toBe(false);
    });

    it("존재하는 component가 없으면 복사를 처리하지 않는다", () => {
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(null);
      const options = createOptions();
      renderHook(() => useEditorShortcuts(options));
      const event = dispatchShortcut("c");
      expect(event.defaultPrevented).toBe(false);
    });

    it("부모와 자식이 함께 선택되면 부모만 복사한다", () => {
      const child = createButton("child-1");
      const parent = createContainer("parent-1", [child]);
      mocks.findComponentLocation.mockImplementation(
        (_components: LayoutComponent[], id: string) => {
          if (id === "parent-1") {
            return {
              parentId: null,
              index: 0,
            };
          }
          if (id === "child-1") {
            return {
              parentId: "parent-1",
              index: 0,
            };
          }
          return null;
        },
      );

      mocks.findComponentRecursive.mockImplementation(
        (_components: LayoutComponent[], id: string) => {
          if (id === "parent-1") {
            return parent;
          }
          if (id === "child-1") {
            return child;
          }
          return null;
        },
      );
      const options = createOptions({
        components: [parent],
        selectedComponentIds: ["parent-1", "child-1"],
      });
      renderHook(() => useEditorShortcuts(options));
      dispatchShortcut("c");
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "parent-1",
      );
      expect(mocks.findComponentRecursive).not.toHaveBeenCalledWith(
        options.components,
        "child-1",
      );
    });
  });

  describe("붙여넣기", () => {
    it("복사된 component가 없으면 Ctrl+V를 처리하지 않는다", () => {
      const options = createOptions();
      renderHook(() => useEditorShortcuts(options));
      const event = dispatchShortcut("v");
      expect(event.defaultPrevented).toBe(false);
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("primary selection이 없으면 root 끝에 붙여넣는다", () => {
      const component = createButton("button-1");
      const clone = createButton("clone-1");
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.cloneComponent.mockReturnValue(clone);
      const normalized = [component, clone];
      mocks.normalizeOrder.mockReturnValue(normalized);
      const options = createOptions({
        components: [component],
        selectedComponentIds: ["button-1"],
      });
      const { rerender } = renderHook(
        ({ selectedComponentIds }) =>
          useEditorShortcuts({
            ...options,
            selectedComponentIds,
          }),
        {
          initialProps: {
            selectedComponentIds: ["button-1"],
          },
        },
      );
      dispatchShortcut("c");
      rerender({
        selectedComponentIds: [],
      });
      const event = dispatchShortcut("v");
      expect(event.defaultPrevented).toBe(true);
      expect(mocks.cloneComponent).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "button-1",
        }),
      );
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = [component];
      expect(updater(previous)).toBe(normalized);
      expect(mocks.normalizeOrder).toHaveBeenCalledWith([component, clone]);
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith(["clone-1"]);
    });

    it("container가 선택되어 있으면 container 마지막에 붙여넣는다", () => {
      const copied = createButton("button-1");
      const existing = createButton("existing-1");
      const container = createContainer("container-1", [existing]);
      const clone = createButton("clone-1");
      mocks.findComponentLocation.mockImplementation(
        (_components: LayoutComponent[], id: string) => {
          if (id === "button-1") {
            return {
              parentId: null,
              index: 0,
            };
          }
          return null;
        },
      );
      mocks.findComponentRecursive.mockImplementation(
        (_components: LayoutComponent[], id: string) => {
          if (id === "button-1") {
            return copied;
          }
          if (id === "container-1") {
            return container;
          }
          return null;
        },
      );
      mocks.cloneComponent.mockReturnValue(clone);
      const options = createOptions({
        components: [copied, container],
      });
      const { rerender } = renderHook(
        ({ selectedComponentIds }) =>
          useEditorShortcuts({
            ...options,
            selectedComponentIds,
          }),
        {
          initialProps: {
            selectedComponentIds: ["button-1"],
          },
        },
      );
      dispatchShortcut("c");
      rerender({
        selectedComponentIds: ["container-1"],
      });
      dispatchShortcut("v");
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = options.components;
      mocks.insertComponentRecursive.mockReturnValue(previous);
      updater(previous);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        previous,
        "container-1",
        1,
        clone,
      );
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith(["clone-1"]);
    });

    it("일반 component가 선택되어 있으면 바로 뒤에 붙여넣는다", () => {
      const copied = createButton("copied-1");
      const selected = createButton("selected-1");
      const clone = createButton("clone-1");
      mocks.findComponentLocation.mockImplementation(
        (_components: LayoutComponent[], id: string) => {
          if (id === "copied-1") {
            return {
              parentId: null,
              index: 0,
            };
          }
          if (id === "selected-1") {
            return {
              parentId: "container-1",
              index: 2,
            };
          }
          return null;
        },
      );
      mocks.findComponentRecursive.mockImplementation(
        (_components: LayoutComponent[], id: string) => {
          if (id === "copied-1") {
            return copied;
          }
          if (id === "selected-1") {
            return selected;
          }
          return null;
        },
      );
      mocks.cloneComponent.mockReturnValue(clone);
      const options = createOptions({
        components: [copied, selected],
      });
      const { rerender } = renderHook(
        ({ selectedComponentIds }) =>
          useEditorShortcuts({
            ...options,
            selectedComponentIds,
          }),
        {
          initialProps: {
            selectedComponentIds: ["copied-1"],
          },
        },
      );
      dispatchShortcut("c");
      rerender({
        selectedComponentIds: ["selected-1"],
      });
      dispatchShortcut("v");
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = options.components;
      mocks.insertComponentRecursive.mockReturnValue(previous);
      updater(previous);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        previous,
        "container-1",
        3,
        clone,
      );
    });

    it("선택 component 위치를 찾지 못하면 붙여넣지 않는다", () => {
      const copied = createButton("copied-1");
      const selected = createButton("selected-1");
      mocks.findComponentLocation.mockImplementation(
        (_components: LayoutComponent[], id: string) => {
          if (id === "copied-1") {
            return {
              parentId: null,
              index: 0,
            };
          }
          return null;
        },
      );
      mocks.findComponentRecursive.mockImplementation(
        (_components: LayoutComponent[], id: string) => {
          if (id === "copied-1") {
            return copied;
          }
          if (id === "selected-1") {
            return selected;
          }
          return null;
        },
      );
      mocks.cloneComponent.mockReturnValue(createButton("clone-1"));
      const options = createOptions({
        components: [copied, selected],
      });
      const { rerender } = renderHook(
        ({ selectedComponentIds }) =>
          useEditorShortcuts({
            ...options,
            selectedComponentIds,
          }),
        {
          initialProps: {
            selectedComponentIds: ["copied-1"],
          },
        },
      );
      dispatchShortcut("c");
      rerender({
        selectedComponentIds: ["selected-1"],
      });
      dispatchShortcut("v");
      expect(options.commitHistory).not.toHaveBeenCalled();
    });
  });

  describe("삭제", () => {
    it("Delete로 선택 component를 삭제한다", () => {
      const first = createButton("button-1", 0);
      const second = createButton("button-2", 1);
      const options = createOptions({
        components: [first, second],
        selectedComponentIds: ["button-1"],
      });
      renderHook(() => useEditorShortcuts(options));
      const event = dispatchShortcut("Delete", {
        ctrlKey: false,
      });
      expect(event.defaultPrevented).toBe(true);
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      expect(updater([first, second])).toEqual([
        expect.objectContaining({
          id: "button-2",
          order: 0,
        }),
      ]);
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([]);
    });

    it("Backspace로도 삭제한다", () => {
      const options = createOptions();
      renderHook(() => useEditorShortcuts(options));
      dispatchShortcut("Backspace", {
        ctrlKey: false,
      });
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
    });

    it("중첩된 선택 component도 재귀적으로 삭제한다", () => {
      const child1 = createButton("child-1", 0);
      const child2 = createButton("child-2", 1);
      const parent = createContainer("parent-1", [child1, child2]);
      const options = createOptions({
        components: [parent],
        selectedComponentIds: ["child-1"],
      });
      renderHook(() => useEditorShortcuts(options));
      dispatchShortcut("Delete", {
        ctrlKey: false,
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const next = updater([parent]);
      const nextParent = next[0] as Extract<
        LayoutComponent,
        {
          type: "container";
        }
      >;
      expect(nextParent.children).toEqual([
        expect.objectContaining({
          id: "child-2",
          order: 0,
        }),
      ]);
    });

    it("repeat Delete는 삭제하지 않는다", () => {
      const options = createOptions();
      renderHook(() => useEditorShortcuts(options));
      dispatchShortcut("Delete", {
        ctrlKey: false,
        repeat: true,
      });
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("selection이 없으면 history를 기록하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      renderHook(() => useEditorShortcuts(options));
      dispatchShortcut("Delete", {
        ctrlKey: false,
      });
      expect(options.commitHistory).not.toHaveBeenCalled();
    });
  });

  describe("텍스트 편집", () => {
    it.each(["input", "textarea", "select"])(
      "%s에서는 복사 단축키를 처리하지 않는다",
      (tag) => {
        const element = document.createElement(tag);
        document.body.appendChild(element);
        const options = createOptions();
        renderHook(() => useEditorShortcuts(options));
        const event = dispatchShortcut("c", {}, element);
        expect(event.defaultPrevented).toBe(false);
        expect(mocks.findComponentRecursive).not.toHaveBeenCalled();
      },
    );

    it("contentEditable에서는 Delete를 처리하지 않는다", () => {
      const element = document.createElement("div");
      Object.defineProperty(element, "isContentEditable", {
        configurable: true,
        value: true,
      });
      document.body.appendChild(element);
      const options = createOptions();
      renderHook(() => useEditorShortcuts(options));
      dispatchShortcut(
        "Delete",
        {
          ctrlKey: false,
        },
        element,
      );
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it(".ql-editor 내부에서는 Backspace를 처리하지 않는다", () => {
      const editor = document.createElement("div");
      editor.className = "ql-editor";
      const child = document.createElement("span");
      editor.appendChild(child);
      document.body.appendChild(editor);
      const options = createOptions();
      renderHook(() => useEditorShortcuts(options));
      dispatchShortcut(
        "Backspace",
        {
          ctrlKey: false,
        },
        child,
      );
      expect(options.commitHistory).not.toHaveBeenCalled();
    });
  });

  describe("기타 단축키", () => {
    it("Ctrl이나 Meta가 없으면 C와 V를 처리하지 않는다", () => {
      const options = createOptions();
      renderHook(() => useEditorShortcuts(options));
      const event = dispatchShortcut("c", {
        ctrlKey: false,
        metaKey: false,
      });
      expect(event.defaultPrevented).toBe(false);
    });

    it("Ctrl+C와 Ctrl+V 외의 Ctrl 단축키는 무시한다", () => {
      const options = createOptions();
      renderHook(() => useEditorShortcuts(options));
      const event = dispatchShortcut("x");
      expect(event.defaultPrevented).toBe(false);
    });

    it("Meta+C도 복사한다", () => {
      const component = createButton("button-1");
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 0,
      });
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        components: [component],
      });
      renderHook(() => useEditorShortcuts(options));
      const event = dispatchShortcut("c", {
        ctrlKey: false,
        metaKey: true,
      });
      expect(event.defaultPrevented).toBe(true);
    });
  });
});
