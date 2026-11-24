import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import "@testing-library/jest-dom/vitest";

vi.unmock("./EditWidthFields");
vi.unmock("./CSSSizeInput");
vi.unmock("./ApplyButton");

import type { ComponentLayout } from "../../../../types/types";
import EditWidthFields from "./EditWidthFields";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const DIRTY_LABEL = "저장되지 않은 변경사항";

function setup(
  layout: Partial<ComponentLayout> = {},
  saved: Partial<ComponentLayout> = layout,
) {
  const editLayout: ComponentLayout = {
    x: 0,
    y: 0,
    widthMode: "auto",
    ...layout,
  };

  const savedLayout: ComponentLayout = {
    x: 0,
    y: 0,
    widthMode: "auto",
    ...saved,
  };

  const setEditLayout = vi.fn<Dispatch<SetStateAction<ComponentLayout>>>();

  const onLayoutChange = vi.fn<(layout: Partial<ComponentLayout>) => void>();

  render(
    <EditWidthFields
      editLayout={editLayout}
      savedLayout={savedLayout}
      setEditLayout={setEditLayout}
      onLayoutChange={onLayoutChange}
    />,
  );

  return {
    editLayout,
    savedLayout,
    setEditLayout,
    onLayoutChange,
  };
}

function getModeSelect() {
  return screen.getAllByRole("combobox")[0];
}

function getUnitSelect() {
  return screen.getAllByRole("combobox")[1];
}

function getInput() {
  return screen.getByRole("textbox");
}

function getApplyButton() {
  return screen.getByRole("button", {
    name: "적용",
  });
}

function getDirtyIndicator() {
  return screen.queryByLabelText(DIRTY_LABEL);
}

function changeMode(mode: string) {
  fireEvent.change(getModeSelect(), {
    target: { value: mode },
  });
}

function changeUnit(unit: string) {
  fireEvent.change(getUnitSelect(), {
    target: { value: unit },
  });
}

function changeInput(value: string) {
  fireEvent.change(getInput(), {
    target: { value },
  });
}

function apply() {
  fireEvent.click(getApplyButton());
}

