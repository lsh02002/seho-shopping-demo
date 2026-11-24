import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import type { ComponentLayout } from "../../../../types/types";

import EditWidthFields from "./EditWidthFields";

afterEach(() => {
  cleanup();
});

function setup(layout: Partial<ComponentLayout> = {}, widthApplied = false) {
  const editLayout: ComponentLayout = {
    x: 0,
    y: 0,
    widthMode: "auto",
    ...layout,
  };

  const setEditLayout = vi.fn();
  const onLayoutChange = vi.fn();
  const hideResizeMessage = vi.fn();
  const setWidthApplied = vi.fn();

  render(
    <EditWidthFields
      editLayout={editLayout}
      setEditLayout={setEditLayout}
      onLayoutChange={onLayoutChange}
      hideResizeMessage={hideResizeMessage}
      widthApplied={widthApplied}
      setWidthApplied={setWidthApplied}
    />,
  );

  return {
    setEditLayout,
    onLayoutChange,
    hideResizeMessage,
    setWidthApplied,
  };
}

function inputSize(value: string) {
  const input = screen.getByRole("textbox");

  fireEvent.change(input, {
    target: { value },
  });

  fireEvent.blur(input);
}

describe("EditWidthFields", () => {
  it("기본 Width 모드는 auto이다", () => {
    setup();

    expect(screen.getByRole("combobox")).toHaveValue("auto");

    expect(screen.getByRole("textbox")).toHaveValue("auto");
  });

  it("Fixed 선택 시 기본 너비는 300px이다", () => {
    const { onLayoutChange, hideResizeMessage, setWidthApplied } = setup();

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "fixed" },
    });

    expect(hideResizeMessage).toHaveBeenCalled();

    expect(onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fixed",
      width: 300,
      widthUnit: "px",
    });

    expect(setWidthApplied).toHaveBeenCalledWith(true);
  });

  it("Fill 모드로 변경할 수 있다", () => {
    const { onLayoutChange, setWidthApplied } = setup();

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "fill" },
    });

    expect(onLayoutChange).toHaveBeenCalledWith(
      expect.objectContaining({
        widthMode: "fill",
      }),
    );

    expect(setWidthApplied).toHaveBeenCalledWith(false);
  });

  it("Fixed 너비를 숫자로 변경할 수 있다", () => {
    const { onLayoutChange } = setup({
      widthMode: "fixed",
      width: 300,
      widthUnit: "px",
    });

    inputSize("500");

    expect(onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fixed",
      width: 500,
      widthUnit: "px",
    });
  });

  it("단위 Select를 px에서 %로 변경할 수 있다", () => {
    const { onLayoutChange, setWidthApplied } = setup({
      widthMode: "fixed",
      width: 100,
      widthUnit: "px",
    });

    const [, unitSelect] = screen.getAllByRole("combobox");

    fireEvent.change(unitSelect, {
      target: { value: "%" },
    });

    expect(onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fixed",
      width: 100,
      widthUnit: "%",
    });

    expect(setWidthApplied).toHaveBeenCalledWith(false);
  });

  it.each([
    ["300px", 300, "px"],
    ["50%", 50, "%"],
    ["20rem", 20, "rem"],
    ["100vw", 100, "vw"],
    ["2.5em", 2.5, "em"],
    ["80dvw", 80, "dvw"],
    ["30cqw", 30, "cqw"],
    ["0px", 0, "px"],
  ])("%s 직접 입력을 처리한다", (input, width, widthUnit) => {
    const { onLayoutChange } = setup();

    inputSize(input);

    expect(onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fixed",
      width,
      widthUnit,
    });
  });

  it.each(["auto", "fill", "min-content", "max-content", "fit-content"])(
    "%s 모드를 직접 입력할 수 있다",
    (mode) => {
      const { onLayoutChange, setWidthApplied } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      inputSize(mode);

      expect(onLayoutChange).toHaveBeenCalledWith(
        expect.objectContaining({
          widthMode: mode,
        }),
      );

      expect(setWidthApplied).toHaveBeenCalledWith(false);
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
          widthMode: mode,
        }),
      );
    },
  );

  it.each(["abc", "-100px", "100xyz", "10fr", ""])(
    "잘못된 너비 입력 %s는 적용하지 않는다",
    (input) => {
      const { onLayoutChange } = setup();

      inputSize(input);

      expect(onLayoutChange).not.toHaveBeenCalled();
    },
  );

  it("기존 widthUnit이 없는 데이터는 px로 처리한다", () => {
    setup({
      widthMode: "fixed",
      width: 300,
    });

    const [, unitSelect] = screen.getAllByRole("combobox");

    expect(unitSelect).toHaveValue("px");

    expect(screen.getByRole("textbox")).toHaveValue("300");
  });

  it("setEditLayout으로 기존 레이아웃을 유지하면서 너비를 변경한다", () => {
    const { setEditLayout } = setup();

    inputSize("80%");

    expect(setEditLayout).toHaveBeenCalledTimes(1);

    const updater = setEditLayout.mock.calls[0][0];

    const previous: ComponentLayout = {
      x: 10,
      y: 20,
      height: 200,
      heightMode: "fixed",
      width: 300,
      widthMode: "fixed",
    };

    expect(updater(previous)).toEqual({
      ...previous,
      widthMode: "fixed",
      width: 80,
      widthUnit: "%",
    });
  });

  it("px 단위 Fixed 모드에서 리사이즈 안내를 표시한다", () => {
    setup(
      {
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      },
      true,
    );

    expect(
      screen.getByText("지금 박스 왼쪽 오른쪽 드래그해서 너비 변경할 수 있음!"),
    ).toBeInTheDocument();
  });

  it("px 이외의 단위에서는 리사이즈 안내를 표시하지 않는다", () => {
    setup(
      {
        widthMode: "fixed",
        width: 50,
        widthUnit: "%",
      },
      true,
    );

    expect(
      screen.queryByText(
        "지금 박스 왼쪽 오른쪽 드래그해서 너비 변경할 수 있음!",
      ),
    ).not.toBeInTheDocument();
  });

  it("widthApplied가 false이면 안내를 표시하지 않는다", () => {
    setup(
      {
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      },
      false,
    );

    expect(
      screen.queryByText(
        "지금 박스 왼쪽 오른쪽 드래그해서 너비 변경할 수 있음!",
      ),
    ).not.toBeInTheDocument();
  });
});
