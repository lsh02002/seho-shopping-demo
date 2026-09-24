import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ChangeEvent } from "react";
import type { LayoutComponent } from "../../../types/types";
import type { ComponentRegistry } from "../registry/componentRegistry";
import { useProjectFiles } from "./useProjectFiles";

const mocks = vi.hoisted(() => ({
  isTauri: vi.fn(),
  downloadProjectFile: vi.fn(),
  isObject: vi.fn(),
  validateComponent: vi.fn(),
}));

vi.mock("../utils/projectUtils", () => ({
  isTauri: mocks.isTauri,
  downloadProjectFile: mocks.downloadProjectFile,
}));

vi.mock("../utils/componentValidation", () => ({
  isObject: mocks.isObject,
  validateComponent: mocks.validateComponent,
}));

const componentRegistry = {} as ComponentRegistry;

const createComponent = (
  overrides: Partial<LayoutComponent> = {},
): LayoutComponent =>
  ({
    id: "button-1",
    type: "button",
    name: "버튼",
    order: 0,
    props: {
      title: "확인",
    },
    ...overrides,
  }) as LayoutComponent;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  componentRegistry,
  components: [createComponent()],
  projectCustomCss: "body { color: red; }",
  setProjectCustomCss: vi.fn(),
  resetHistory: vi.fn(),
  setSelectedComponentIds: vi.fn(),
  setAutoSaveBaseline: vi.fn(),
  ...overrides,
});

const createFileEvent = (file?: File) => {
  const input = document.createElement("input");
  input.type = "file";
  Object.defineProperty(input, "files", {
    configurable: true,
    value: file ? [file] : [],
  });
  return {
    target: input,
  } as unknown as ChangeEvent<HTMLInputElement>;
};

let fileReaderOnLoad: (() => void) | null = null;

let fileReaderOnError: (() => void) | null = null;

let fileReaderResult: string | null = null;

class MockFileReader {
  result: string | null = null;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  readAsText = vi.fn(() => {
    this.result = fileReaderResult;
    fileReaderOnLoad = this.onload;
    fileReaderOnError = this.onerror;
  });
}

