import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AutoSaveData, LayoutComponent } from "../../../types/types";
import { AUTOSAVE_KEY } from "../../../types/types";
import { useAutoSave } from "./useAutoSave";

const mocks = vi.hoisted(() => ({
  getAutoSaveSnapshot: vi.fn(),
  readAutoSaveData: vi.fn(),
}));

vi.mock("../utils/projectUtils", () => ({
  getAutoSaveSnapshot: mocks.getAutoSaveSnapshot,
  readAutoSaveData: mocks.readAutoSaveData,
}));

const createComponent = (id = "button-1"): LayoutComponent =>
  ({
    id,
    type: "button",
    order: 0,
    props: {
      title: id,
    },
  }) as LayoutComponent;

const createAutoSaveData = (
  overrides: Partial<AutoSaveData> = {},
): AutoSaveData => ({
  version: 1,
  savedAt: "2026-09-24T10:00:00.000Z",
  components: [createComponent()],
  projectCustomCss: "body { color: red; }",
  ...overrides,
});

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  components: [createComponent()],
  projectCustomCss: "",
  delay: 3000,
  resetHistory: vi.fn(),
  setProjectCustomCss: vi.fn(),
  setSelectedComponentIds: vi.fn(),
  ...overrides,
});

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  mocks.readAutoSaveData.mockReturnValue(null);
  mocks.getAutoSaveSnapshot.mockImplementation(
    (components: LayoutComponent[], css: string) =>
      JSON.stringify({
        components,
        css,
      }),
  );
});

afterEach(() => {
  cleanup();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.clearAllMocks();
  localStorage.clear();
});

