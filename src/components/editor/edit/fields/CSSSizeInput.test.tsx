import { useState } from "react";
import type { ComponentProps } from "react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import "@testing-library/jest-dom/vitest";

import { CSS_LENGTH_UNITS } from "../../../../types/types";

import CSSSizeInput, { type CSSSizeValue } from "./CSSSizeInput";

type Props = ComponentProps<typeof CSSSizeInput>;

afterEach(() => {
  cleanup();
});

const DIRTY_LABEL = "저장되지 않은 변경사항";

function setup(overrides: Partial<Props> = {}) {
  const onChange = vi.fn<(size: CSSSizeValue) => void>();

  const props: Props = {
    label: "Width",
    mode: "auto",
    unit: "px",
    defaultValue: 300,
    savedValue: {
      mode: "auto",
      unit: "px",
    },
    onChange,
    ...overrides,
  };

  const result = render(<CSSSizeInput {...props} />);

  return {
    ...result,
    props,
    onChange,
  };
}

function setupFixed(value = 300, unit: CSSSizeValue["unit"] = "px") {
  return setup({
    mode: "fixed",
    value,
    unit,
    savedValue: {
      mode: "fixed",
      value,
      unit,
    },
  });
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
  return screen.getByRole("button");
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

function pressKey(key: string) {
  fireEvent.keyDown(getInput(), { key });
}

describe("CSSSizeInput", () => {
  describe("초기 렌더링", () => {
    it("전달받은 라벨을 표시한다", () => {
      setup({
        label: "Height",
      });

      expect(screen.getByText("Height")).toBeInTheDocument();
    });

    it("Auto 모드를 표시한다", () => {
      setup();

      expect(getModeSelect()).toHaveValue("auto");
      expect(getInput()).toHaveValue("auto");
    });

    it("Fixed 모드의 숫자와 단위를 표시한다", () => {
      setupFixed(500, "rem");

      expect(getModeSelect()).toHaveValue("fixed");
      expect(getInput()).toHaveValue("500");
      expect(getUnitSelect()).toHaveValue("rem");
    });

    it("모든 Size Mode 옵션을 표시한다", () => {
      setup();

      const options = Array.from(
        (getModeSelect() as HTMLSelectElement).options,
      ).map((option) => option.value);

      expect(options).toEqual([
        "auto",
        "fill",
        "fixed",
        "min-content",
        "max-content",
        "fit-content",
      ]);
    });

    it("모든 CSS Length Unit을 표시한다", () => {
      setupFixed();

      const options = Array.from(
        (getUnitSelect() as HTMLSelectElement).options,
      ).map((option) => option.value);

      expect(options).toEqual([...CSS_LENGTH_UNITS]);
    });

    it("Fixed 모드가 아니면 단위 Select를 숨긴다", () => {
      setup();

      expect(screen.getAllByRole("combobox")).toHaveLength(1);
    });

    it("초기값이 저장된 값과 같으면 점이 없다", () => {
      setupFixed();

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("초기값과 저장된 값이 다르면 점을 표시한다", () => {
      setup({
        mode: "fixed",
        value: 500,
        unit: "px",
        savedValue: {
          mode: "fixed",
          value: 300,
          unit: "px",
        },
      });

      expect(getDirtyIndicator()).toBeInTheDocument();
    });
  });

  describe("기본값 처리", () => {
    it.each([undefined, NaN, Infinity, -Infinity, -100])(
      "유효하지 않은 숫자 %s는 기본값으로 처리한다",
      (value) => {
        setup({
          mode: "fixed",
          value,
          defaultValue: 300,
          savedValue: {
            mode: "fixed",
            value: 300,
            unit: "px",
          },
        });

        expect(getInput()).toHaveValue("300");
      },
    );

    it.each([100, 200, 300, 500])(
      "defaultValue %s를 적용한다",
      (defaultValue) => {
        const { onChange } = setup({
          defaultValue,
        });

        changeMode("fixed");

        expect(getInput()).toHaveValue(String(defaultValue));

        expect(onChange).not.toHaveBeenCalled();

        apply();

        expect(onChange).toHaveBeenCalledWith({
          mode: "fixed",
          value: defaultValue,
          unit: "px",
        });
      },
    );

    it("0을 유효한 값으로 처리한다", () => {
      setupFixed(0);

      expect(getInput()).toHaveValue("0");
    });

    it("unit이 생략되면 px를 사용한다", () => {
      setup({
        mode: "fixed",
        value: 300,
        unit: undefined,
        savedValue: {
          mode: "fixed",
          value: 300,
        },
      });

      expect(getUnitSelect()).toHaveValue("px");
    });
  });

  describe("Size Mode 변경", () => {
    it("Fixed 선택 시 기본값과 단위를 표시한다", () => {
      const { onChange } = setup();

      changeMode("fixed");

      expect(getModeSelect()).toHaveValue("fixed");
      expect(getInput()).toHaveValue("300");
      expect(getUnitSelect()).toHaveValue("px");

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(onChange).not.toHaveBeenCalled();

      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 300,
        unit: "px",
      });
    });

    it.each(["auto", "fill", "min-content", "max-content", "fit-content"])(
      "%s 모드로 변경할 수 있다",
      (mode) => {
        const { onChange } = setupFixed();

        changeMode(mode);

        expect(getModeSelect()).toHaveValue(mode);
        expect(getInput()).toHaveValue(mode);

        expect(getDirtyIndicator()).toBeInTheDocument();

        expect(onChange).not.toHaveBeenCalled();

        apply();

        expect(onChange).toHaveBeenCalledWith({
          mode,
          value: 300,
          unit: "px",
        });
      },
    );

    it("Fixed에서 Auto로 변경하면 단위 Select를 숨긴다", () => {
      setupFixed();

      expect(screen.getAllByRole("combobox")).toHaveLength(2);

      changeMode("auto");

      expect(screen.getAllByRole("combobox")).toHaveLength(1);
    });

    it("여러 번 Mode를 변경해도 Apply 전에는 호출하지 않는다", () => {
      const { onChange } = setup();

      changeMode("fixed");
      changeMode("fill");
      changeMode("min-content");
      changeMode("max-content");

      expect(onChange).not.toHaveBeenCalled();

      apply();

      expect(onChange).toHaveBeenCalledTimes(1);

      expect(onChange).toHaveBeenCalledWith({
        mode: "max-content",
        value: 300,
        unit: "px",
      });
    });
  });

  describe("숫자 직접 입력", () => {
    it.each([
      ["100", 100],
      ["300", 300],
      ["500", 500],
      ["0", 0],
      ["1.5", 1.5],
      [".5", 0.5],
      ["0.25", 0.25],
      [" 500 ", 500],
    ])("%s 입력을 숫자 %s로 처리한다", (input, expectedValue) => {
      const { onChange } = setup();

      changeInput(input);

      expect(onChange).not.toHaveBeenCalled();

      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: expectedValue,
        unit: "px",
      });
    });

    it("숫자만 입력하면 기존 단위를 유지한다", () => {
      const { onChange } = setupFixed(10, "rem");

      changeInput("20");
      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 20,
        unit: "rem",
      });
    });

    it("숫자 입력 중에는 실제 값을 변경하지 않는다", () => {
      const { onChange } = setupFixed();

      changeInput("100");
      changeInput("200");
      changeInput("500");

      expect(getInput()).toHaveValue("500");
      expect(onChange).not.toHaveBeenCalled();

      apply();

      expect(onChange).toHaveBeenCalledTimes(1);

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 500,
        unit: "px",
      });
    });
  });

  describe("CSS 단위 직접 입력", () => {
    it.each([
      ["300px", 300, "px"],
      ["50%", 50, "%"],
      ["20rem", 20, "rem"],
      ["2.5em", 2.5, "em"],
      ["100vw", 100, "vw"],
      ["100vh", 100, "vh"],
      ["100dvw", 100, "dvw"],
      ["100dvh", 100, "dvh"],
      ["100svw", 100, "svw"],
      ["100svh", 100, "svh"],
      ["100lvw", 100, "lvw"],
      ["100lvh", 100, "lvh"],
      ["30cqw", 30, "cqw"],
      ["30cqh", 30, "cqh"],
      ["50vmin", 50, "vmin"],
      ["50vmax", 50, "vmax"],
      ["10cm", 10, "cm"],
      ["10mm", 10, "mm"],
      ["10Q", 10, "Q"],
      ["10q", 10, "Q"],
      ["10in", 10, "in"],
      ["12pt", 12, "pt"],
      ["12pc", 12, "pc"],
      ["0px", 0, "px"],
      [".5rem", 0.5, "rem"],
      ["100PX", 100, "px"],
      ["20REM", 20, "rem"],
      ["100 px", 100, "px"],
      [" 50% ", 50, "%"],
    ])("%s 입력을 처리한다", (input, expectedValue, expectedUnit) => {
      const { onChange } = setup();

      changeInput(input);

      expect(getInput()).not.toHaveClass("is-invalid");

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(onChange).not.toHaveBeenCalled();

      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: expectedValue,
        unit: expectedUnit,
      });
    });

    // CSS_LENGTH_UNITS에 단위가 추가되면
    // 자동으로 테스트 대상에도 추가된다.
    it.each([...CSS_LENGTH_UNITS])("%s 단위의 직접 입력을 지원한다", (unit) => {
      const { onChange } = setup();

      changeInput(`25${unit}`);
      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 25,
        unit,
      });
    });
  });

  describe("CSS 키워드 직접 입력", () => {
    it.each(["auto", "fill", "min-content", "max-content", "fit-content"])(
      "%s 키워드를 처리한다",
      (mode) => {
        const { onChange } = setupFixed();

        changeInput(mode);

        expect(getInput()).not.toHaveClass("is-invalid");

        expect(onChange).not.toHaveBeenCalled();

        apply();

        expect(onChange).toHaveBeenCalledWith({
          mode,
          value: 300,
          unit: "px",
        });
      },
    );

    it.each([
      ["AUTO", "auto"],
      ["FILL", "fill"],
      ["MIN-CONTENT", "min-content"],
      ["MAX-CONTENT", "max-content"],
      ["FIT-CONTENT", "fit-content"],
    ])("대문자 %s도 처리한다", (input, expectedMode) => {
      const { onChange } = setupFixed();

      changeInput(input);
      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: expectedMode,
        value: 300,
        unit: "px",
      });
    });
  });

  describe("CSS Unit Select 변경", () => {
    it.each([...CSS_LENGTH_UNITS])("%s 단위를 선택할 수 있다", (unit) => {
      // 테스트 대상과 다른 단위에서 시작
      const initialUnit = unit === "px" ? "rem" : "px";

      const { onChange } = setupFixed(300, initialUnit);

      changeUnit(unit);

      expect(getUnitSelect()).toHaveValue(unit);
      expect(getInput()).toHaveValue("300");

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(onChange).not.toHaveBeenCalled();

      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 300,
        unit,
      });
    });

    it("단위를 변경해도 입력 중인 숫자를 유지한다", () => {
      const { onChange } = setupFixed();

      changeInput("500");
      changeUnit("rem");

      expect(getInput()).toHaveValue("500");
      expect(getUnitSelect()).toHaveValue("rem");

      expect(onChange).not.toHaveBeenCalled();

      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 500,
        unit: "rem",
      });
    });

    it("직접 입력한 단위를 Select로 변경할 수 있다", () => {
      const { onChange } = setupFixed();

      changeInput("50%");
      changeUnit("vw");

      expect(getInput()).toHaveValue("50");
      expect(getUnitSelect()).toHaveValue("vw");

      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 50,
        unit: "vw",
      });
    });

    it("단위를 여러 번 변경해도 Apply 시 한 번만 호출한다", () => {
      const { onChange } = setupFixed();

      changeUnit("%");
      changeUnit("rem");
      changeUnit("vw");
      changeUnit("cqw");

      expect(onChange).not.toHaveBeenCalled();

      apply();

      expect(onChange).toHaveBeenCalledTimes(1);

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 300,
        unit: "cqw",
      });
    });
  });

  describe("잘못된 입력값 검증", () => {
    it.each([
      "",
      " ",
      "abc",
      "-100",
      "-100px",
      "100xyz",
      "10fr",
      "NaN",
      "Infinity",
      "100..5px",
      "fixed",
      "px",
      "%",
      "10px20",
      "10%%",
      "10rempx",
      "calc(100% - 20px)",
      "var(--width)",
    ])("잘못된 입력값 %s는 적용하지 않는다", (input) => {
      const { onChange } = setupFixed();

      changeInput(input);

      expect(getInput()).toHaveClass("is-invalid");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(onChange).not.toHaveBeenCalled();

      expect(getDirtyIndicator()).toBeInTheDocument();

      expect(getInput()).toHaveValue(input);
    });

    it("잘못된 값을 정상적인 값으로 수정할 수 있다", () => {
      const { onChange } = setupFixed();

      changeInput("abc");

      expect(getInput()).toHaveClass("is-invalid");

      changeInput("500px");

      expect(getInput()).not.toHaveClass("is-invalid");

      apply();

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 500,
        unit: "px",
      });
    });
  });

  describe("키보드 이벤트", () => {
    it("Enter를 누르면 변경사항을 적용한다", () => {
      const { onChange } = setupFixed();

      changeInput("500");
      pressKey("Enter");

      expect(onChange).toHaveBeenCalledWith({
        mode: "fixed",
        value: 500,
        unit: "px",
      });
    });

    it("잘못된 값에서 Enter를 누르면 적용하지 않는다", () => {
      const { onChange } = setupFixed();

      changeInput("abc");
      pressKey("Enter");

      expect(onChange).not.toHaveBeenCalled();

      expect(getInput()).toHaveClass("is-invalid");
    });

    it("Escape를 누르면 숫자 변경을 취소한다", () => {
      const { onChange } = setupFixed();

      changeInput("500");

      expect(getDirtyIndicator()).toBeInTheDocument();

      pressKey("Escape");

      expect(getInput()).toHaveValue("300");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(onChange).not.toHaveBeenCalled();
    });

    it("Escape를 누르면 단위 변경을 취소한다", () => {
      const { onChange } = setupFixed();

      changeUnit("rem");
      pressKey("Escape");

      expect(getUnitSelect()).toHaveValue("px");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(onChange).not.toHaveBeenCalled();
    });

    it("Escape를 누르면 Mode 변경을 취소한다", () => {
      const { onChange } = setupFixed();

      changeMode("fill");
      pressKey("Escape");

      expect(getModeSelect()).toHaveValue("fixed");
      expect(getInput()).toHaveValue("300");

      expect(getDirtyIndicator()).not.toBeInTheDocument();

      expect(onChange).not.toHaveBeenCalled();
    });

    it("Escape를 누르면 잘못된 입력도 초기화한다", () => {
      setupFixed();

      changeInput("abc");
      pressKey("Escape");

      expect(getInput()).toHaveValue("300");

      expect(getInput()).not.toHaveClass("is-invalid");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("다른 키를 눌러도 적용하지 않는다", () => {
      const { onChange } = setupFixed();

      changeInput("500");
      pressKey("Tab");

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("Focus 및 Blur", () => {
    it("Focus 시 입력값 전체를 선택한다", () => {
      setupFixed();

      const input = getInput() as HTMLInputElement;

      const selectSpy = vi.spyOn(input, "select");

      fireEvent.focus(input);

      expect(selectSpy).toHaveBeenCalledTimes(1);

      selectSpy.mockRestore();
    });

    it("Blur만으로는 변경사항을 적용하지 않는다", () => {
      const { onChange } = setupFixed();

      changeInput("500");

      fireEvent.blur(getInput());

      expect(getInput()).toHaveValue("500");

      expect(onChange).not.toHaveBeenCalled();

      expect(getDirtyIndicator()).toBeInTheDocument();
    });
  });

  describe("Props 변경", () => {
    it("외부에서 값이 변경되면 새로운 값을 표시한다", () => {
      const { rerender, props } = setupFixed();

      rerender(
        <CSSSizeInput
          {...props}
          value={500}
          savedValue={{
            mode: "fixed",
            value: 500,
            unit: "px",
          }}
        />,
      );

      expect(getInput()).toHaveValue("500");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("외부에서 단위가 변경되면 새로운 단위를 표시한다", () => {
      const { rerender, props } = setupFixed();

      rerender(
        <CSSSizeInput
          {...props}
          unit="rem"
          savedValue={{
            mode: "fixed",
            value: 300,
            unit: "rem",
          }}
        />,
      );

      expect(getUnitSelect()).toHaveValue("rem");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("외부에서 Mode가 변경되면 새로운 Mode를 표시한다", () => {
      const { rerender, props } = setupFixed();

      rerender(
        <CSSSizeInput
          {...props}
          mode="fill"
          savedValue={{
            mode: "fill",
            value: 300,
            unit: "px",
          }}
        />,
      );

      expect(getModeSelect()).toHaveValue("fill");
      expect(getInput()).toHaveValue("fill");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });
  });

  describe("Dirty Indicator", () => {
    type WrapperProps = {
      initialValue?: CSSSizeValue;
    };

    function TestWrapper({
      initialValue = {
        mode: "fixed",
        value: 300,
        unit: "px",
      },
    }: WrapperProps) {
      const [saved, setSaved] = useState<CSSSizeValue>(initialValue);

      return (
        <CSSSizeInput
          label="Width"
          mode={saved.mode}
          value={saved.value}
          unit={saved.unit}
          defaultValue={300}
          savedValue={saved}
          onChange={setSaved}
        />
      );
    }

    it("초기에는 점을 표시하지 않는다", () => {
      render(<TestWrapper />);

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("숫자 변경 시 점이 생기고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      changeInput("500");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getInput()).toHaveValue("500");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("단위 변경 시 점이 생기고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      changeUnit("rem");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getUnitSelect()).toHaveValue("rem");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("Mode 변경 시 점이 생기고 Apply 후 사라진다", () => {
      render(<TestWrapper />);

      changeMode("fill");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getModeSelect()).toHaveValue("fill");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("숫자를 원래 값으로 되돌리면 점이 사라진다", () => {
      render(<TestWrapper />);

      changeInput("500");

      expect(getDirtyIndicator()).toBeInTheDocument();

      changeInput("300");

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

    it("동일한 CSS 값은 변경사항으로 처리하지 않는다", () => {
      render(<TestWrapper />);

      changeInput("300px");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });

    it("잘못된 값을 입력하면 점을 표시한다", () => {
      render(<TestWrapper />);

      changeInput("abc");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getDirtyIndicator()).toBeInTheDocument();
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

    it("Auto에서 Fixed로 변경하고 적용할 수 있다", () => {
      render(
        <TestWrapper
          initialValue={{
            mode: "auto",
          }}
        />,
      );

      changeMode("fixed");

      expect(getInput()).toHaveValue("300");

      expect(getDirtyIndicator()).toBeInTheDocument();

      apply();

      expect(getModeSelect()).toHaveValue("fixed");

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

      changeMode("fill");
      apply();

      expect(getModeSelect()).toHaveValue("fill");

      expect(getDirtyIndicator()).not.toBeInTheDocument();
    });
  });
});
