import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import type { ComponentLayout } from "../../../../types/types";

import EditHeightFields from "./EditHeightFields";

afterEach(() => {
  cleanup();
});

function setup(layout: Partial<ComponentLayout> = {}, heightApplied = false) {
  const editLayout: ComponentLayout = {
    x: 0,
    y: 0,
    heightMode: "auto",
    ...layout,
  };

  const setEditLayout = vi.fn();
  const onLayoutChange = vi.fn();
  const hideResizeMessage = vi.fn();
  const setHeightApplied = vi.fn();

  render(
    <EditHeightFields
      editLayout={editLayout}
      setEditLayout={setEditLayout}
      onLayoutChange={onLayoutChange}
      hideResizeMessage={hideResizeMessage}
      heightApplied={heightApplied}
      setHeightApplied={setHeightApplied}
    />,
  );

  return {
    setEditLayout,
    onLayoutChange,
    hideResizeMessage,
    setHeightApplied,
  };
}

function inputSize(value: string) {
  const input = screen.getByRole("textbox");

  fireEvent.change(input, {
    target: { value },
  });

  fireEvent.blur(input);
}

describe("EditHeightFields", () => {
  it("기본 Height 모드는 auto이다", () => {
    setup();

    expect(screen.getByRole("combobox")).toHaveValue("auto");

    expect(screen.getByRole("textbox")).toHaveValue("auto");
  });

  it("Fixed 선택 시 기본 높이는 100px이다", () => {
    const { onLayoutChange, hideResizeMessage, setHeightApplied } = setup();

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "fixed" },
    });

    expect(hideResizeMessage).toHaveBeenCalled();

    expect(onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fixed",
      height: 100,
      heightUnit: "px",
    });

    expect(setHeightApplied).toHaveBeenCalledWith(true);
  });

  it("Fill 모드로 변경할 수 있다", () => {
    const { onLayoutChange, setHeightApplied } = setup();

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "fill" },
    });

    expect(onLayoutChange).toHaveBeenCalledWith(
      expect.objectContaining({
        heightMode: "fill",
      }),
    );

    expect(setHeightApplied).toHaveBeenCalledWith(false);
  });

  it("Fixed 높이를 숫자로 변경할 수 있다", () => {
    const { onLayoutChange } = setup({
      heightMode: "fixed",
      height: 100,
      heightUnit: "px",
    });

    inputSize("250");

    expect(onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fixed",
      height: 250,
      heightUnit: "px",
    });
  });

  it("단위 Select를 px에서 vh로 변경할 수 있다", () => {
    const { onLayoutChange, setHeightApplied } = setup({
      heightMode: "fixed",
      height: 100,
      heightUnit: "px",
    });

    const [, unitSelect] = screen.getAllByRole("combobox");

    fireEvent.change(unitSelect, {
      target: { value: "vh" },
    });

    expect(onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fixed",
      height: 100,
      heightUnit: "vh",
    });

    expect(setHeightApplied).toHaveBeenCalledWith(false);
  });

  it.each([
    ["200px", 200, "px"],
    ["50%", 50, "%"],
    ["20rem", 20, "rem"],
    ["100vh", 100, "vh"],
    ["2.5em", 2.5, "em"],
    ["100dvh", 100, "dvh"],
    ["100svh", 100, "svh"],
    ["100lvh", 100, "lvh"],
    ["30cqh", 30, "cqh"],
    ["0px", 0, "px"],
  ])("%s 직접 입력을 처리한다", (input, height, heightUnit) => {
    const { onLayoutChange } = setup();

    inputSize(input);

    expect(onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fixed",
      height,
      heightUnit,
    });
  });

  it.each(["auto", "fill", "min-content", "max-content", "fit-content"])(
    "%s 모드를 직접 입력할 수 있다",
    (mode) => {
      const { onLayoutChange, setHeightApplied } = setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      inputSize(mode);

      expect(onLayoutChange).toHaveBeenCalledWith(
        expect.objectContaining({
          heightMode: mode,
        }),
      );

      expect(setHeightApplied).toHaveBeenCalledWith(false);
    },
  );

  it.each(["min-content", "max-content", "fit-content"])(
    "%s 모드를 Select에서 선택할 수 있다",
    (mode) => {
      const { onLayoutChange } = setup();

      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: mode },
      });

      expect(onLayoutChange).toHaveBeenCalledWith(
        expect.objectContaining({
          heightMode: mode,
        }),
      );
    },
  );

  it.each(["abc", "-100px", "100xyz", "10fr", ""])(
    "잘못된 높이 입력 %s는 적용하지 않는다",
    (input) => {
      const { onLayoutChange } = setup();

      inputSize(input);

      expect(onLayoutChange).not.toHaveBeenCalled();
    },
  );

  it("기존 heightUnit이 없는 데이터는 px로 처리한다", () => {
    setup({
      heightMode: "fixed",
      height: 100,
    });

    const [, unitSelect] = screen.getAllByRole("combobox");

    expect(unitSelect).toHaveValue("px");

    expect(screen.getByRole("textbox")).toHaveValue("100");
  });

  it("setEditLayout으로 기존 레이아웃을 유지하면서 높이를 변경한다", () => {
    const { setEditLayout } = setup();

    inputSize("50vh");

    expect(setEditLayout).toHaveBeenCalledTimes(1);

    const updater = setEditLayout.mock.calls[0][0];

    const previous: ComponentLayout = {
      x: 10,
      y: 20,
      width: 300,
      widthMode: "fixed",
      height: 100,
      heightMode: "fixed",
    };

    expect(updater(previous)).toEqual({
      ...previous,
      heightMode: "fixed",
      height: 50,
      heightUnit: "vh",
    });
  });

  it("px 단위 Fixed 모드에서 리사이즈 안내를 표시한다", () => {
    setup(
      {
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      },
      true,
    );

    expect(screen.getByText(/위아래 부분 드래그해서/)).toBeInTheDocument();
  });

  it("px 이외의 단위에서는 리사이즈 안내를 표시하지 않는다", () => {
    setup(
      {
        heightMode: "fixed",
        height: 50,
        heightUnit: "vh",
      },
      true,
    );

    expect(
      screen.queryByText(/위아래 부분 드래그해서/),
    ).not.toBeInTheDocument();
  });

  it("heightApplied가 false이면 안내를 표시하지 않는다", () => {
    setup(
      {
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      },
      false,
    );

    expect(
      screen.queryByText(/위아래 부분 드래그해서/),
    ).not.toBeInTheDocument();
  });
});