describe("useAutoSave", () => {
  describe("초기 상태", () => {
    it("기존 autosave 데이터를 읽는다", () => {
      renderHook(() => useAutoSave(createOptions()));
      expect(mocks.readAutoSaveData).toHaveBeenCalledTimes(1);
    });

    it("autosave 데이터가 없으면 restore modal을 표시하지 않는다", () => {
      mocks.readAutoSaveData.mockReturnValue(null);
      const { result } = renderHook(() => useAutoSave(createOptions()));
      expect(result.current.restoreData).toBeNull();
      expect(result.current.showRestoreModal).toBe(false);
      expect(result.current.hasUnsavedAutoSave).toBe(false);
    });

    it("autosave 데이터가 있으면 restore modal을 표시한다", () => {
      const restoreData = createAutoSaveData();
      mocks.readAutoSaveData.mockReturnValue(restoreData);
      const { result } = renderHook(() => useAutoSave(createOptions()));
      expect(result.current.restoreData).toBe(restoreData);
      expect(result.current.showRestoreModal).toBe(true);
      expect(result.current.hasUnsavedAutoSave).toBe(true);
    });

    it("초기 components와 css로 baseline을 만든다", () => {
      const options = createOptions({
        projectCustomCss: ".app {}",
      });
      const { result } = renderHook(() => useAutoSave(options));
      expect(mocks.getAutoSaveSnapshot).toHaveBeenCalledWith(
        options.components,
        ".app {}",
      );
      expect(result.current.autoSaveBaseline).toBe(
        JSON.stringify({
          components: options.components,
          css: ".app {}",
        }),
      );
    });
  });

  describe("자동 저장", () => {
    it("현재 snapshot이 baseline과 같으면 저장하지 않는다", () => {
      const options = createOptions();
      renderHook(() => useAutoSave(options));
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(localStorage.getItem(AUTOSAVE_KEY)).toBeNull();
    });

    it("components가 변경되면 delay 후 자동 저장한다", () => {
      const initial = [createComponent("button-1")];
      const changed = [
        createComponent("button-1"),
        createComponent("button-2"),
      ];
      const options = createOptions({
        components: initial,
      });
      const { result, rerender } = renderHook(
        ({ components }) =>
          useAutoSave({
            ...options,
            components,
          }),
        {
          initialProps: {
            components: initial,
          },
        },
      );
      rerender({
        components: changed,
      });
      expect(localStorage.getItem(AUTOSAVE_KEY)).toBeNull();
      act(() => {
        vi.advanceTimersByTime(2999);
      });
      expect(localStorage.getItem(AUTOSAVE_KEY)).toBeNull();
      act(() => {
        vi.advanceTimersByTime(1);
      });
      const saved = JSON.parse(
        localStorage.getItem(AUTOSAVE_KEY) ?? "{}",
      ) as AutoSaveData;
      expect(saved.version).toBe(1);
      expect(saved.components).toEqual(changed);
      expect(saved.projectCustomCss).toBe("");
      expect(result.current.hasUnsavedAutoSave).toBe(true);
    });

    it("projectCustomCss가 변경되면 자동 저장한다", () => {
      const options = createOptions();
      const { rerender } = renderHook(
        ({ css }) =>
          useAutoSave({
            ...options,
            projectCustomCss: css,
          }),
        {
          initialProps: {
            css: "",
          },
        },
      );
      rerender({
        css: ".slide { color: red; }",
      });
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      const saved = JSON.parse(
        localStorage.getItem(AUTOSAVE_KEY) ?? "{}",
      ) as AutoSaveData;
      expect(saved.projectCustomCss).toBe(".slide { color: red; }");
    });

    it("custom delay를 사용한다", () => {
      const options = createOptions({
        delay: 1000,
      });
      const { rerender } = renderHook(
        ({ css }) =>
          useAutoSave({
            ...options,
            projectCustomCss: css,
          }),
        {
          initialProps: {
            css: "",
          },
        },
      );
      rerender({
        css: ".changed {}",
      });
      act(() => {
        vi.advanceTimersByTime(999);
      });
      expect(localStorage.getItem(AUTOSAVE_KEY)).toBeNull();
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(localStorage.getItem(AUTOSAVE_KEY)).not.toBeNull();
    });

    it("변경이 연속되면 이전 timer를 취소한다", () => {
      const options = createOptions({
        delay: 3000,
      });
      const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
      const { rerender } = renderHook(
        ({ css }) =>
          useAutoSave({
            ...options,
            projectCustomCss: css,
          }),
        {
          initialProps: {
            css: "",
          },
        },
      );
      rerender({
        css: ".first {}",
      });
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      rerender({
        css: ".second {}",
      });
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(setItemSpy).not.toHaveBeenCalled();
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(setItemSpy).toHaveBeenCalledTimes(1);
      const saved = JSON.parse(
        localStorage.getItem(AUTOSAVE_KEY) ?? "{}",
      ) as AutoSaveData;
      expect(saved.projectCustomCss).toBe(".second {}");
      setItemSpy.mockRestore();
    });

    it("저장 후 baseline을 현재 snapshot으로 변경한다", () => {
      const options = createOptions();
      const { result, rerender } = renderHook(
        ({ css }) =>
          useAutoSave({
            ...options,
            projectCustomCss: css,
          }),
        {
          initialProps: {
            css: "",
          },
        },
      );
      rerender({
        css: ".changed {}",
      });
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(result.current.autoSaveBaseline).toBe(
        JSON.stringify({
          components: options.components,
          css: ".changed {}",
        }),
      );
    });

    it("저장 후 lastAutoSavedAt을 설정한다", () => {
      vi.setSystemTime(new Date("2026-09-24T12:34:56.000Z"));
      const options = createOptions();
      const { result, rerender } = renderHook(
        ({ css }) =>
          useAutoSave({
            ...options,
            projectCustomCss: css,
          }),
        {
          initialProps: {
            css: "",
          },
        },
      );
      rerender({
        css: ".changed {}",
      });
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(result.current.lastAutoSavedAt).toBe("2026-09-24T12:34:59.000Z");
    });

    it("localStorage 저장 실패 시 에러를 출력한다", () => {
      const error = new Error("storage error");
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const setItemSpy = vi
        .spyOn(Storage.prototype, "setItem")
        .mockImplementation(() => {
          throw error;
        });
      const options = createOptions();
      const { rerender } = renderHook(
        ({ css }) =>
          useAutoSave({
            ...options,
            projectCustomCss: css,
          }),
        {
          initialProps: {
            css: "",
          },
        },
      );
      rerender({
        css: ".changed {}",
      });
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(consoleSpy).toHaveBeenCalledWith("자동 저장 실패:", error);
      setItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe("setAutoSaveBaseline", () => {
    it("baseline을 직접 변경한다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useAutoSave(options));
      act(() => {
        result.current.setAutoSaveBaseline("new-snapshot");
      });
      expect(result.current.autoSaveBaseline).toBe("new-snapshot");
    });

    it("unsaved 상태를 false로 변경한다", () => {
      mocks.readAutoSaveData.mockReturnValue(createAutoSaveData());
      const { result } = renderHook(() => useAutoSave(createOptions()));
      expect(result.current.hasUnsavedAutoSave).toBe(true);
      act(() => {
        result.current.setAutoSaveBaseline("new-snapshot");
      });
      expect(result.current.hasUnsavedAutoSave).toBe(false);
    });
  });

  describe("discardAutoSave", () => {
    it("localStorage autosave를 삭제한다", () => {
      localStorage.setItem(AUTOSAVE_KEY, "saved");
      const { result } = renderHook(() => useAutoSave(createOptions()));
      act(() => {
        result.current.discardAutoSave();
      });
      expect(localStorage.getItem(AUTOSAVE_KEY)).toBeNull();
    });

    it("restore data와 unsaved 상태를 초기화한다", () => {
      mocks.readAutoSaveData.mockReturnValue(createAutoSaveData());
      const { result } = renderHook(() => useAutoSave(createOptions()));
      act(() => {
        result.current.discardAutoSave();
      });
      expect(result.current.restoreData).toBeNull();
      expect(result.current.showRestoreModal).toBe(false);
      expect(result.current.hasUnsavedAutoSave).toBe(false);
    });
  });

  describe("consumeRestoreData", () => {
    it("autosave 데이터를 삭제한다", () => {
      localStorage.setItem(AUTOSAVE_KEY, "saved");
      const data = createAutoSaveData();
      const { result } = renderHook(() => useAutoSave(createOptions()));
      act(() => {
        result.current.consumeRestoreData(data);
      });
      expect(localStorage.getItem(AUTOSAVE_KEY)).toBeNull();
    });

    it("복구 데이터 기준으로 baseline을 변경한다", () => {
      const data = createAutoSaveData({
        projectCustomCss: ".restored {}",
      });
      const { result } = renderHook(() =>
        useAutoSave(
          createOptions({
            components: data.components,
            projectCustomCss: ".restored {}",
          }),
        ),
      );
      act(() => {
        result.current.consumeRestoreData(data);
      });
      expect(mocks.getAutoSaveSnapshot).toHaveBeenLastCalledWith(
        data.components,
        ".restored {}",
      );
      expect(result.current.autoSaveBaseline).toBe(
        JSON.stringify({
          components: data.components,
          css: ".restored {}",
        }),
      );
    });

    it("projectCustomCss가 없으면 빈 문자열을 사용한다", () => {
      const data = {
        ...createAutoSaveData(),
        projectCustomCss: "",
      } as AutoSaveData;
      const { result } = renderHook(() => useAutoSave(createOptions()));
      act(() => {
        result.current.consumeRestoreData(data);
      });
      expect(mocks.getAutoSaveSnapshot).toHaveBeenLastCalledWith(
        data.components,
        "",
      );
    });

    it("restore 상태를 초기화한다", () => {
      const data = createAutoSaveData();
      mocks.readAutoSaveData.mockReturnValue(data);
      const { result } = renderHook(() => useAutoSave(createOptions()));
      act(() => {
        result.current.consumeRestoreData(data);
      });
      expect(result.current.restoreData).toBeNull();
      expect(result.current.hasUnsavedAutoSave).toBe(false);
    });
  });

  describe("restoreAutoSave", () => {
    it("restoreData가 없으면 아무 작업도 하지 않는다", () => {
      mocks.readAutoSaveData.mockReturnValue(null);
      const options = createOptions();
      const { result } = renderHook(() => useAutoSave(options));
      act(() => {
        result.current.restoreAutoSave();
      });
      expect(options.resetHistory).not.toHaveBeenCalled();
      expect(options.setProjectCustomCss).not.toHaveBeenCalled();
      expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
    });

    it("autosave components로 history를 초기화한다", () => {
      const data = createAutoSaveData();
      mocks.readAutoSaveData.mockReturnValue(data);
      const options = createOptions();
      const { result } = renderHook(() => useAutoSave(options));
      act(() => {
        result.current.restoreAutoSave();
      });
      expect(options.resetHistory).toHaveBeenCalledWith(data.components);
    });

    it("autosave custom css를 복구한다", () => {
      const data = createAutoSaveData({
        projectCustomCss: ".restored {}",
      });
      mocks.readAutoSaveData.mockReturnValue(data);
      const options = createOptions();
      const { result } = renderHook(() => useAutoSave(options));
      act(() => {
        result.current.restoreAutoSave();
      });
      expect(options.setProjectCustomCss).toHaveBeenCalledWith(".restored {}");
    });

    it("custom css가 없으면 빈 문자열로 복구한다", () => {
      const data = {
        ...createAutoSaveData(),
        projectCustomCss: "",
      } as AutoSaveData;
      mocks.readAutoSaveData.mockReturnValue(data);
      const options = createOptions();
      const { result } = renderHook(() => useAutoSave(options));
      act(() => {
        result.current.restoreAutoSave();
      });
      expect(options.setProjectCustomCss).toHaveBeenCalledWith("");
    });

    it("복구 후 selection을 초기화한다", () => {
      const data = createAutoSaveData();
      mocks.readAutoSaveData.mockReturnValue(data);
      const options = createOptions();
      const { result } = renderHook(() => useAutoSave(options));
      act(() => {
        result.current.restoreAutoSave();
      });
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([]);
    });

    it("복구 후 autosave 데이터를 consume한다", () => {
      const data = createAutoSaveData({
        projectCustomCss: ".restored {}",
      });
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(data));
      mocks.readAutoSaveData.mockReturnValue(data);
      const options = createOptions();
      const { result } = renderHook(() => useAutoSave(options));
      act(() => {
        result.current.restoreAutoSave();
      });
      expect(localStorage.getItem(AUTOSAVE_KEY)).toBeNull();
      expect(result.current.restoreData).toBeNull();
      expect(result.current.showRestoreModal).toBe(false);
      expect(result.current.hasUnsavedAutoSave).toBe(false);
      expect(result.current.autoSaveBaseline).toBe(
        JSON.stringify({
          components: data.components,
          css: ".restored {}",
        }),
      );
    });
  });

  describe("beforeunload", () => {
    it("unsaved autosave가 있으면 beforeunload를 막는다", () => {
      mocks.readAutoSaveData.mockReturnValue(createAutoSaveData());
      renderHook(() => useAutoSave(createOptions()));
      const event = new Event("beforeunload", {
        cancelable: true,
      }) as BeforeUnloadEvent;
      window.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    });

    it("unsaved autosave가 없으면 beforeunload를 막지 않는다", () => {
      mocks.readAutoSaveData.mockReturnValue(null);
      renderHook(() => useAutoSave(createOptions()));
      const event = new Event("beforeunload", {
        cancelable: true,
      }) as BeforeUnloadEvent;
      window.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });

    it("unsaved 상태가 false가 되면 beforeunload listener를 제거한다", () => {
      mocks.readAutoSaveData.mockReturnValue(createAutoSaveData());
      const { result } = renderHook(() => useAutoSave(createOptions()));
      act(() => {
        result.current.setAutoSaveBaseline("saved");
      });
      const event = new Event("beforeunload", {
        cancelable: true,
      }) as BeforeUnloadEvent;
      window.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });
  });
});
