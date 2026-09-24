import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import { useComponentHistory } from "./useComponentHistory";

const mocks = vi.hoisted(() => ({
  findComponentRecursive: vi.fn(),
}));

vi.mock("../utils/componentTree", () => ({
  findComponentRecursive: mocks.findComponentRecursive,
}));

afterEach(() => {
  vi.clearAllMocks();
});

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
  initialComponents: [createComponent("button-1")],
  selectedComponentIds: [] as string[],
  setSelectedComponentIds: vi.fn(),
  ...overrides,
});

describe("useComponentHistory", () => {
  describe("초기 상태", () => {
    it("initialComponents를 present로 사용한다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useComponentHistory(options));
      expect(result.current.components).toBe(options.initialComponents);
      expect(result.current.history).toEqual({
        past: [],
        present: options.initialComponents,
        future: [],
      });
    });

    it("초기에는 undo와 redo를 할 수 없다", () => {
      const { result } = renderHook(() => useComponentHistory(createOptions()));
      expect(result.current.canUndo).toBe(false);
      expect(result.current.canRedo).toBe(false);
    });
  });

  describe("commitHistory", () => {
    it("updater 결과를 present로 저장한다", () => {
      const options = createOptions();
      const next = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => next);
      });
      expect(result.current.components).toBe(next);
    });

    it("기존 present를 past에 추가한다", () => {
      const options = createOptions();
      const next = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => next);
      });
      expect(result.current.history.past).toEqual([options.initialComponents]);
      expect(result.current.canUndo).toBe(true);
    });

    it("새 history를 기록하면 future를 초기화한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const third = [createComponent("button-3")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      expect(result.current.canRedo).toBe(true);
      act(() => {
        result.current.commitHistory(() => third);
      });
      expect(result.current.history.future).toEqual([]);
      expect(result.current.canRedo).toBe(false);
    });

    it("updater에 현재 present를 전달한다", () => {
      const options = createOptions();
      const updater = vi.fn((current: LayoutComponent[]) => current);
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(updater);
      });
      expect(updater).toHaveBeenCalledWith(options.initialComponents);
    });
  });

  describe("setComponents", () => {
    it("배열을 직접 설정할 수 있다", () => {
      const next = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(createOptions()));
      act(() => {
        result.current.setComponents(next);
      });
      expect(result.current.components).toBe(next);
    });

    it("함수 updater를 사용할 수 있다", () => {
      const options = createOptions();
      const added = createComponent("button-2");
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.setComponents((current) => [...current, added]);
      });
      expect(result.current.components).toEqual([
        ...options.initialComponents,
        added,
      ]);
    });

    it("기본적으로 history를 기록한다", () => {
      const options = createOptions();
      const next = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.setComponents(next);
      });
      expect(result.current.history.past).toEqual([options.initialComponents]);
      expect(result.current.canUndo).toBe(true);
    });

    it("recordHistory가 false면 present만 변경한다", () => {
      const options = createOptions();
      const next = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.setComponents(next, false);
      });
      expect(result.current.components).toBe(next);
      expect(result.current.history.past).toEqual([]);
      expect(result.current.history.future).toEqual([]);
      expect(result.current.canUndo).toBe(false);
    });

    it("recordHistory false는 기존 past와 future를 유지한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const changedWithoutHistory = [createComponent("button-3")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.setComponents(second);
      });
      act(() => {
        result.current.undo();
      });
      expect(result.current.canRedo).toBe(true);
      act(() => {
        result.current.setComponents(changedWithoutHistory, false);
      });
      expect(result.current.history.past).toEqual([]);
      expect(result.current.history.future).toEqual([second]);
      expect(result.current.components).toBe(changedWithoutHistory);
    });
  });

  describe("resetHistory", () => {
    it("past와 future를 제거하고 새 components로 초기화한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const reset = [createComponent("reset-1")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      act(() => {
        result.current.resetHistory(reset);
      });
      expect(result.current.history).toEqual({
        past: [],
        present: reset,
        future: [],
      });
      expect(result.current.canUndo).toBe(false);
      expect(result.current.canRedo).toBe(false);
    });
  });

  describe("undo", () => {
    it("past가 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useComponentHistory(options));
      const before = result.current.history;
      act(() => {
        result.current.undo();
      });
      expect(result.current.history).toBe(before);
    });

    it("이전 상태로 되돌린다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      expect(result.current.components).toBe(options.initialComponents);
      expect(result.current.canUndo).toBe(false);
      expect(result.current.canRedo).toBe(true);
    });

    it("현재 상태를 future 앞에 추가한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const third = [createComponent("button-3")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.commitHistory(() => third);
      });
      act(() => {
        result.current.undo();
      });
      expect(result.current.history.future).toEqual([third]);
      act(() => {
        result.current.undo();
      });
      expect(result.current.history.future).toEqual([second, third]);
    });
  });

  describe("redo", () => {
    it("future가 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useComponentHistory(options));
      const before = result.current.history;
      act(() => {
        result.current.redo();
      });
      expect(result.current.history).toBe(before);
    });

    it("다음 상태를 복구한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      act(() => {
        result.current.redo();
      });
      expect(result.current.components).toBe(second);
      expect(result.current.canUndo).toBe(true);
      expect(result.current.canRedo).toBe(false);
    });
  });

  describe("selection 동기화", () => {
    it("undo 후 존재하지 않는 selected id를 제거한다", () => {
      const first = [createComponent("button-1")];
      const second = [...first, createComponent("button-2")];
      const setSelectedComponentIds = vi.fn();
      const options = createOptions({
        initialComponents: first,
        selectedComponentIds: ["button-1", "button-2"],
        setSelectedComponentIds,
      });
      mocks.findComponentRecursive.mockImplementation(
        (components: LayoutComponent[], id: string) =>
          components.find((component) => component.id === id) ?? null,
      );
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      expect(setSelectedComponentIds).toHaveBeenCalledWith(["button-1"]);
    });

    it("selection이 모두 존재하면 setter를 호출하지 않는다", () => {
      const first = [createComponent("button-1")];
      const second = [...first, createComponent("button-2")];
      const setSelectedComponentIds = vi.fn();
      const options = createOptions({
        initialComponents: first,
        selectedComponentIds: ["button-1"],
        setSelectedComponentIds,
      });
      mocks.findComponentRecursive.mockImplementation(
        (components: LayoutComponent[], id: string) =>
          components.find((component) => component.id === id) ?? null,
      );
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      expect(setSelectedComponentIds).not.toHaveBeenCalled();
    });

    it("selection이 비어 있으면 component lookup을 하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      expect(mocks.findComponentRecursive).not.toHaveBeenCalled();
    });
  });

  describe("키보드 단축키", () => {
    it("Ctrl+Z로 undo한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      const event = new KeyboardEvent("keydown", {
        key: "z",
        ctrlKey: true,
        cancelable: true,
      });
      act(() => {
        window.dispatchEvent(event);
      });
      expect(result.current.components).toBe(options.initialComponents);
      expect(event.defaultPrevented).toBe(true);
    });

    it("Meta+Z로 undo한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "z",
            metaKey: true,
            cancelable: true,
          }),
        );
      });
      expect(result.current.components).toBe(options.initialComponents);
    });

    it("Ctrl+Y로 redo한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      act(() => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "y",
            ctrlKey: true,
            cancelable: true,
          }),
        );
      });
      expect(result.current.components).toBe(second);
    });

    it("Ctrl+Shift+Z로 redo한다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        result.current.undo();
      });
      act(() => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "z",
            ctrlKey: true,
            shiftKey: true,
            cancelable: true,
          }),
        );
      });
      expect(result.current.components).toBe(second);
    });

    it.each(["input", "textarea", "select"])(
      "%s 내부에서는 Ctrl+Z를 처리하지 않는다",
      (tag) => {
        const options = createOptions();
        const second = [createComponent("button-2")];
        const { result } = renderHook(() => useComponentHistory(options));
        act(() => {
          result.current.commitHistory(() => second);
        });
        const element = document.createElement(tag);
        document.body.appendChild(element);
        const event = new KeyboardEvent("keydown", {
          key: "z",
          ctrlKey: true,
          bubbles: true,
          cancelable: true,
        });
        act(() => {
          element.dispatchEvent(event);
        });
        expect(result.current.components).toBe(second);
        element.remove();
      },
    );

    it("contentEditable 내부에서는 Ctrl+Z를 처리하지 않는다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      const element = document.createElement("div");
      Object.defineProperty(element, "isContentEditable", {
        configurable: true,
        value: true,
      });
      document.body.appendChild(element);
      act(() => {
        element.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "z",
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
          }),
        );
      });
      expect(result.current.components).toBe(second);
      element.remove();
    });

    it(".ql-editor 내부에서는 Ctrl+Z를 처리하지 않는다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      const editor = document.createElement("div");
      editor.className = "ql-editor";
      const child = document.createElement("span");
      editor.appendChild(child);
      document.body.appendChild(editor);
      act(() => {
        child.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "z",
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
          }),
        );
      });
      expect(result.current.components).toBe(second);
      editor.remove();
    });

    it("Ctrl이나 Meta가 없으면 Z를 처리하지 않는다", () => {
      const options = createOptions();
      const second = [createComponent("button-2")];
      const { result } = renderHook(() => useComponentHistory(options));
      act(() => {
        result.current.commitHistory(() => second);
      });
      act(() => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "z",
            cancelable: true,
          }),
        );
      });
      expect(result.current.components).toBe(second);
    });
  });
});
