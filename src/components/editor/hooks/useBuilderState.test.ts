import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useBuilderState } from "./useBuilderState";

const mocks = vi.hoisted(() => {
  let listener: (() => void) | null = null;

  const state = {
    count: 1,
  };

  const builderState = {
    subscribe: vi.fn((callback: () => void) => {
      listener = callback;

      return vi.fn();
    }),
    all: vi.fn(() => ({
      ...state,
    })),
    get: vi.fn(),
    set: vi.fn(),
  };
  return {
    builderState,
    state,
    emit: () => {
      listener?.();
    },
  };
});

vi.mock("../utils/builderState", () => ({
  builderState: mocks.builderState,
}));

afterEach(() => {
  vi.clearAllMocks();
  mocks.state.count = 1;
});

describe("useBuilderState", () => {
  it("builderState를 반환한다", () => {
    const { result } = renderHook(() => useBuilderState());
    expect(result.current).toBe(mocks.builderState);
  });

  it("builderState를 구독한다", () => {
    renderHook(() => useBuilderState());
    expect(mocks.builderState.subscribe).toHaveBeenCalled();
  });

  it("snapshot을 만들 때 builderState.all을 사용한다", () => {
    renderHook(() => useBuilderState());
    expect(mocks.builderState.all).toHaveBeenCalled();
  });

  it("store 변경 알림이 오면 최신 snapshot을 읽는다", () => {
    const { result } = renderHook(() => {
      useBuilderState();
      return mocks.builderState.all().count;
    });
    expect(result.current).toBe(1);
    mocks.state.count = 2;
    act(() => {
      mocks.emit();
    });
    expect(result.current).toBe(2);
  });

  it("snapshot 내용이 바뀌면 rerender된다", () => {
    let renderCount = 0;
    renderHook(() => {
      renderCount += 1;
      useBuilderState();
    });
    const before = renderCount;
    mocks.state.count = 2;
    act(() => {
      mocks.emit();
    });
    expect(renderCount).toBeGreaterThan(before);
  });

  it("snapshot 내용이 같으면 불필요하게 rerender하지 않는다", () => {
    let renderCount = 0;
    renderHook(() => {
      renderCount += 1;
      useBuilderState();
    });
    const before = renderCount;
    act(() => {
      mocks.emit();
    });
    expect(renderCount).toBe(before);
  });
});
