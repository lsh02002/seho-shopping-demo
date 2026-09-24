import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ChangeEvent } from "react";
import type { LayoutComponent } from "../../../types/types";
import type { ComponentRegistry } from "../registry/componentRegistry";
import { sanitizeFileName, useTemplates } from "./useTemplates";

const mocks = vi.hoisted(() => ({
  cloneComponent: vi.fn(),
  cloneComponents: vi.fn(),
  findComponentRecursive: vi.fn(),
  insertComponentRecursive: vi.fn(),
  normalizeOrder: vi.fn(),
  isObject: vi.fn(),
  validateComponent: vi.fn(),
  convertComponentsForSave: vi.fn(),
  isTauri: vi.fn(),
}));

vi.mock("../utils/componentTree", () => ({
  cloneComponent: mocks.cloneComponent,
  cloneComponents: mocks.cloneComponents,
  findComponentRecursive: mocks.findComponentRecursive,
  insertComponentRecursive: mocks.insertComponentRecursive,
  normalizeOrder: mocks.normalizeOrder,
}));

vi.mock("../utils/componentValidation", () => ({
  isObject: mocks.isObject,
  validateComponent: mocks.validateComponent,
}));

vi.mock("../utils/projectUtils", () => ({
  convertComponentsForSave: mocks.convertComponentsForSave,
  isTauri: mocks.isTauri,
}));

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
  save: vi.fn(),
}));

vi.mock("@tauri-apps/plugin-fs", () => ({
  readTextFile: vi.fn(),
  writeTextFile: vi.fn(),
}));

const componentRegistry = {} as ComponentRegistry;

const createButton = (
  id = "button-1",
  name = "버튼",
  order = 0,
): LayoutComponent =>
  ({
    id,
    type: "button",
    name,
    order,
    props: {
      title: name,
    },
  }) as LayoutComponent;

const createContainer = (
  id = "container-1",
  children: LayoutComponent[] = [],
): LayoutComponent =>
  ({
    id,
    type: "container",
    name: "컨테이너",
    order: 0,
    props: {},
    children,
  }) as LayoutComponent;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  components: [createButton()],
  selectedComponentIds: ["button-1"],
  commitHistory: vi.fn(),
  setSelectedComponentIds: vi.fn(),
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

let fileReaderResult: string | null = null;

let fileReaderOnLoad: (() => void) | null = null;

let fileReaderOnError: (() => void) | null = null;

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
  mocks.isObject.mockImplementation(
    (value: unknown) =>
      typeof value === "object" && value !== null && !Array.isArray(value),
  );
  mocks.validateComponent.mockReturnValue(null);
  mocks.normalizeOrder.mockImplementation(
    (components: LayoutComponent[]) => components,
  );
  mocks.cloneComponents.mockImplementation(
    (components: LayoutComponent[]) => components,
  );
  mocks.convertComponentsForSave.mockImplementation(
    async (components: LayoutComponent[]) => components,
  );
  fileReaderResult = null;
  fileReaderOnLoad = null;
  fileReaderOnError = null;
  vi.stubGlobal("FileReader", MockFileReader);
  vi.stubGlobal("alert", vi.fn());
  vi.stubGlobal("confirm", vi.fn());
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("sanitizeFileName", () => {
  it("앞뒤 공백을 제거한다", () => {
    expect(sanitizeFileName("  template  ")).toBe("template");
  });

  it("파일명에 사용할 수 없는 문자를 _로 변경한다", () => {
    expect(sanitizeFileName('a/b:c*d?e"f<g>h|i')).toBe("a_b_c_d_e_f_g_h_i");
  });

  it("공백을 -로 변경한다", () => {
    expect(sanitizeFileName("my template name")).toBe("my-template-name");
  });

  it("빈 이름이면 template을 반환한다", () => {
    expect(sanitizeFileName("   ")).toBe("template");
  });
});

