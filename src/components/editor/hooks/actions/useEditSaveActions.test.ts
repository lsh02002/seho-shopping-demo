import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../../types/types";
import { useEditSaveActions } from "./useEditSaveActions";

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
    name: "버튼",
    props: {
      title: "버튼",
    },
  }) as LayoutComponent;

describe("useEditSaveActions", () => {
  it("draftComponent가 없으면 아무 작업도 하지 않는다", () => {
    const setComponents = vi.fn();
    const { result } = renderHook(() =>
      useEditSaveActions({
        draftComponent: null,
        setComponents,
      }),
    );
    act(() => {
      result.current.saveEditedComponent();
    });
    expect(setComponents).not.toHaveBeenCalled();
    expect(mocks.updateComponentRecursive).not.toHaveBeenCalled();
  });

  it("draftComponent가 있으면 setComponents를 호출한다", () => {
    const draftComponent = createComponent();
    const setComponents = vi.fn();
    const { result } = renderHook(() =>
      useEditSaveActions({
        draftComponent,
        setComponents,
      }),
    );
    act(() => {
      result.current.saveEditedComponent();
    });
    expect(setComponents).toHaveBeenCalledTimes(1);
    expect(setComponents.mock.calls[0][0]).toEqual(expect.any(Function));
  });

  it("updater가 draftComponent id로 recursive update를 실행한다", () => {
    const draftComponent = createComponent("button-123");
    const setComponents = vi.fn();
    const previous = [
      createComponent("button-123"),
      createComponent("button-456"),
    ];
    mocks.updateComponentRecursive.mockReturnValue(previous);
    const { result } = renderHook(() =>
      useEditSaveActions({
        draftComponent,
        setComponents,
      }),
    );
    act(() => {
      result.current.saveEditedComponent();
    });
    const updater = setComponents.mock.calls[0][0] as (
      prev: LayoutComponent[],
    ) => LayoutComponent[];
    updater(previous);
    expect(mocks.updateComponentRecursive).toHaveBeenCalledWith(
      previous,
      "button-123",
      expect.any(Function),
    );
  });

  it("recursive updater가 draftComponent를 반환한다", () => {
    const draftComponent = createComponent("button-1");
    const setComponents = vi.fn();
    const previous = [createComponent("button-1")];
    mocks.updateComponentRecursive.mockImplementation(
      (components, _, componentUpdater) => {
        const current = components[0];
        return [componentUpdater(current)];
      },
    );
    const { result } = renderHook(() =>
      useEditSaveActions({
        draftComponent,
        setComponents,
      }),
    );
    act(() => {
      result.current.saveEditedComponent();
    });
    const updater = setComponents.mock.calls[0][0] as (
      prev: LayoutComponent[],
    ) => LayoutComponent[];
    const next = updater(previous);
    expect(next[0]).toBe(draftComponent);
  });

  it("setComponents updater가 recursive update 결과를 그대로 반환한다", () => {
    const draftComponent = createComponent("button-1");
    const setComponents = vi.fn();
    const previous = [createComponent("button-1")];
    const updated = [draftComponent];
    mocks.updateComponentRecursive.mockReturnValue(updated);
    const { result } = renderHook(() =>
      useEditSaveActions({
        draftComponent,
        setComponents,
      }),
    );
    act(() => {
      result.current.saveEditedComponent();
    });
    const updater = setComponents.mock.calls[0][0] as (
      prev: LayoutComponent[],
    ) => LayoutComponent[];
    expect(updater(previous)).toBe(updated);
  });

  it("rerender 후 최신 draftComponent를 저장한다", () => {
    const first = createComponent("button-1");
    const second = {
      ...first,
      name: "수정된 버튼",
      props: {
        ...first.props,
        title: "수정된 제목",
      },
    } as LayoutComponent;
    const setComponents = vi.fn();
    const { result, rerender } = renderHook(
      ({ draftComponent }) =>
        useEditSaveActions({
          draftComponent,
          setComponents,
        }),
      {
        initialProps: {
          draftComponent: first,
        },
      },
    );
    rerender({
      draftComponent: second,
    });
    act(() => {
      result.current.saveEditedComponent();
    });
    const updater = setComponents.mock.calls[0][0] as (
      prev: LayoutComponent[],
    ) => LayoutComponent[];
    updater([first]);
    expect(mocks.updateComponentRecursive).toHaveBeenCalledWith(
      [first],
      "button-1",
      expect.any(Function),
    );
    const componentUpdater = mocks.updateComponentRecursive.mock
      .calls[0][2] as (component: LayoutComponent) => LayoutComponent;
    expect(componentUpdater(first)).toBe(second);
  });
});