describe("EditWidthFields", () => {
  describe("초기 렌더링", () => {
    it("Width 라벨을 표시한다", () => {
      setup();

      expect(screen.getByText("Width")).toBeInTheDocument();
    });

    it("기본 Width Mode는 auto이다", () => {
      setup();

      expect(getModeSelect()).toHaveValue("auto");
      expect(getInput()).toHaveValue("auto");
    });

    it("Fixed 모드에서 저장된 너비와 단위를 표시한다", () => {
      setup({
        widthMode: "fixed",
        width: 500,
        widthUnit: "rem",
      });

      expect(getModeSelect()).toHaveValue("fixed");
      expect(getInput()).toHaveValue("500");
      expect(getUnitSelect()).toHaveValue("rem");
    });

    it("단위가 없으면 px를 사용한다", () => {
      setup({
        widthMode: "fixed",
        width: 300,
      });

      expect(getUnitSelect()).toHaveValue("px");
    });

    it("초기값이 저장된 값과 같으면 점을 표시하지 않는다", () => {
      setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("저장된 너비와 현재 너비가 다르면 점을 표시한다", () => {
      setup(
        {
          widthMode: "fixed",
          width: 500,
          widthUnit: "px",
        },
        {
          widthMode: "fixed",
          width: 300,
          widthUnit: "px",
        },
      );

      expect(getDirtyIndicator()).toBeInTheDocument();
    });

    it("숫자가 같아도 단위가 다르면 점을 표시한다", () => {
      setup(
        {
          widthMode: "fixed",
          width: 100,
          widthUnit: "%",
        },
        {
          widthMode: "fixed",
          width: 100,
          widthUnit: "px",
        },
      );

      expect(getDirtyIndicator()).toBeInTheDocument();
    });

    it("변경사항이 없으면 Apply 버튼이 비활성화된다", () => {
      setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      expect(getApplyButton()).toBeDisabled();
    });
  });

  describe("Width Mode 변경", () => {
    it("Fixed 선택 시 기본 너비는 300px이다", () => {
      const { onLayoutChange, setEditLayout } = setup();

      changeMode("fixed");

      expect(getInput()).toHaveValue("300");
      expect(getUnitSelect()).toHaveValue("px");

      expect(getDirtyIndicator()).toBeInTheDocument();

      // Apply 전에는 실제 레이아웃을 변경하지 않는다.
      expect(onLayoutChange).not.toHaveBeenCalled();
      expect(setEditLayout).not.toHaveBeenCalled();

      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      expect(onLayoutChange).toHaveBeenCalledTimes(1);
      expect(setEditLayout).toHaveBeenCalledTimes(1);
    });

    it.each(["auto", "fill", "min-content", "max-content", "fit-content"])(
      "%s 모드를 적용할 수 있다",
      (mode) => {
        const { onLayoutChange } = setup({
          widthMode: "fixed",
          width: 300,
          widthUnit: "px",
        });

        changeMode(mode);

        expect(getModeSelect()).toHaveValue(mode);
        expect(getInput()).toHaveValue(mode);

        expect(getDirtyIndicator()).toBeInTheDocument();

        expect(onLayoutChange).not.toHaveBeenCalled();

        apply();

        expect(onLayoutChange).toHaveBeenCalledWith({
          widthMode: mode,
          width: 300,
          widthUnit: "px",
        });
      },
    );

    it("Fixed 모드에서만 Unit Select를 표시한다", () => {
      setup();

      expect(screen.getAllByRole("combobox")).toHaveLength(1);

      changeMode("fixed");

      expect(screen.getAllByRole("combobox")).toHaveLength(2);

      changeMode("fill");

      expect(screen.getAllByRole("combobox")).toHaveLength(1);
    });
  });

  describe("Width 숫자 입력", () => {
    it("숫자를 변경해도 Apply 전에는 반영하지 않는다", () => {
      const { onLayoutChange, setEditLayout } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput("500");

      expect(getInput()).toHaveValue("500");

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(onLayoutChange).not.toHaveBeenCalled();
      expect(setEditLayout).not.toHaveBeenCalled();
    });

    it("Apply 클릭 시 변경된 너비를 반영한다", () => {
      const { onLayoutChange, setEditLayout } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput("500");
      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 500,
        widthUnit: "px",
      });

      expect(setEditLayout).toHaveBeenCalledTimes(1);
      expect(onLayoutChange).toHaveBeenCalledTimes(1);
    });

    it.each([
      ["300px", 300, "px"],
      ["50%", 50, "%"],
      ["20rem", 20, "rem"],
      ["2.5em", 2.5, "em"],
      ["100vw", 100, "vw"],
      ["80dvw", 80, "dvw"],
      ["100svw", 100, "svw"],
      ["100lvw", 100, "lvw"],
      ["30cqw", 30, "cqw"],
      ["50vmin", 50, "vmin"],
      ["50vmax", 50, "vmax"],
      ["10cm", 10, "cm"],
      ["10mm", 10, "mm"],
      ["10Q", 10, "Q"],
      ["0px", 0, "px"],
      [".5rem", 0.5, "rem"],
      [" 300px ", 300, "px"],
    ])("%s 직접 입력을 처리한다", (input, expectedValue, expectedUnit) => {
      const { onLayoutChange } = setup();

      changeInput(input);

      expect(onLayoutChange).not.toHaveBeenCalled();

      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: expectedValue,
        widthUnit: expectedUnit,
      });
    });

    it("숫자만 입력하면 기존 단위를 유지한다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 10,
        widthUnit: "rem",
      });

      changeInput("20");
      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 20,
        widthUnit: "rem",
      });
    });

    it("0은 기본값으로 변경하지 않는다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput("0");
      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 0,
        widthUnit: "px",
      });
    });
  });

  describe("CSS 키워드 직접 입력", () => {
    it.each(["auto", "fill", "min-content", "max-content", "fit-content"])(
      "%s 직접 입력을 처리한다",
      (mode) => {
        const { onLayoutChange } = setup({
          widthMode: "fixed",
          width: 300,
          widthUnit: "px",
        });

        changeInput(mode);

        expect(onLayoutChange).not.toHaveBeenCalled();

        apply();

        expect(onLayoutChange).toHaveBeenCalledWith({
          widthMode: mode,
          width: 300,
          widthUnit: "px",
        });
      },
    );

    it("대문자 AUTO도 처리한다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
      });

      changeInput("AUTO");
      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "auto",
        width: 300,
        widthUnit: "px",
      });
    });
  });

  describe("CSS Unit 변경", () => {
    it.each([
      "%",
      "rem",
      "em",
      "vw",
      "dvw",
      "svw",
      "lvw",
      "cqw",
      "cm",
      "mm",
      "Q",
    ])("%s 단위로 변경할 수 있다", (unit) => {
      const { onLayoutChange, setEditLayout } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeUnit(unit);

      expect(getUnitSelect()).toHaveValue(unit);
      expect(getInput()).toHaveValue("300");

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(onLayoutChange).not.toHaveBeenCalled();
      expect(setEditLayout).not.toHaveBeenCalled();

      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 300,
        widthUnit: unit,
      });
    });

    it("단위를 변경해도 입력 중인 숫자를 유지한다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput("500");
      changeUnit("rem");

      expect(getInput()).toHaveValue("500");
      expect(getUnitSelect()).toHaveValue("rem");

      expect(onLayoutChange).not.toHaveBeenCalled();

      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 500,
        widthUnit: "rem",
      });
    });

    it("직접 입력한 단위 이후 Select 단위를 변경할 수 있다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput("50%");
      changeUnit("vw");

      expect(getInput()).toHaveValue("50");
      expect(getUnitSelect()).toHaveValue("vw");

      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 50,
        widthUnit: "vw",
      });
    });

    it("여러 단위를 선택해도 Apply 시 한 번만 반영한다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeUnit("%");
      changeUnit("rem");
      changeUnit("vw");

      expect(onLayoutChange).not.toHaveBeenCalled();

      apply();

      expect(onLayoutChange).toHaveBeenCalledTimes(1);

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 300,
        widthUnit: "vw",
      });
    });
  });

  describe("잘못된 입력값 검증", () => {
    it.each([
      "",
      "abc",
      "-100px",
      "100xyz",
      "10fr",
      "NaN",
      "Infinity",
      "100..5px",
      "fixed",
    ])("%s 입력은 적용하지 않는다", (input) => {
      const { onLayoutChange, setEditLayout } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput(input);

      expect(getInput()).toHaveClass("is-invalid");

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(getApplyButton()).toBeDisabled();

      apply();

      expect(onLayoutChange).not.toHaveBeenCalled();
      expect(setEditLayout).not.toHaveBeenCalled();

      expect(getDirtyIndicator()).toBeInTheDocument();
    });

    it.each([undefined, NaN, Infinity, -100])(
      "유효하지 않은 기존 너비 %s는 300px로 처리한다",
      (width) => {
        const { onLayoutChange } = setup({
          widthMode: "auto",
          width,
        });

        changeMode("fixed");

        expect(getInput()).toHaveValue("300");

        apply();

        expect(onLayoutChange).toHaveBeenCalledWith({
          widthMode: "fixed",
          width: 300,
          widthUnit: "px",
        });
      },
    );
  });

  describe("키보드 이벤트", () => {
    it("Enter 입력 시 변경사항을 적용한다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput("600");

      fireEvent.keyDown(getInput(), {
        key: "Enter",
      });

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 600,
        widthUnit: "px",
      });
    });

    it("잘못된 값에서 Enter를 눌러도 적용하지 않는다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput("abc");

      fireEvent.keyDown(getInput(), {
        key: "Enter",
      });

      expect(onLayoutChange).not.toHaveBeenCalled();

      expect(getDirtyIndicator()).toBeInTheDocument();
    });

    it("Escape 입력 시 숫자 변경을 취소한다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeInput("600");

      expect(getDirtyIndicator()).toBeInTheDocument();

      fireEvent.keyDown(getInput(), {
        key: "Escape",
      });

      expect(getInput()).toHaveValue("300");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(onLayoutChange).not.toHaveBeenCalled();
    });

    it("Escape 입력 시 단위 변경도 취소한다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeUnit("rem");

      fireEvent.keyDown(getInput(), {
        key: "Escape",
      });

      expect(getUnitSelect()).toHaveValue("px");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(onLayoutChange).not.toHaveBeenCalled();
    });

    it("Escape 입력 시 Mode 변경도 취소한다", () => {
      const { onLayoutChange } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      });

      changeMode("fill");

      fireEvent.keyDown(getInput(), {
        key: "Escape",
      });

      expect(getModeSelect()).toHaveValue("fixed");
      expect(getInput()).toHaveValue("300");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(onLayoutChange).not.toHaveBeenCalled();
    });
  });

  describe("ComponentLayout 업데이트", () => {
    it("기존 레이아웃 속성을 유지하면서 Width만 변경한다", () => {
      const { editLayout, setEditLayout, onLayoutChange } = setup({
        x: 20,
        y: 30,
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
        heightMode: "fixed",
        height: 100,
        heightUnit: "vh",
      });

      changeInput("50vw");
      apply();

      expect(setEditLayout).toHaveBeenCalledWith(expect.any(Function));

      const updater = setEditLayout.mock.calls[0][0];

      if (typeof updater !== "function") {
        throw new Error("setEditLayout은 함수형 업데이트를 사용해야 합니다.");
      }

      const updatedLayout = updater(editLayout);

      expect(updatedLayout).toEqual({
        ...editLayout,
        widthMode: "fixed",
        width: 50,
        widthUnit: "vw",
      });

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 50,
        widthUnit: "vw",
      });
    });

    it("Width 변경 시 Height 속성을 변경하지 않는다", () => {
      const { editLayout, setEditLayout } = setup({
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
        heightMode: "fixed",
        height: 200,
        heightUnit: "rem",
      });

      changeInput("500px");
      apply();

      const updater = setEditLayout.mock.calls[0][0];

      if (typeof updater !== "function") {
        throw new Error("함수형 업데이트가 필요합니다.");
      }

      const updatedLayout = updater(editLayout);

      expect(updatedLayout.heightMode).toBe("fixed");
      expect(updatedLayout.height).toBe(200);
      expect(updatedLayout.heightUnit).toBe("rem");
    });
  });

  describe("Dirty Indicator", () => {
    function TestWrapper() {
      const initialLayout: ComponentLayout = {
        x: 0,
        y: 0,
        widthMode: "fixed",
        width: 300,
        widthUnit: "px",
      };

      const [editLayout, setEditLayout] =
        useState<ComponentLayout>(initialLayout);

      const [savedLayout, setSavedLayout] =
        useState<ComponentLayout>(initialLayout);

      return (
        <EditWidthFields
          editLayout={editLayout}
          savedLayout={savedLayout}
          setEditLayout={setEditLayout}
          onLayoutChange={(layout) => {
            setSavedLayout((prev) => ({
              ...prev,
              ...layout,
            }));
          }}
        />
      );
    }

    it("너비를 변경하면 점이 표시되고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(getApplyButton()).toBeDisabled();

      changeInput("500");

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(getApplyButton()).toBeEnabled();

      apply();

      expect(getInput()).toHaveValue("500");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(getApplyButton()).toBeDisabled();
    });

    it("단위를 변경하면 점이 표시되고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      changeUnit("vw");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getUnitSelect()).toHaveValue("vw");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(getApplyButton()).toBeDisabled();
    });

    it("Mode를 변경하면 점이 표시되고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      changeMode("fill");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getModeSelect()).toHaveValue("fill");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(getApplyButton()).toBeDisabled();
    });

    it("숫자를 원래 값으로 되돌리면 점이 사라진다", () => {
      render(<TestWrapper />);

      changeInput("500");

      expect(getDirtyIndicator()).toBeInTheDocument();

      changeInput("300");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(getApplyButton()).toBeDisabled();
    });

    it("단위를 원래 값으로 되돌리면 점이 사라진다", () => {
      render(<TestWrapper />);

      changeUnit("rem");

      expect(getDirtyIndicator()).toBeInTheDocument();

      changeUnit("px");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("Mode를 원래 값으로 되돌리면 점이 사라진다", () => {
      render(<TestWrapper />);

      changeMode("fill");

      expect(getDirtyIndicator()).toBeInTheDocument();

      changeMode("fixed");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("숫자와 단위를 동시에 변경하고 적용할 수 있다", () => {
      render(<TestWrapper />);

      changeInput("50");
      changeUnit("%");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getInput()).toHaveValue("50");
      expect(getUnitSelect()).toHaveValue("%");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("여러 번 수정하고 적용해도 정상적으로 동작한다", () => {
      render(<TestWrapper />);

      changeInput("500");
      apply();

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      changeInput("50");
      changeUnit("vw");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getInput()).toHaveValue("50");
      expect(getUnitSelect()).toHaveValue("vw");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      changeMode("auto");
      apply();

      expect(getModeSelect()).toHaveValue("auto");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("잘못된 입력을 정상적인 값으로 수정하면 적용할 수 있다", () => {
      render(<TestWrapper />);

      changeInput("abc");

      expect(getApplyButton()).toBeDisabled();

      expect(getDirtyIndicator()).toBeInTheDocument();

      changeInput("500");

      expect(getApplyButton()).toBeEnabled();

      apply();

      expect(getInput()).toHaveValue("500");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });
  });
});