describe("useTemplates", () => {
  describe("saveSelectedTemplate", () => {
    it("selection이 없으면 alert한다", () => {
      const { result } = renderHook(() =>
        useTemplates(
          createOptions({
            selectedComponentIds: [],
          }),
        ),
      );
      act(() => {
        result.current.saveSelectedTemplate();
      });
      expect(alert).toHaveBeenCalledWith("먼저 컴포넌트를 선택해주세요.");
      expect(mocks.findComponentRecursive).not.toHaveBeenCalled();
    });

    it("마지막 selected id를 사용한다", () => {
      mocks.findComponentRecursive.mockReturnValue(null);
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.saveSelectedTemplate();
      });
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "button-2",
      );
    });

    it("선택 component를 찾지 못하면 alert한다", () => {
      mocks.findComponentRecursive.mockReturnValue(null);
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.saveSelectedTemplate();
      });
      expect(alert).toHaveBeenCalledWith("선택한 컴포넌트를 찾을 수 없습니다.");
    });
  });

  describe("loadTemplateFile", () => {
    it("파일이 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.loadTemplateFile(componentRegistry, createFileEvent());
      });
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("pbtpl 파일을 허용한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "project",
        name: "테스트",
        createdAt: "2026-09-24",
        components: [],
      });
      const file = new File([fileReaderResult], "test.pbtpl");
      const options = createOptions();
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      expect(fileReaderOnLoad).not.toBeNull();
    });

    it("json 파일도 허용한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "project",
        name: "테스트",
        createdAt: "2026-09-24",
        components: [],
      });
      const file = new File([fileReaderResult], "test.json");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      expect(fileReaderOnLoad).not.toBeNull();
    });

    it("지원하지 않는 확장자는 거부한다", () => {
      const file = new File(["test"], "template.txt");
      const event = createFileEvent(file);
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(componentRegistry, event);
      });
      expect(alert).toHaveBeenCalledWith("템플릿 파일만 불러올 수 있습니다.");
      expect(event.target.value).toBe("");
    });

    it("50MB보다 큰 파일은 거부한다", () => {
      const file = {
        name: "template.pbtpl",
        size: 50 * 1024 * 1024 + 1,
      } as File;
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      expect(alert).toHaveBeenCalledWith("템플릿 파일이 너무 큽니다.");
    });

    it("빈 템플릿 파일을 거부한다", () => {
      fileReaderResult = "   ";
      const file = new File([""], "template.pbtpl");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("빈 템플릿 파일입니다."),
      );
    });

    it("깨진 JSON을 거부한다", () => {
      fileReaderResult = "{ broken";
      const file = new File(["broken"], "template.pbtpl");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("JSON 형식이 깨져 있습니다."),
      );
    });

    it("object가 아니면 거부한다", () => {
      fileReaderResult = "null";
      mocks.isObject.mockReturnValue(false);
      const file = new File(["null"], "template.pbtpl");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("템플릿 파일 형식이 올바르지 않습니다."),
      );
    });

    it("version 1이 아니면 거부한다", () => {
      fileReaderResult = JSON.stringify({
        version: 2,
        templateType: "project",
        name: "테스트",
        components: [],
      });
      const file = new File(["test"], "template.pbtpl");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("지원하지 않는 템플릿 버전입니다. (2)"),
      );
    });

    it("잘못된 templateType을 거부한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "invalid",
        name: "테스트",
      });
      const file = new File(["test"], "template.pbtpl");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("templateType이 올바르지 않습니다."),
      );
    });

    it("빈 template name을 거부한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "project",
        name: "   ",
        components: [],
      });
      const file = new File(["test"], "template.pbtpl");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("템플릿 이름이 올바르지 않습니다."),
      );
    });

    it("project template의 components가 배열이 아니면 거부한다", () => {
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "project",
        name: "테스트",
        components: "invalid",
      });
      const file = new File(["test"], "template.pbtpl");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("components가 올바르지 않습니다."),
      );
    });

    it("project template component를 validate한다", () => {
      const component = createButton("loaded-1");
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "project",
        name: "테스트",
        createdAt: "2026-09-24",
        components: [component],
      });
      vi.mocked(window.confirm).mockReturnValue(true);
      const file = new File(["test"], "template.pbtpl");
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(mocks.validateComponent).toHaveBeenCalledWith(
        componentRegistry,
        component,
        "components[0]",
      );
    });

    it("component template을 validate한다", () => {
      const component = createButton("loaded-1");
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "component",
        name: "테스트",
        createdAt: "2026-09-24",
        component,
      });
      mocks.cloneComponent.mockReturnValue(createButton("clone-1"));
      const file = new File(["test"], "template.pbtpl");
      const { result } = renderHook(() =>
        useTemplates(
          createOptions({
            selectedComponentIds: [],
          }),
        ),
      );
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(mocks.validateComponent).toHaveBeenCalledWith(
        componentRegistry,
        component,
        "component",
      );
    });

    it("validateComponent 오류를 표시한다", () => {
      mocks.validateComponent.mockReturnValue(
        "component: 잘못된 컴포넌트입니다.",
      );
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "component",
        name: "테스트",
        component: createButton(),
      });
      const file = new File(["test"], "template.pbtpl");
      const options = createOptions();
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(file),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(alert).toHaveBeenCalledWith(
        expect.stringContaining("component: 잘못된 컴포넌트입니다."),
      );
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("FileReader 오류를 처리한다", () => {
      const file = new File(["test"], "template.pbtpl");
      const event = createFileEvent(file);
      const { result } = renderHook(() => useTemplates(createOptions()));
      act(() => {
        result.current.loadTemplateFile(componentRegistry, event);
      });
      act(() => {
        fileReaderOnError?.();
      });
      expect(alert).toHaveBeenCalledWith("파일을 읽는 중 오류가 발생했습니다.");
      expect(event.target.value).toBe("");
    });
  });

  describe("project template 적용", () => {
    it("확인을 누르면 현재 프로젝트를 교체한다", () => {
      const loaded = [createButton("loaded-1")];
      const cloned = [createButton("clone-1")];
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "project",
        name: "프로젝트 템플릿",
        createdAt: "2026-09-24",
        components: loaded,
      });
      mocks.cloneComponents.mockReturnValue(cloned);
      vi.mocked(window.confirm).mockReturnValue(true);
      const options = createOptions();
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(new File(["test"], "template.pbtpl")),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      expect(mocks.cloneComponents).toHaveBeenCalledWith(loaded);

      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      updater(options.components);
      expect(mocks.normalizeOrder).toHaveBeenCalledWith(cloned);
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith([]);
    });

    it("취소를 누르면 현재 프로젝트 뒤에 추가한다", () => {
      const loaded = [createButton("loaded-1")];
      const cloned = [createButton("clone-1")];
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "project",
        name: "프로젝트 템플릿",
        createdAt: "2026-09-24",
        components: loaded,
      });
      mocks.cloneComponents.mockReturnValue(cloned);
      vi.mocked(window.confirm).mockReturnValue(false);
      const options = createOptions();
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(new File(["test"], "template.pbtpl")),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      updater(options.components);
      expect(mocks.normalizeOrder).toHaveBeenCalledWith([
        ...options.components,
        ...cloned,
      ]);
      expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
    });
  });

  describe("component template 적용", () => {
    it("selection이 없으면 root 끝에 추가한다", () => {
      const source = createButton("source-1");
      const clone = createButton("clone-1");
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "component",
        name: "버튼",
        createdAt: "2026-09-24",
        component: source,
      });
      mocks.cloneComponent.mockReturnValue(clone);
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(new File(["test"], "template.pbtpl")),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      updater(options.components);
      expect(mocks.normalizeOrder).toHaveBeenCalledWith([
        ...options.components,
        clone,
      ]);
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith(["clone-1"]);
    });

    it("container가 선택되어 있으면 children 마지막에 추가한다", () => {
      const child = createButton("child-1");
      const container = createContainer("container-1", [child]);
      const clone = createButton("clone-1");
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "component",
        name: "버튼",
        createdAt: "2026-09-24",
        component: createButton("source-1"),
      });
      mocks.cloneComponent.mockReturnValue(clone);
      mocks.findComponentRecursive.mockReturnValue(container);
      const options = createOptions({
        components: [container],
        selectedComponentIds: ["container-1"],
      });
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(new File(["test"], "template.pbtpl")),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      mocks.insertComponentRecursive.mockReturnValue(options.components);
      updater(options.components);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "container-1",
        1,
        clone,
      );
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith(["clone-1"]);
    });

    it("일반 component가 선택되어 있으면 root 끝에 추가한다", () => {
      const selected = createButton("button-1");
      const clone = createButton("clone-1");
      fileReaderResult = JSON.stringify({
        version: 1,
        templateType: "component",
        name: "버튼",
        createdAt: "2026-09-24",
        component: createButton("source-1"),
      });
      mocks.cloneComponent.mockReturnValue(clone);
      mocks.findComponentRecursive.mockReturnValue(selected);
      const options = createOptions({
        components: [selected],
      });
      const { result } = renderHook(() => useTemplates(options));
      act(() => {
        result.current.loadTemplateFile(
          componentRegistry,
          createFileEvent(new File(["test"], "template.pbtpl")),
        );
      });
      act(() => {
        fileReaderOnLoad?.();
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      updater(options.components);
      expect(mocks.normalizeOrder).toHaveBeenCalledWith([
        ...options.components,
        clone,
      ]);
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith(["clone-1"]);
    });
  });
});