beforeEach(() => {
  mocks.isTauri.mockReturnValue(false);
  mocks.downloadProjectFile.mockResolvedValue(true);
  mocks.isObject.mockImplementation(
    (value: unknown) =>
      typeof value === "object" && value !== null && !Array.isArray(value),
  );
  mocks.validateComponent.mockReturnValue(null);
  fileReaderOnLoad = null;
  fileReaderOnError = null;
  fileReaderResult = null;
  vi.stubGlobal("FileReader", MockFileReader);
  vi.stubGlobal("alert", vi.fn());
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("useProjectFiles", () => {
  describe("hasUnsavedChanges", () => {
    it("초기에는 변경 사항이 없다", () => {
      const { result } = renderHook(() => useProjectFiles(createOptions()));
      expect(result.current.hasUnsavedChanges).toBe(false);
    });

    it("components가 변경되면 true가 된다", () => {
      const options = createOptions();
      const { result, rerender } = renderHook(
        ({ components }) =>
          useProjectFiles({
            ...options,
            components,
          }),
        {
          initialProps: {
            components: options.components,
          },
        },
      );
      rerender({
        components: [
          ...options.components,
          createComponent({
            id: "button-2",
          }),
        ],
      });
      expect(result.current.hasUnsavedChanges).toBe(true);
    });

    it("projectCustomCss가 변경되면 true가 된다", () => {
      const options = createOptions();
      const { result, rerender } = renderHook(
        ({ projectCustomCss }) =>
          useProjectFiles({
            ...options,
            projectCustomCss,
          }),
        {
          initialProps: {
            projectCustomCss: options.projectCustomCss,
          },
        },
      );
      rerender({
        projectCustomCss: "body { color: blue; }",
      });
      expect(result.current.hasUnsavedChanges).toBe(true);
    });
  });

  describe("saveProjectFile", () => {
    it("현재 project를 downloadProjectFile에 전달한다", async () => {
      const options = createOptions();
      const { result } = renderHook(() => useProjectFiles(options));
      await act(async () => {
        await result.current.saveProjectFile();
      });
      expect(mocks.downloadProjectFile).toHaveBeenCalledWith(
        options.components,
        options.projectCustomCss,
        options.setAutoSaveBaseline,
      );
    });

    it("저장 성공 후 unsaved 상태를 해제한다", async () => {
      const options = createOptions();
      const { result, rerender } = renderHook(
        ({ components }) =>
          useProjectFiles({
            ...options,
            components,
          }),
        {
          initialProps: {
            components: options.components,
          },
        },
      );
      const changed = [
        ...options.components,
        createComponent({
          id: "button-2",
        }),
      ];
      rerender({
        components: changed,
      });
      expect(result.current.hasUnsavedChanges).toBe(true);
      await act(async () => {
        await result.current.saveProjectFile();
      });
      expect(result.current.hasUnsavedChanges).toBe(false);
    });

    it("저장이 취소되면 saved snapshot을 변경하지 않는다", async () => {
      mocks.downloadProjectFile.mockResolvedValue(false);
      const options = createOptions();
      const { result, rerender } = renderHook(
        ({ components }) =>
          useProjectFiles({
            ...options,
            components,
          }),
        {
          initialProps: {
            components: options.components,
          },
        },
      );
      rerender({
        components: [
          ...options.components,
          createComponent({
            id: "button-2",
          }),
        ],
      });
      expect(result.current.hasUnsavedChanges).toBe(true);
      await act(async () => {
        await result.current.saveProjectFile();
      });
      expect(result.current.hasUnsavedChanges).toBe(true);
    });
  });

  describe("loadProjectFile", () => {
    it("파일이 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent());
      });
      expect(options.resetHistory).not.toHaveBeenCalled();
    });

    it("json 파일이 아니면 alert 후 input을 초기화한다", () => {
      const file = new File(["test"], "project.txt", {
        type: "text/plain",
      });
      const event = createFileEvent(file);
      const { result } = renderHook(() => useProjectFiles(createOptions()));
      act(() => {
        result.current.loadProjectFile(event);
      });
      expect(window.alert).toHaveBeenCalled();
      expect(event.target.value).toBe("");
    });

    it("50MB보다 큰 파일은 거부한다", () => {
      const options = createOptions();
      const file = {
        name: "project.json",
        size: 50 * 1024 * 1024 + 1,
      } as File;
      const event = createFileEvent(file);
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(event);
      });
      expect(alert).toHaveBeenCalledWith("프로젝트 파일이 너무 큽니다.");
    });

    it("정상 프로젝트 파일을 불러온다", () => {
      const loadedComponents = [
        createComponent({
          id: "loaded-1",
        }),
      ];
      fileReaderResult = JSON.stringify({
        version: 1,
        components: loadedComponents,
        projectCustomCss: ".test { color: blue; }",
      });
      const options = createOptions();
      const file = new File([fileReaderResult], "project.json", {
        type: "application/json",
      });
      const event = createFileEvent(file);
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(event);
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(mocks.validateComponent).toHaveBeenCalledWith(
        componentRegistry,
        loadedComponents[0],
        "components[0]",
      );
      expect(options.resetHistory).toHaveBeenCalledWith(loadedComponents);
      expect(options.setProjectCustomCss).toHaveBeenCalledWith(
        ".test { color: blue; }",
      );
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([]);
      expect(event.target.value).toBe("");
    });

    it("projectCustomCss가 없으면 빈 문자열을 사용한다", () => {
      const loadedComponents = [
        createComponent({
          id: "loaded-1",
        }),
      ];
      fileReaderResult = JSON.stringify({
        version: 1,
        components: loadedComponents,
      });
      const options = createOptions();
      const file = new File([fileReaderResult], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(options.setProjectCustomCss).toHaveBeenCalledWith("");
    });

    it("빈 파일을 거부한다", () => {
      fileReaderResult = "   ";
      const options = createOptions();
      const file = new File([""], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("파일 내용이 비어 있습니다."),
      );
      expect(options.resetHistory).not.toHaveBeenCalled();
    });

    it("깨진 JSON을 거부한다", () => {
      fileReaderResult = "{ broken";
      const options = createOptions();
      const file = new File(["broken"], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("JSON 형식이 깨져 있습니다."),
      );
    });

    it("object가 아니면 거부한다", () => {
      fileReaderResult = JSON.stringify(null);
      mocks.isObject.mockReturnValue(false);
      const options = createOptions();
      const file = new File(["null"], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("프로젝트 파일 형식이 올바르지 않습니다."),
      );
    });

    it("지원하지 않는 version을 거부한다", () => {
      fileReaderResult = JSON.stringify({
        version: 2,
        components: [],
      });
      const options = createOptions();
      const file = new File(["test"], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("지원하지 않는 프로젝트 버전입니다. (2)"),
      );
    });

    it("projectCustomCss가 문자열이 아니면 거부한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        components: [],
        projectCustomCss: 123,
      });
      const options = createOptions();
      const file = new File(["test"], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("projectCustomCss가 올바르지 않습니다."),
      );
    });

    it("components가 배열이 아니면 거부한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        components: "invalid",
      });
      const options = createOptions();
      const file = new File(["test"], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining(
          "components가 존재하지 않거나 배열이 아닙니다.",
        ),
      );
    });

    it("component validation 오류를 전달한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        components: [createComponent()],
      });
      mocks.validateComponent.mockReturnValue(
        "components[0]: 잘못된 컴포넌트입니다.",
      );
      const options = createOptions();
      const file = new File(["test"], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("components[0]: 잘못된 컴포넌트입니다."),
      );
      expect(options.resetHistory).not.toHaveBeenCalled();
    });

    it("중복된 root component id를 거부한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        components: [
          createComponent({
            id: "duplicate",
          }),
          createComponent({
            id: "duplicate",
          }),
        ],
      });
      const options = createOptions();
      const file = new File(["test"], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("중복된 component id입니다. (duplicate)"),
      );
    });

    it("중첩 children의 중복 id도 거부한다", () => {
      const child = {
        ...createComponent({
          id: "duplicate",
        }),
      };
      const container = {
        id: "container-1",
        type: "container",
        name: "컨테이너",
        order: 0,
        props: {},
        children: [
          child,
          {
            ...child,
          },
        ],
      } as LayoutComponent;
      fileReaderResult = JSON.stringify({
        version: 1,
        components: [container],
      });
      const options = createOptions();
      const file = new File(["test"], "project.json");
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(createFileEvent(file));
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("중복된 component id입니다. (duplicate)"),
      );
    });

    it("FileReader 오류를 처리한다", () => {
      const options = createOptions();
      const file = new File(["test"], "project.json");
      const event = createFileEvent(file);
      const { result } = renderHook(() => useProjectFiles(options));
      act(() => {
        result.current.loadProjectFile(event);
      });
      act(() => {
        fileReaderOnError?.();
      });
      expect(alert).toHaveBeenCalledWith("파일을 읽는 중 오류가 발생했습니다.");
      expect(event.target.value).toBe("");
    });
  });

  describe("Ctrl+S", () => {
    it("Ctrl+S로 프로젝트를 저장한다", async () => {
      const options = createOptions();
      renderHook(() => useProjectFiles(options));
      const event = new KeyboardEvent("keydown", {
        key: "s",
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      });
      act(() => {
        window.dispatchEvent(event);
      });
      expect(event.defaultPrevented).toBe(true);
      await waitFor(() => {
        expect(mocks.downloadProjectFile).toHaveBeenCalledTimes(1);
      });
    });

    it("Meta+S로도 저장한다", async () => {
      renderHook(() => useProjectFiles(createOptions()));
      act(() => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "S",
            metaKey: true,
          }),
        );
      });
      await waitFor(() => {
        expect(mocks.downloadProjectFile).toHaveBeenCalledTimes(1);
      });
    });

    it("repeat Ctrl+S는 저장하지 않는다", () => {
      renderHook(() => useProjectFiles(createOptions()));
      act(() => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "s",
            ctrlKey: true,
            repeat: true,
          }),
        );
      });
      expect(mocks.downloadProjectFile).not.toHaveBeenCalled();
    });

    it("modifier 없는 S는 저장하지 않는다", () => {
      renderHook(() => useProjectFiles(createOptions()));
      act(() => {
        window.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "s",
          }),
        );
      });
      expect(mocks.downloadProjectFile).not.toHaveBeenCalled();
    });
  });

  describe("openProjectFile", () => {
    it("web 환경에서는 아무 작업도 하지 않는다", async () => {
      mocks.isTauri.mockReturnValue(false);
      const { result } = renderHook(() => useProjectFiles(createOptions()));
      await act(async () => {
        await result.current.openProjectFile();
      });
      expect(mocks.isTauri).toHaveBeenCalled();
    });
  });
});
