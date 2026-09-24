import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { DragEvent } from "react";
import type { LayoutComponent } from "../../../../types/types";
import { useTemplateActions } from "./useTemplateActions";

const mocks = vi.hoisted(() => ({
  insertComponentRecursive: vi.fn(),
  cloneComponents: vi.fn(),
}));

vi.mock("../../utils/componentTree", () => ({
  insertComponentRecursive: mocks.insertComponentRecursive,
  cloneComponents: mocks.cloneComponents,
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

const createTemplates = () => [
  {
    id: "template-1",
    name: "템플릿 1",
    components: [createComponent("original-1"), createComponent("original-2")],
  },
  {
    id: "template-2",
    name: "템플릿 2",
    components: [createComponent("original-3")],
  },
];

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  templates: createTemplates(),
  selectedTemplateId: null,
  setSelectedTemplateId: vi.fn(),
  commitHistory: vi.fn(),
  ...overrides,
});

const createDragEvent = (raw = "") => {
  const dataTransfer = {
    effectAllowed: "none",
    setData: vi.fn(),
    getData: vi.fn(() => raw),
  };
  const event = {
    dataTransfer,
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  } as unknown as DragEvent<HTMLElement>;
  return {
    event,
    dataTransfer,
  };
};

describe("useTemplateActions", () => {
  describe("selectTemplate", () => {
    it("template id를 선택한다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.selectTemplate("template-2");
      });
      expect(options.setSelectedTemplateId).toHaveBeenCalledWith("template-2");
    });
  });

  describe("insertTemplate", () => {
    it("존재하지 않는 template이면 아무 작업도 하지 않는다", () => {
      const options = createOptions();
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.insertTemplate("missing", null, 0);
      });
      expect(mocks.cloneComponents).not.toHaveBeenCalled();
      expect(options.commitHistory).not.toHaveBeenCalled();
      expect(options.setSelectedTemplateId).not.toHaveBeenCalled();
    });

    it("template components를 clone한다", () => {
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([]);
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.insertTemplate("template-1", null, 0);
      });
      expect(mocks.cloneComponents).toHaveBeenCalledWith(
        options.templates[0].components,
      );
    });

    it("template 삽입을 history에 기록한다", () => {
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([]);
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.insertTemplate("template-1", null, 0);
      });
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      expect(options.commitHistory.mock.calls[0][0]).toEqual(
        expect.any(Function),
      );
    });

    it("clone된 component들을 순서대로 삽입한다", () => {
      const cloned1 = createComponent("clone-1");
      const cloned2 = createComponent("clone-2");
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([cloned1, cloned2]);
      const afterFirst = [createComponent("existing"), cloned1];
      const afterSecond = [...afterFirst, cloned2];
      mocks.insertComponentRecursive
        .mockReturnValueOnce(afterFirst)
        .mockReturnValueOnce(afterSecond);
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.insertTemplate("template-1", "container-1", 3);
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = [createComponent("existing")];
      const next = updater(previous);
      expect(mocks.insertComponentRecursive).toHaveBeenNthCalledWith(
        1,
        previous,
        "container-1",
        3,
        cloned1,
      );
      expect(mocks.insertComponentRecursive).toHaveBeenNthCalledWith(
        2,
        afterFirst,
        "container-1",
        4,
        cloned2,
      );
      expect(next).toBe(afterSecond);
    });

    it("root에도 template을 삽입할 수 있다", () => {
      const cloned = createComponent("clone-1");
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([cloned]);
      mocks.insertComponentRecursive.mockReturnValue([cloned]);
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.insertTemplate("template-1", null, 2);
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

    it("빈 template도 history updater에서 기존 components를 그대로 반환한다", () => {
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([]);
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.insertTemplate("template-1", null, 0);
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = [createComponent("existing")];
      expect(updater(previous)).toBe(previous);
      expect(mocks.insertComponentRecursive).not.toHaveBeenCalled();
    });

    it("삽입 후 선택된 template을 초기화한다", () => {
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([]);
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.insertTemplate("template-1", null, 0);
      });
      expect(options.setSelectedTemplateId).toHaveBeenCalledWith(null);
    });
  });

  describe("handleTemplateDragStart", () => {
    it("drag 시작 시 template을 선택한다", () => {
      const options = createOptions();
      const { event } = createDragEvent();
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.handleTemplateDragStart(event, "template-1");
      });
      expect(options.setSelectedTemplateId).toHaveBeenCalledWith("template-1");
    });

    it("drag effectAllowed를 copy로 설정한다", () => {
      const options = createOptions();
      const { event, dataTransfer } = createDragEvent();
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.handleTemplateDragStart(event, "template-1");
      });
      expect(dataTransfer.effectAllowed).toBe("copy");
    });

    it("template drag payload를 저장한다", () => {
      const options = createOptions();
      const { event, dataTransfer } = createDragEvent();
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.handleTemplateDragStart(event, "template-1");
      });
      expect(dataTransfer.setData).toHaveBeenCalledWith(
        "application/x-pagebuilder-template",
        JSON.stringify({
          type: "template",
          templateId: "template-1",
        }),
      );
    });
  });

  describe("dropTemplate", () => {
    it("template drop data가 없으면 false를 반환한다", () => {
      const options = createOptions();
      const { event } = createDragEvent("");
      const { result } = renderHook(() => useTemplateActions(options));
      let dropped: boolean | undefined;
      act(() => {
        dropped = result.current.dropTemplate(event, null, 0);
      });
      expect(dropped).toBe(false);
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("JSON 파싱에 실패하면 false를 반환한다", () => {
      const options = createOptions();
      const { event } = createDragEvent("{invalid");
      const { result } = renderHook(() => useTemplateActions(options));
      let dropped: boolean | undefined;
      act(() => {
        dropped = result.current.dropTemplate(event, null, 0);
      });
      expect(dropped).toBe(false);
      expect(options.commitHistory).not.toHaveBeenCalled();
    });

    it("type이 template이 아니면 false를 반환한다", () => {
      const options = createOptions();
      const { event } = createDragEvent(
        JSON.stringify({
          type: "component",
          templateId: "template-1",
        }),
      );
      const { result } = renderHook(() => useTemplateActions(options));
      let dropped: boolean | undefined;
      act(() => {
        dropped = result.current.dropTemplate(event, null, 0);
      });
      expect(dropped).toBe(false);
    });

    it("templateId가 없으면 false를 반환한다", () => {
      const options = createOptions();
      const { event } = createDragEvent(
        JSON.stringify({
          type: "template",
        }),
      );
      const { result } = renderHook(() => useTemplateActions(options));
      let dropped: boolean | undefined;
      act(() => {
        dropped = result.current.dropTemplate(event, null, 0);
      });
      expect(dropped).toBe(false);
    });

    it("유효한 drop이면 preventDefault와 stopPropagation을 호출한다", () => {
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([]);
      const { event } = createDragEvent(
        JSON.stringify({
          type: "template",
          templateId: "template-1",
        }),
      );
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.dropTemplate(event, "container-1", 2);
      });
      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
    });

    it("유효한 drop이면 template을 지정 위치에 삽입한다", () => {
      const cloned = createComponent("clone-1");
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([cloned]);
      mocks.insertComponentRecursive.mockReturnValue([cloned]);
      const { event } = createDragEvent(
        JSON.stringify({
          type: "template",
          templateId: "template-1",
        }),
      );
      const { result } = renderHook(() => useTemplateActions(options));
      let dropped: boolean | undefined;
      act(() => {
        dropped = result.current.dropTemplate(event, "container-1", 5);
      });
      expect(dropped).toBe(true);
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous: LayoutComponent[] = [];
      updater(previous);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        previous,
        "container-1",
        5,
        cloned,
      );
    });

    it("유효한 drop 후 template 선택을 초기화한다", () => {
      const options = createOptions();
      mocks.cloneComponents.mockReturnValue([]);
      const { event } = createDragEvent(
        JSON.stringify({
          type: "template",
          templateId: "template-1",
        }),
      );
      const { result } = renderHook(() => useTemplateActions(options));
      act(() => {
        result.current.dropTemplate(event, null, 0);
      });
      expect(options.setSelectedTemplateId).toHaveBeenCalledWith(null);
    });

    it("payload는 유효하지만 존재하지 않는 template이면 true를 반환한다", () => {
      const options = createOptions();
      const { event } = createDragEvent(
        JSON.stringify({
          type: "template",
          templateId: "missing",
        }),
      );
      const { result } = renderHook(() => useTemplateActions(options));
      let dropped: boolean | undefined;
      act(() => {
        dropped = result.current.dropTemplate(event, null, 0);
      });
      expect(dropped).toBe(true);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(options.commitHistory).not.toHaveBeenCalled();
    });
  });
});
