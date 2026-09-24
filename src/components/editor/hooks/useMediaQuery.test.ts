import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMediaQuery } from "./useMediaQuery";

type MediaQueryController = {
  media: MediaQueryList;
  setMatches: (matches: boolean) => void;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
};

const controllers = new Map<string, MediaQueryController>();

const createMediaQuery = (
  query: string,
  initialMatches = false,
): MediaQueryController => {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const addEventListener = vi.fn(
    (type: string, listener: EventListenerOrEventListenerObject) => {
      if (type !== "change") {
        return;
      }
      listeners.add(listener as (event: MediaQueryListEvent) => void);
    },
  );

  const removeEventListener = vi.fn(
    (type: string, listener: EventListenerOrEventListenerObject) => {
      if (type !== "change") {
        return;
      }
      listeners.delete(listener as (event: MediaQueryListEvent) => void);
    },
  );

  const media = {
    media: query,
    get matches() {
      return matches;
    },
    onchange: null,
    addEventListener,
    removeEventListener,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;
  return {
    media,
    addEventListener,
    removeEventListener,
    setMatches(nextMatches) {
      matches = nextMatches;
      const event = {
        matches,
        media: query,
      } as MediaQueryListEvent;
      listeners.forEach((listener) => {
        listener(event);
      });
    },
  };
};

beforeEach(() => {
  controllers.clear();
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => {
      let controller = controllers.get(query);
      if (!controller) {
        controller = createMediaQuery(query);
        controllers.set(query, controller);
      }
      return controller.media;
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("useMediaQuery", () => {
  it("matchMedia의 초기 matches 값을 반환한다", () => {
    controllers.set(
      "(max-width: 768px)",
      createMediaQuery("(max-width: 768px)", true),
    );
    const { result } = renderHook(() => useMediaQuery("(max-width: 768px)"));
    expect(result.current).toBe(true);
  });

  it("초기 matches가 false이면 false를 반환한다", () => {
    controllers.set(
      "(max-width: 768px)",
      createMediaQuery("(max-width: 768px)", false),
    );
    const { result } = renderHook(() => useMediaQuery("(max-width: 768px)"));
    expect(result.current).toBe(false);
  });

  it("change 이벤트가 발생하면 matches를 갱신한다", () => {
    const controller = createMediaQuery("(max-width: 768px)", false);
    controllers.set("(max-width: 768px)", controller);
    const { result } = renderHook(() => useMediaQuery("(max-width: 768px)"));
    expect(result.current).toBe(false);
    act(() => {
      controller.setMatches(true);
    });
    expect(result.current).toBe(true);
    act(() => {
      controller.setMatches(false);
    });
    expect(result.current).toBe(false);
  });

  it("change 이벤트를 등록한다", () => {
    const controller = createMediaQuery("(max-width: 768px)");
    controllers.set("(max-width: 768px)", controller);
    renderHook(() => useMediaQuery("(max-width: 768px)"));
    expect(controller.addEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );
  });

  it("unmount 시 change 이벤트를 제거한다", () => {
    const controller = createMediaQuery("(max-width: 768px)");
    controllers.set("(max-width: 768px)", controller);
    const { unmount } = renderHook(() => useMediaQuery("(max-width: 768px)"));
    const listener = controller.addEventListener.mock.calls[0][1];
    unmount();
    expect(controller.removeEventListener).toHaveBeenCalledWith(
      "change",
      listener,
    );
  });

  it("query가 변경되면 새로운 media query를 사용한다", () => {
    const mobile = createMediaQuery("(max-width: 768px)", true);
    const desktop = createMediaQuery("(min-width: 1200px)", false);
    controllers.set("(max-width: 768px)", mobile);
    controllers.set("(min-width: 1200px)", desktop);
    const { result, rerender } = renderHook(
      ({ query }) => useMediaQuery(query),
      {
        initialProps: {
          query: "(max-width: 768px)",
        },
      },
    );
    expect(result.current).toBe(true);
    rerender({
      query: "(min-width: 1200px)",
    });
    expect(result.current).toBe(false);
    expect(mobile.removeEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );
    expect(desktop.addEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );
  });

  it("query 변경 직후 새 media의 현재 matches로 동기화한다", () => {
    const first = createMediaQuery("(max-width: 768px)", false);
    const second = createMediaQuery("(max-width: 500px)", true);
    controllers.set("(max-width: 768px)", first);
    controllers.set("(max-width: 500px)", second);
    const { result, rerender } = renderHook(
      ({ query }) => useMediaQuery(query),
      {
        initialProps: {
          query: "(max-width: 768px)",
        },
      },
    );
    expect(result.current).toBe(false);
    rerender({
      query: "(max-width: 500px)",
    });
    expect(result.current).toBe(true);
  });

  it("이전 query의 change 이벤트는 query 변경 후 상태에 영향을 주지 않는다", () => {
    const first = createMediaQuery("(max-width: 768px)", false);
    const second = createMediaQuery("(max-width: 500px)", true);
    controllers.set("(max-width: 768px)", first);
    controllers.set("(max-width: 500px)", second);
    const { result, rerender } = renderHook(
      ({ query }) => useMediaQuery(query),
      {
        initialProps: {
          query: "(max-width: 768px)",
        },
      },
    );
    rerender({
      query: "(max-width: 500px)",
    });
    expect(result.current).toBe(true);
    act(() => {
      first.setMatches(false);
    });
    expect(result.current).toBe(true);
  });
});
