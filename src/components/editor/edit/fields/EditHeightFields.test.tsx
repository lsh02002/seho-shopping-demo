import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import "@testing-library/jest-dom/vitest";

vi.unmock("./EditHeightFields");
vi.unmock("./CSSSizeInput");
vi.unmock("./ApplyButton");

import type { ComponentLayout } from "../../../../types/types";
import EditHeightFields from "./EditHeightFields";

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
    heightMode: "auto",
    ...layout,
  };

  const savedLayout: ComponentLayout = {
    x: 0,
    y: 0,
    heightMode: "auto",
    ...saved,
  };

  const setEditLayout = vi.fn();
  const onLayoutChange = vi.fn();

  render(
    <EditHeightFields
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

describe("EditHeightFields", () => {
  describe("초기 렌더링", () => {
    it("Height 라벨을 표시한다", () => {
      setup();

      expect(screen.getByText("Height")).toBeInTheDocument();
    });

    it("기본 Height Mode는 auto이다", () => {
      setup();

      expect(getModeSelect()).toHaveValue("auto");
      expect(getInput()).toHaveValue("auto");
    });

    it("Fixed 모드에서 저장된 높이와 단위를 표시한다", () => {
      setup({
        heightMode: "fixed",
        height: 200,
        heightUnit: "rem",
      });

      expect(getModeSelect()).toHaveValue("fixed");
      expect(getInput()).toHaveValue("200");
      expect(getUnitSelect()).toHaveValue("rem");
    });

    it("단위가 없으면 px를 사용한다", () => {
      setup({
        heightMode: "fixed",
        height: 200,
      });

      expect(getUnitSelect()).toHaveValue("px");
    });

    it("초기값이 저장된 값과 같으면 점을 표시하지 않는다", () => {
      setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("저장된 값과 현재 값이 다르면 점을 표시한다", () => {
      setup(
        {
          heightMode: "fixed",
          height: 200,
          heightUnit: "px",
        },
        {
          heightMode: "fixed",
          height: 100,
          heightUnit: "px",
        },
      );

      expect(getDirtyIndicator()).toBeInTheDocument();
    });
  });

  describe("Height Mode 변경", () => {
    it("Fixed 선택 시 기본 높이는 100px이다", () => {
      const { onLayoutChange, setEditLayout } = setup();

      changeMode("fixed");

      expect(getInput()).toHaveValue("100");
      expect(getUnitSelect()).toHaveValue("px");

      expect(getDirtyIndicator()).toBeInTheDocument();

      // Apply 전에는 반영하지 않는다.
      expect(onLayoutChange).not.toHaveBeenCalled();
      expect(setEditLayout).not.toHaveBeenCalled();

      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      expect(onLayoutChange).toHaveBeenCalledTimes(1);
    });

    it.each(["auto", "fill", "min-content", "max-content", "fit-content"])(
      "%s 모드를 적용할 수 있다",
      (mode) => {
        const { onLayoutChange } = setup({
          heightMode: "fixed",
          height: 200,
          heightUnit: "px",
        });

        changeMode(mode);

        expect(getModeSelect()).toHaveValue(mode);
        expect(getInput()).toHaveValue(mode);

        expect(getDirtyIndicator()).toBeInTheDocument();

        expect(onLayoutChange).not.toHaveBeenCalled();

        apply();

        expect(onLayoutChange).toHaveBeenCalledWith({
          heightMode: mode,
          height: 200,
          heightUnit: "px",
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

  describe("Height 숫자 입력", () => {
    it("숫자를 변경해도 Apply 전에는 반영하지 않는다", () => {
      const { onLayoutChange, setEditLayout } = setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeInput("250");

      expect(getInput()).toHaveValue("250");

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(onLayoutChange).not.toHaveBeenCalled();
      expect(setEditLayout).not.toHaveBeenCalled();
    });

    it("Apply 클릭 시 변경된 높이를 반영한다", () => {
      const { onLayoutChange, setEditLayout } = setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeInput("250");
      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: 250,
        heightUnit: "px",
      });

      expect(setEditLayout).toHaveBeenCalledTimes(1);
      expect(onLayoutChange).toHaveBeenCalledTimes(1);
    });

    it.each([
      ["200px", 200, "px"],
      ["50%", 50, "%"],
      ["20rem", 20, "rem"],
      ["2.5em", 2.5, "em"],
      ["100vh", 100, "vh"],
      ["100dvh", 100, "dvh"],
      ["100svh", 100, "svh"],
      ["100lvh", 100, "lvh"],
      ["30cqh", 30, "cqh"],
      ["50vmin", 50, "vmin"],
      ["10cm", 10, "cm"],
      ["10mm", 10, "mm"],
      ["10Q", 10, "Q"],
      ["0px", 0, "px"],
      [".5rem", 0.5, "rem"],
      [" 200px ", 200, "px"],
    ])("%s 직접 입력을 처리한다", (input, expectedValue, expectedUnit) => {
      const { onLayoutChange } = setup();

      changeInput(input);

      expect(onLayoutChange).not.toHaveBeenCalled();

      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: expectedValue,
        heightUnit: expectedUnit,
      });
    });

    it("숫자만 입력하면 기존 단위를 유지한다", () => {
      const { onLayoutChange } = setup({
        heightMode: "fixed",
        height: 10,
        heightUnit: "rem",
      });

      changeInput("20");
      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: 20,
        heightUnit: "rem",
      });
    });
  });

  describe("CSS 키워드 직접 입력", () => {
    it.each(["auto", "fill", "min-content", "max-content", "fit-content"])(
      "%s 직접 입력을 처리한다",
      (mode) => {
        const { onLayoutChange } = setup({
          heightMode: "fixed",
          height: 200,
          heightUnit: "px",
        });

        changeInput(mode);
        apply();

        expect(onLayoutChange).toHaveBeenCalledWith({
          heightMode: mode,
          height: 200,
          heightUnit: "px",
        });
      },
    );

    it("대문자 AUTO도 처리한다", () => {
      const { onLayoutChange } = setup({
        heightMode: "fixed",
        height: 200,
      });

      changeInput("AUTO");
      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "auto",
        height: 200,
        heightUnit: "px",
      });
    });
  });

  describe("CSS Unit 변경", () => {
    it.each(["%", "rem", "em", "vh", "dvh", "svh", "lvh", "cqh", "cm", "mm"])(
      "%s 단위로 변경할 수 있다",
      (unit) => {
        const { onLayoutChange, setEditLayout } = setup({
          heightMode: "fixed",
          height: 100,
          heightUnit: "px",
        });

        changeUnit(unit);

        expect(getUnitSelect()).toHaveValue(unit);
        expect(getInput()).toHaveValue("100");

        expect(getDirtyIndicator()).toBeInTheDocument();

        expect(onLayoutChange).not.toHaveBeenCalled();
        expect(setEditLayout).not.toHaveBeenCalled();

        apply();

        expect(onLayoutChange).toHaveBeenCalledWith({
          heightMode: "fixed",
          height: 100,
          heightUnit: unit,
        });
      },
    );

    it("단위를 변경해도 입력 중인 숫자를 유지한다", () => {
      const { onLayoutChange } = setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeInput("250");
      changeUnit("rem");

      expect(getInput()).toHaveValue("250");
      expect(getUnitSelect()).toHaveValue("rem");

      apply();

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: 250,
        heightUnit: "rem",
      });
    });

    it("여러 단위를 선택해도 Apply 시 한 번만 반영한다", () => {
      const { onLayoutChange } = setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeUnit("%");
      changeUnit("rem");
      changeUnit("vh");

      expect(onLayoutChange).not.toHaveBeenCalled();

      apply();

      expect(onLayoutChange).toHaveBeenCalledTimes(1);

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: 100,
        heightUnit: "vh",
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
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeInput(input);

      expect(getInput()).toHaveClass("is-invalid");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(onLayoutChange).not.toHaveBeenCalled();
      expect(setEditLayout).not.toHaveBeenCalled();

      expect(getDirtyIndicator()).toBeInTheDocument();
    });

    it.each([undefined, NaN, Infinity, -100])(
      "유효하지 않은 기존 높이 %s는 100px로 처리한다",
      (height) => {
        const { onLayoutChange } = setup({
          heightMode: "auto",
          height,
        });

        changeMode("fixed");

        expect(getInput()).toHaveValue("100");

        apply();

        expect(onLayoutChange).toHaveBeenCalledWith({
          heightMode: "fixed",
          height: 100,
          heightUnit: "px",
        });
      },
    );
  });

  describe("키보드 이벤트", () => {
    it("Enter 입력 시 변경사항을 적용한다", () => {
      const { onLayoutChange } = setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeInput("350");

      fireEvent.keyDown(getInput(), {
        key: "Enter",
      });

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: 350,
        heightUnit: "px",
      });
    });

    it("Escape 입력 시 숫자 변경을 취소한다", () => {
      const { onLayoutChange } = setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeInput("350");

      expect(getDirtyIndicator()).toBeInTheDocument();

      fireEvent.keyDown(getInput(), {
        key: "Escape",
      });

      expect(getInput()).toHaveValue("100");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(onLayoutChange).not.toHaveBeenCalled();
    });

    it("Escape 입력 시 단위 변경도 취소한다", () => {
      const { onLayoutChange } = setup({
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeUnit("rem");

      fireEvent.keyDown(getInput(), {
        key: "Escape",
      });

      expect(getUnitSelect()).toHaveValue("px");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(onLayoutChange).not.toHaveBeenCalled();
    });
  });

  describe("ComponentLayout 업데이트", () => {
    it("기존 레이아웃 속성을 유지하면서 Height만 변경한다", () => {
      const { editLayout, setEditLayout, onLayoutChange } = setup({
        x: 20,
        y: 30,
        widthMode: "fixed",
        width: 500,
        widthUnit: "%",
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      });

      changeInput("300vh");
      apply();

      expect(setEditLayout).toHaveBeenCalledWith(expect.any(Function));

      const updater = setEditLayout.mock.calls[0][0];

      const updatedLayout = updater(editLayout);

      expect(updatedLayout).toEqual({
        ...editLayout,
        heightMode: "fixed",
        height: 300,
        heightUnit: "vh",
      });

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: 300,
        heightUnit: "vh",
      });
    });
  });

  describe("Dirty Indicator", () => {
    function TestWrapper() {
      const initialLayout: ComponentLayout = {
        x: 0,
        y: 0,
        heightMode: "fixed",
        height: 100,
        heightUnit: "px",
      };

      const [editLayout, setEditLayout] =
        useState<ComponentLayout>(initialLayout);

      const [savedLayout, setSavedLayout] =
        useState<ComponentLayout>(initialLayout);

      return (
        <EditHeightFields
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

    it("높이를 변경하면 점이 표시되고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      changeInput("200");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getInput()).toHaveValue("200");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("단위를 변경하면 점이 표시되고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      changeUnit("vh");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getUnitSelect()).toHaveValue("vh");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("Mode를 변경하면 점이 표시되고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      changeMode("fill");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getModeSelect()).toHaveValue("fill");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("숫자를 원래 값으로 되돌리면 점이 사라진다", () => {
      render(<TestWrapper />);

      changeInput("200");

      expect(getDirtyIndicator()).toBeInTheDocument();

      changeInput("100");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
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

    it("여러 번 수정하고 적용해도 정상적으로 동작한다", () => {
      render(<TestWrapper />);

      changeInput("200");
      apply();

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      changeInput("50");
      changeUnit("vh");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getInput()).toHaveValue("50");
      expect(getUnitSelect()).toHaveValue("vh");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });
  });
});
