import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSnapLayout } from "./useSnapLayout";

describe("useSnapLayout", () => {
  it("snap이 비활성화되어 있으면 layout을 그대로 반환한다", () => {
    const layout = {
      x: 13,
      y: 27,
      width: 103,
      height: 57,
      position: "absolute" as const,
    };
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: false,
        gridSize: 10,
      }),
    );
    const next = result.current.snapLayout(layout);
    expect(next).toBe(layout);
    expect(next).toEqual(layout);
  });

  it("픽셀 좌표와 Fixed px 크기를 gridSize 단위로 스냅한다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );

    const layout = {
      x: 13,
      y: 27,
      width: 103,
      height: 57,
      widthMode: "fixed",
      heightMode: "fixed",
      widthUnit: "px",
      heightUnit: "px",
    } as const;

    expect(result.current.snapLayout(layout)).toEqual({
      ...layout,
      x: 10,
      y: 30,
      width: 100,
      height: 60,
    });
  });

  it("숫자가 아닌 값은 변경하지 않는다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    expect(
      result.current.snapLayout({
        position: "absolute",
        widthMode: "fixed",
        heightMode: "auto",
        positionParentId: "container-1",
      }),
    ).toEqual({
      position: "absolute",
      widthMode: "fixed",
      heightMode: "auto",
      positionParentId: "container-1",
    });
  });

  it("숫자와 비숫자 값이 섞여 있어도 숫자만 스냅한다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    expect(
      result.current.snapLayout({
        position: "absolute",
        x: 14,
        y: 26,
        widthMode: "fixed",
        width: 103,
        positionParentId: "container-1",
      }),
    ).toEqual({
      position: "absolute",
      x: 10,
      y: 30,
      widthMode: "fixed",
      width: 100,
      positionParentId: "container-1",
    });
  });

  it("정확히 gridSize 배수인 값은 그대로 유지한다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    expect(
      result.current.snapLayout({
        x: 20,
        y: 30,
        width: 100,
        height: 50,
      }),
    ).toEqual({
      x: 20,
      y: 30,
      width: 100,
      height: 50,
    });
  });

  it("반올림 경계보다 작은 값은 아래쪽 grid로 스냅한다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    expect(
      result.current.snapLayout({
        x: 14,
      }),
    ).toEqual({
      x: 10,
    });
  });

  it("반올림 경계 값은 위쪽 grid로 스냅한다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    expect(
      result.current.snapLayout({
        x: 15,
      }),
    ).toEqual({
      x: 20,
    });
  });

  it("음수 값도 스냅한다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    expect(
      result.current.snapLayout({
        x: -13,
        y: -27,
      }),
    ).toEqual({
      x: -10,
      y: -30,
    });
  });

  it("0은 그대로 유지한다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    expect(
      result.current.snapLayout({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      }),
    ).toEqual({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    });
  });

  it("입력 layout 객체를 직접 변경하지 않는다", () => {
    const layout = {
      x: 13,
      y: 27,
    };
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    const next = result.current.snapLayout(layout);
    expect(layout).toEqual({
      x: 13,
      y: 27,
    });
    expect(next).toEqual({
      x: 10,
      y: 30,
    });

    expect(next).not.toBe(layout);
  });

  it("빈 layout을 처리한다", () => {
    const { result } = renderHook(() =>
      useSnapLayout({
        snapEnabled: true,
        gridSize: 10,
      }),
    );
    expect(result.current.snapLayout({})).toEqual({});
  });

  it("gridSize가 변경되면 새로운 크기로 스냅한다", () => {
    const { result, rerender } = renderHook(
      ({ gridSize }) =>
        useSnapLayout({
          snapEnabled: true,
          gridSize,
        }),
      {
        initialProps: {
          gridSize: 10,
        },
      },
    );
    expect(
      result.current.snapLayout({
        x: 13,
      }),
    ).toEqual({
      x: 10,
    });
    rerender({
      gridSize: 20,
    });
    expect(
      result.current.snapLayout({
        x: 13,
      }),
    ).toEqual({
      x: 20,
    });
  });

  it("snapEnabled가 변경되면 즉시 반영한다", () => {
    const { result, rerender } = renderHook(
      ({ snapEnabled }) =>
        useSnapLayout({
          snapEnabled,
          gridSize: 10,
        }),
      {
        initialProps: {
          snapEnabled: false,
        },
      },
    );
    const layout = {
      x: 13,
    };
    expect(result.current.snapLayout(layout)).toBe(layout);
    rerender({
      snapEnabled: true,
    });
    expect(result.current.snapLayout(layout)).toEqual({
      x: 10,
    });
  });
});
