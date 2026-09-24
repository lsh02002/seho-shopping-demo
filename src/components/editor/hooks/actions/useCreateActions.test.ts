import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../../types/types";
import { useCreateActions } from "./useCreateActions";

const mocks = vi.hoisted(() => ({
  insertComponentRecursive: vi.fn(),
}));

vi.mock("../../utils/componentTree", () => ({
  insertComponentRecursive: mocks.insertComponentRecursive,
}));

afterEach(() => {
  vi.clearAllMocks();
});

const createComponent = (): LayoutComponent =>
  ({
    id: "new-component",
    type: "button",
    order: 0,
    props: {
      title: "새 버튼",
    },
  }) as LayoutComponent;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  insertTarget: {
    parentId: "parent-1",
    index: 2,
  },
  setInsertTarget: vi.fn(),
  setShowCreateModal: vi.fn(),
  setSelectedComponentIds: vi.fn(),
  setNewType: vi.fn(),
  resetCreateForm: vi.fn(),
  makeNewComponent: vi.fn(createComponent),
  commitHistory: vi.fn(),
  ...overrides,
});

describe("useCreateActions", () => {
  it("openCreateModal이 insertTarget을 설정한다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.openCreateModal("container-1", 3);
    });
    expect(options.setInsertTarget).toHaveBeenCalledWith({
      parentId: "container-1",
      index: 3,
    });
  });

  it("openCreateModal이 create form을 초기화한다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.openCreateModal("container-1", 0);
    });
    expect(options.resetCreateForm).toHaveBeenCalledTimes(1);
  });

  it("type이 있으면 newType을 설정한다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.openCreateModal(null, 0, "button");
    });
    expect(options.setNewType).toHaveBeenCalledWith("button");
  });

  it("type이 없으면 setNewType을 호출하지 않는다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.openCreateModal(null, 0);
    });
    expect(options.setNewType).not.toHaveBeenCalled();
  });

  it("openCreateModal이 modal을 연다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.openCreateModal(null, 0);
    });
    expect(options.setShowCreateModal).toHaveBeenCalledWith(true);
  });

  it("root insertTarget도 설정할 수 있다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.openCreateModal(null, 4);
    });
    expect(options.setInsertTarget).toHaveBeenCalledWith({
      parentId: null,
      index: 4,
    });
  });

  it("closeCreateModal이 modal을 닫는다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.closeCreateModal();
    });
    expect(options.setShowCreateModal).toHaveBeenCalledWith(false);
  });

  it("closeCreateModal이 insertTarget을 초기화한다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.closeCreateModal();
    });
    expect(options.setInsertTarget).toHaveBeenCalledWith(null);
  });

  it("insertTarget이 없으면 component를 생성하지 않는다", () => {
    const options = createOptions({
      insertTarget: null,
    });
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.createComponent();
    });
    expect(options.makeNewComponent).not.toHaveBeenCalled();
    expect(options.commitHistory).not.toHaveBeenCalled();
    expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
  });

  it("createComponent가 새 component를 생성한다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.createComponent();
    });
    expect(options.makeNewComponent).toHaveBeenCalledTimes(1);
  });

  it("createComponent가 history를 commit한다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.createComponent();
    });
    expect(options.commitHistory).toHaveBeenCalledTimes(1);
    expect(options.commitHistory.mock.calls[0][0]).toEqual(
      expect.any(Function),
    );
  });

  it("history updater가 insertComponentRecursive를 호출한다", () => {
    const newComponent = createComponent();
    const options = createOptions({
      makeNewComponent: vi.fn(() => newComponent),
    });
    const previous = [
      {
        id: "parent-1",
        name: "parent-1",
        type: "container",
        order: 0,
        props: {},
        children: [],
      },
    ] as LayoutComponent[];
    const next = [...previous, newComponent];
    mocks.insertComponentRecursive.mockReturnValue(next);
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.createComponent();
    });
    const updater = options.commitHistory.mock.calls[0][0] as (
      prev: LayoutComponent[],
    ) => LayoutComponent[];
    const resultComponents = updater(previous);
    expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
      previous,
      "parent-1",
      2,
      newComponent,
    );
    expect(resultComponents).toBe(next);
  });

  it("root 생성 시 parentId null로 삽입한다", () => {
    const newComponent = createComponent();
    const options = createOptions({
      insertTarget: {
        parentId: null,
        index: 1,
      },
      makeNewComponent: vi.fn(() => newComponent),
    });
    mocks.insertComponentRecursive.mockReturnValue([]);
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.createComponent();
    });
    const updater = options.commitHistory.mock.calls[0][0] as (
      prev: LayoutComponent[],
    ) => LayoutComponent[];
    const previous: LayoutComponent[] = [];
    updater(previous);
    expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
      previous,
      null,
      1,
      newComponent,
    );
  });

  it("생성 후 modal을 닫는다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.createComponent();
    });
    expect(options.setShowCreateModal).toHaveBeenCalledWith(false);
    expect(options.setInsertTarget).toHaveBeenCalledWith(null);
  });

  it("생성된 component를 선택한다", () => {
    const newComponent = createComponent();
    const options = createOptions({
      makeNewComponent: vi.fn(() => newComponent),
    });
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.createComponent();
    });
    expect(options.setSelectedComponentIds).toHaveBeenCalledWith([
      "new-component",
    ]);
  });

  it("createComponent 실행 순서가 생성, history, modal 닫기, 선택 순이다", () => {
    const options = createOptions();
    const { result } = renderHook(() => useCreateActions(options));
    act(() => {
      result.current.createComponent();
    });
    expect(options.makeNewComponent).toHaveBeenCalledBefore(
      options.commitHistory,
    );
    expect(options.commitHistory).toHaveBeenCalledBefore(
      options.setShowCreateModal,
    );
    expect(options.setShowCreateModal).toHaveBeenCalledBefore(
      options.setSelectedComponentIds,
    );
  });
});
