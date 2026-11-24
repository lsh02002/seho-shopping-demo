import type {
  ComponentProps,
  CSSProperties,
  Dispatch,
  SetStateAction,
} from "react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import "@testing-library/jest-dom/vitest";

import type { ComponentLayout } from "../../../../types/types";

import EditStyleTab from "./EditStyleTab";

type Props = ComponentProps<typeof EditStyleTab>;

type LayoutFieldProps = {
  editLayout: ComponentLayout;
  savedLayout: ComponentLayout;
  setEditLayout: Dispatch<SetStateAction<ComponentLayout>>;
  onLayoutChange: (layout: Partial<ComponentLayout>) => void;
};

type ColorFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onApply: () => void;
};

type TextFieldProps = {
  label: string;
  value: string;
  savedValue?: string;
  placeholder?: string;
  colClassName?: string;
  onChange: (value: string) => void;
  onApply: () => void;
};

type SelectFieldProps = {
  label: string;
  value: string;
  colClassName?: string;
  options: {
    value: string;
    label: string;
  }[];
  onApply: (value: string) => void;
};

// ========================================
// Mock: EditWidthFields
// ========================================

vi.mock("../fields/EditWidthFields", () => ({
  default: ({
    editLayout,
    savedLayout,
    setEditLayout,
    onLayoutChange,
  }: LayoutFieldProps) => (
    <div data-testid="width-fields">
      <span data-testid="edit-width">{editLayout.width}</span>

      <span data-testid="edit-width-mode">{editLayout.widthMode}</span>

      <span data-testid="edit-width-unit">{editLayout.widthUnit}</span>

      <span data-testid="saved-width">{savedLayout.width}</span>

      <span data-testid="saved-width-mode">{savedLayout.widthMode}</span>

      <span data-testid="saved-width-unit">{savedLayout.widthUnit}</span>

      <button
        type="button"
        onClick={() => {
          const nextLayout: Partial<ComponentLayout> = {
            widthMode: "fixed",
            width: 500,
            widthUnit: "px",
          };

          setEditLayout((prev) => ({
            ...prev,
            ...nextLayout,
          }));

          onLayoutChange(nextLayout);
        }}
      >
        apply-width
      </button>
    </div>
  ),
}));

// ========================================
// Mock: EditHeightFields
// ========================================

vi.mock("../fields/EditHeightFields", () => ({
  default: ({
    editLayout,
    savedLayout,
    setEditLayout,
    onLayoutChange,
  }: LayoutFieldProps) => (
    <div data-testid="height-fields">
      <span data-testid="edit-height">{editLayout.height}</span>

      <span data-testid="edit-height-mode">{editLayout.heightMode}</span>

      <span data-testid="edit-height-unit">{editLayout.heightUnit}</span>

      <span data-testid="saved-height">{savedLayout.height}</span>

      <span data-testid="saved-height-mode">{savedLayout.heightMode}</span>

      <span data-testid="saved-height-unit">{savedLayout.heightUnit}</span>

      <button
        type="button"
        onClick={() => {
          const nextLayout: Partial<ComponentLayout> = {
            heightMode: "fixed",
            height: 200,
            heightUnit: "px",
          };

          setEditLayout((prev) => ({
            ...prev,
            ...nextLayout,
          }));

          onLayoutChange(nextLayout);
        }}
      >
        apply-height
      </button>
    </div>
  ),
}));

// ========================================
// Mock: EditColorStyleFields
// ========================================

vi.mock("../fields/EditColorStyleFields", () => ({
  default: ({ label, value, onChange, onApply }: ColorFieldProps) => (
    <div data-testid={`color-field-${label}`}>
      <label>{label}</label>

      <input
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />

      <button type="button" onClick={onApply}>
        apply-{label}
      </button>
    </div>
  ),
}));

// ========================================
// Mock: EditTextStyleFields
// ========================================

vi.mock("../fields/EditTextStyleFields", () => ({
  default: ({
    label,
    value,
    savedValue,
    placeholder,
    colClassName,
    onChange,
    onApply,
  }: TextFieldProps) => (
    <div data-testid={`text-field-${label}`} className={colClassName}>
      <label>{label}</label>

      <input
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />

      <span data-testid={`saved-${label}`}>{savedValue}</span>

      <button type="button" onClick={onApply}>
        apply-{label}
      </button>
    </div>
  ),
}));

// ========================================
// Mock: EditSelectStyleFields
// ========================================

vi.mock("../fields/EditSelectStyleFields", () => ({
  default: ({
    label,
    value,
    options,
    colClassName,
    onApply,
  }: SelectFieldProps) => (
    <div data-testid={`select-field-${label}`} className={colClassName}>
      <label>{label}</label>

      <select
        aria-label={label}
        value={value}
        onChange={(event) => onApply(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// ========================================
// Test Helpers
// ========================================

function createProps() {
  return {
    editStyle: {} as CSSProperties,

    setEditStyle: vi.fn<Dispatch<SetStateAction<CSSProperties>>>(),

    editContentStyle: {} as CSSProperties,

    setEditContentStyle: vi.fn<Dispatch<SetStateAction<CSSProperties>>>(),

    savedStyle: {} as CSSProperties,

    savedContentStyle: {} as CSSProperties,

    editLayout: {
      x: 0,
      y: 0,
    } as ComponentLayout,

    savedLayout: {
      x: 0,
      y: 0,
    } as ComponentLayout,

    setEditLayout: vi.fn<Dispatch<SetStateAction<ComponentLayout>>>(),

    onLayoutChange: vi.fn<Props["onLayoutChange"]>(),

    isParentComponent: false,

    onApply: vi.fn<Props["onApply"]>(),
  };
}

function setup(overrides: Partial<Props> = {}) {
  const mocks = createProps();

  const props: Props = {
    ...mocks,
    ...overrides,
  };

  const result = render(<EditStyleTab {...props} />);

  return {
    ...result,
    ...mocks,
    props,
  };
}

function changeField(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), {
    target: { value },
  });
}

function applyField(label: string) {
  fireEvent.click(
    screen.getByRole("button", {
      name: `apply-${label}`,
    }),
  );
}

function resolveUpdate<T>(updater: SetStateAction<T>, previous: T): T {
  if (typeof updater === "function") {
    return (updater as (previous: T) => T)(previous);
  }

  return updater;
}

function getSelectOptions(label: string) {
  const select = screen.getByLabelText(label) as HTMLSelectElement;

  return Array.from(select.options).map((option) => option.value);
}

// ========================================
// Tests
// ========================================

describe("EditStyleTab", () => {
  // ========================================
  // 초기 렌더링
  // ========================================

  describe("초기 렌더링", () => {
    it("모든 스타일 필드를 렌더링한다", () => {
      setup();

      const labels = [
        "배경색",
        "글자색",
        "Margin",
        "Padding",
        "Border",
        "Border Radius",
        "Font Size",
        "Text Align",
        "배경 이미지",
        "배경 크기",
        "배경 위치",
        "배경 반복",
      ];

      labels.forEach((label) => {
        expect(screen.getByLabelText(label)).toBeInTheDocument();
      });

      expect(screen.getByTestId("width-fields")).toBeInTheDocument();

      expect(screen.getByTestId("height-fields")).toBeInTheDocument();
    });

    it("기본 배경색은 #ffffff이다", () => {
      setup();

      expect(screen.getByLabelText("배경색")).toHaveValue("#ffffff");
    });

    it("기본 글자색은 #000000이다", () => {
      setup();

      expect(screen.getByLabelText("글자색")).toHaveValue("#000000");
    });

    it("기본 배경 크기는 cover이다", () => {
      setup();

      expect(screen.getByLabelText("배경 크기")).toHaveValue("cover");
    });

    it("기본 배경 위치는 center이다", () => {
      setup();

      expect(screen.getByLabelText("배경 위치")).toHaveValue("center");
    });

    it("기본 배경 반복은 repeat이다", () => {
      setup();

      expect(screen.getByLabelText("배경 반복")).toHaveValue("repeat");
    });

    it("기본 Text Align은 빈 문자열이다", () => {
      setup();

      expect(screen.getByLabelText("Text Align")).toHaveValue("");
    });

    it.each([
      "Margin",
      "Padding",
      "Border",
      "Border Radius",
      "Font Size",
      "배경 이미지",
    ])("%s 기본값은 빈 문자열이다", (label) => {
      setup();

      expect(screen.getByLabelText(label)).toHaveValue("");
    });
  });

  // ========================================
  // Width / Height Props
  // ========================================

  describe("Width 및 Height Props 전달", () => {
    it("현재 Width 레이아웃을 전달한다", () => {
      setup({
        editLayout: {
          x: 0,
          y: 0,
          widthMode: "fixed",
          width: 500,
          widthUnit: "px",
        },
      });

      expect(screen.getByTestId("edit-width")).toHaveTextContent("500");

      expect(screen.getByTestId("edit-width-mode")).toHaveTextContent("fixed");

      expect(screen.getByTestId("edit-width-unit")).toHaveTextContent("px");
    });

    it("저장된 Width 레이아웃을 전달한다", () => {
      setup({
        savedLayout: {
          x: 0,
          y: 0,
          widthMode: "fixed",
          width: 50,
          widthUnit: "%",
        },
      });

      expect(screen.getByTestId("saved-width")).toHaveTextContent("50");

      expect(screen.getByTestId("saved-width-mode")).toHaveTextContent("fixed");

      expect(screen.getByTestId("saved-width-unit")).toHaveTextContent("%");
    });

    it("현재 Height 레이아웃을 전달한다", () => {
      setup({
        editLayout: {
          x: 0,
          y: 0,
          heightMode: "fixed",
          height: 200,
          heightUnit: "vh",
        },
      });

      expect(screen.getByTestId("edit-height")).toHaveTextContent("200");

      expect(screen.getByTestId("edit-height-mode")).toHaveTextContent("fixed");

      expect(screen.getByTestId("edit-height-unit")).toHaveTextContent("vh");
    });

    it("저장된 Height 레이아웃을 전달한다", () => {
      setup({
        savedLayout: {
          x: 0,
          y: 0,
          heightMode: "fixed",
          height: 100,
          heightUnit: "rem",
        },
      });

      expect(screen.getByTestId("saved-height")).toHaveTextContent("100");

      expect(screen.getByTestId("saved-height-mode")).toHaveTextContent(
        "fixed",
      );

      expect(screen.getByTestId("saved-height-unit")).toHaveTextContent("rem");
    });

    it("현재 레이아웃과 저장된 레이아웃을 구분한다", () => {
      setup({
        editLayout: {
          x: 0,
          y: 0,
          width: 500,
          height: 200,
        },
        savedLayout: {
          x: 0,
          y: 0,
          width: 300,
          height: 100,
        },
      });

      expect(screen.getByTestId("edit-width")).toHaveTextContent("500");

      expect(screen.getByTestId("saved-width")).toHaveTextContent("300");

      expect(screen.getByTestId("edit-height")).toHaveTextContent("200");

      expect(screen.getByTestId("saved-height")).toHaveTextContent("100");
    });
  });

  // ========================================
  // Width / Height 적용
  // ========================================

  describe("Width 및 Height 적용", () => {
    it("Width 적용 시 onLayoutChange를 호출한다", () => {
      const { onLayoutChange } = setup();

      applyField("width");

      expect(onLayoutChange).toHaveBeenCalledWith({
        widthMode: "fixed",
        width: 500,
        widthUnit: "px",
      });

      expect(onLayoutChange).toHaveBeenCalledTimes(1);
    });

    it("Height 적용 시 onLayoutChange를 호출한다", () => {
      const { onLayoutChange } = setup();

      applyField("height");

      expect(onLayoutChange).toHaveBeenCalledWith({
        heightMode: "fixed",
        height: 200,
        heightUnit: "px",
      });

      expect(onLayoutChange).toHaveBeenCalledTimes(1);
    });

    it("Width 변경 시 기존 Layout을 유지한다", () => {
      const { props, setEditLayout } = setup({
        editLayout: {
          x: 10,
          y: 20,
          width: 300,
          height: 100,
          heightUnit: "vh",
        },
      });

      applyField("width");

      const updater = setEditLayout.mock.calls[0][0];

      const result = resolveUpdate(updater, props.editLayout);

      expect(result).toEqual({
        ...props.editLayout,
        widthMode: "fixed",
        width: 500,
        widthUnit: "px",
      });
    });

    it("Height 변경 시 기존 Layout을 유지한다", () => {
      const { props, setEditLayout } = setup({
        editLayout: {
          x: 10,
          y: 20,
          width: 300,
          widthUnit: "%",
          height: 100,
        },
      });

      applyField("height");

      const updater = setEditLayout.mock.calls[0][0];

      const result = resolveUpdate(updater, props.editLayout);

      expect(result).toEqual({
        ...props.editLayout,
        heightMode: "fixed",
        height: 200,
        heightUnit: "px",
      });
    });

    it("Width 및 Height 적용은 스타일 onApply를 호출하지 않는다", () => {
      const { onApply, setEditStyle, setEditContentStyle } = setup();

      applyField("width");
      applyField("height");

      expect(onApply).not.toHaveBeenCalled();

      expect(setEditStyle).not.toHaveBeenCalled();

      expect(setEditContentStyle).not.toHaveBeenCalled();
    });
  });

  // ========================================
  // 일반 컴포넌트 배경색
  // ========================================

  describe("일반 컴포넌트 배경색", () => {
    it("contentStyle의 배경색을 표시한다", () => {
      setup({
        isParentComponent: false,
        editStyle: {
          backgroundColor: "#111111",
        },
        editContentStyle: {
          backgroundColor: "#ff0000",
        },
      });

      expect(screen.getByLabelText("배경색")).toHaveValue("#ff0000");
    });

    it("배경색 변경 시 contentStyle을 수정한다", () => {
      const { setEditStyle, setEditContentStyle, onApply } = setup();

      changeField("배경색", "#00ff00");

      expect(setEditStyle).not.toHaveBeenCalled();

      expect(setEditContentStyle).toHaveBeenCalledTimes(1);

      const updater = setEditContentStyle.mock.calls[0][0];

      expect(
        resolveUpdate(updater, {
          color: "#000000",
        }),
      ).toEqual({
        color: "#000000",
        backgroundColor: "#00ff00",
      });

      expect(onApply).not.toHaveBeenCalled();
    });

    it("배경색 적용 시 contentStyle을 대상으로 한다", () => {
      const { onApply } = setup({
        editContentStyle: {
          backgroundColor: "#ff0000",
        },
      });

      applyField("배경색");

      expect(onApply).toHaveBeenCalledWith(
        "contentStyle",
        "backgroundColor",
        "#ff0000",
      );
    });
  });

  // ========================================
  // 컨테이너 배경색
  // ========================================

  describe("컨테이너 배경색", () => {
    it("style의 배경색을 표시한다", () => {
      setup({
        isParentComponent: true,
        editStyle: {
          backgroundColor: "#111111",
        },
        editContentStyle: {
          backgroundColor: "#ff0000",
        },
      });

      expect(screen.getByLabelText("배경색")).toHaveValue("#111111");
    });

    it("배경색 변경 시 style을 수정한다", () => {
      const { setEditStyle, setEditContentStyle, onApply } = setup({
        isParentComponent: true,
      });

      changeField("배경색", "#123456");

      expect(setEditStyle).toHaveBeenCalledTimes(1);

      expect(setEditContentStyle).not.toHaveBeenCalled();

      const updater = setEditStyle.mock.calls[0][0];

      expect(
        resolveUpdate(updater, {
          display: "flex",
        }),
      ).toEqual({
        display: "flex",
        backgroundColor: "#123456",
      });

      expect(onApply).not.toHaveBeenCalled();
    });

    it("배경색 적용 시 style을 대상으로 한다", () => {
      const { onApply } = setup({
        isParentComponent: true,
        editStyle: {
          backgroundColor: "#123456",
        },
      });

      applyField("배경색");

      expect(onApply).toHaveBeenCalledWith(
        "style",
        "backgroundColor",
        "#123456",
      );
    });
  });

  // ========================================
  // 글자색
  // ========================================

  describe("글자색", () => {
    it("contentStyle의 글자색을 표시한다", () => {
      setup({
        editContentStyle: {
          color: "#ff0000",
        },
      });

      expect(screen.getByLabelText("글자색")).toHaveValue("#ff0000");
    });

    it.each([false, true])(
      "isParentComponent=%s에서도 글자색은 contentStyle에 반영한다",
      (isParentComponent) => {
        const { setEditStyle, setEditContentStyle, onApply } = setup({
          isParentComponent,
        });

        changeField("글자색", "#00ff00");

        expect(setEditStyle).not.toHaveBeenCalled();

        const updater = setEditContentStyle.mock.calls[0][0];

        expect(resolveUpdate(updater, {})).toEqual({
          color: "#00ff00",
        });

        expect(onApply).not.toHaveBeenCalled();
      },
    );

    it.each([false, true])(
      "isParentComponent=%s에서도 글자색 Apply 대상은 contentStyle이다",
      (isParentComponent) => {
        const { onApply } = setup({
          isParentComponent,
          editContentStyle: {
            color: "#123456",
          },
        });

        applyField("글자색");

        expect(onApply).toHaveBeenCalledWith(
          "contentStyle",
          "color",
          "#123456",
        );
      },
    );
  });

  // ========================================
  // Text Style Fields
  // ========================================

  describe("텍스트 스타일 필드", () => {
    const textFields = [
      {
        label: "Margin",
        key: "margin",
        value: "16px",
        savedValue: "8px",
        placeholder: "16px",
      },
      {
        label: "Padding",
        key: "padding",
        value: "20px",
        savedValue: "10px",
        placeholder: "16px",
      },
      {
        label: "Border",
        key: "border",
        value: "1px solid red",
        savedValue: "1px solid blue",
        placeholder: "1px solid #ddd",
      },
      {
        label: "Border Radius",
        key: "borderRadius",
        value: "12px",
        savedValue: "8px",
        placeholder: "8px",
      },
      {
        label: "Font Size",
        key: "fontSize",
        value: "24px",
        savedValue: "16px",
        placeholder: "16px",
      },
    ] as const;

    it.each(textFields)(
      "$label의 현재 값을 표시한다",
      ({ label, key, value }) => {
        setup({
          editContentStyle: {
            [key]: value,
          },
        });

        expect(screen.getByLabelText(label)).toHaveValue(value);
      },
    );

    it.each(textFields)(
      "$label의 저장된 값을 전달한다",
      ({ label, key, savedValue }) => {
        setup({
          savedContentStyle: {
            [key]: savedValue,
          },
        });

        expect(screen.getByTestId(`saved-${label}`)).toHaveTextContent(
          savedValue,
        );
      },
    );

    it.each(textFields)(
      "$label의 placeholder를 표시한다",
      ({ label, placeholder }) => {
        setup();

        expect(screen.getByLabelText(label)).toHaveAttribute(
          "placeholder",
          placeholder,
        );
      },
    );

    it.each(textFields)(
      "$label 변경 시 contentStyle을 업데이트한다",
      ({ label, key, value }) => {
        const { setEditStyle, setEditContentStyle, onApply, onLayoutChange } =
          setup();

        changeField(label, value);

        expect(setEditContentStyle).toHaveBeenCalledTimes(1);

        const updater = setEditContentStyle.mock.calls[0][0];

        expect(
          resolveUpdate(updater, {
            color: "#ffffff",
          }),
        ).toEqual({
          color: "#ffffff",
          [key]: value,
        });

        expect(setEditStyle).not.toHaveBeenCalled();

        expect(onApply).not.toHaveBeenCalled();

        expect(onLayoutChange).not.toHaveBeenCalled();
      },
    );

    it.each(textFields)(
      "$label을 비우면 undefined로 변경한다",
      ({ label, key, value }) => {
        const { setEditContentStyle } = setup({
          editContentStyle: {
            [key]: value,
          },
        });

        changeField(label, "");

        const updater = setEditContentStyle.mock.calls[0][0];

        expect(
          resolveUpdate(updater, {
            [key]: value,
          }),
        ).toEqual({
          [key]: undefined,
        });
      },
    );

    it.each(textFields)(
      "$label Apply 시 현재 값을 적용한다",
      ({ label, key, value }) => {
        const { onApply } = setup({
          editContentStyle: {
            [key]: value,
          },
        });

        applyField(label);

        expect(onApply).toHaveBeenCalledWith("contentStyle", key, value);

        expect(onApply).toHaveBeenCalledTimes(1);
      },
    );

    it.each(textFields)(
      "$label이 비어 있으면 undefined를 적용한다",
      ({ label, key }) => {
        const { onApply } = setup();

        applyField(label);

        expect(onApply).toHaveBeenCalledWith("contentStyle", key, undefined);
      },
    );

    it("숫자형 CSS 값을 문자열로 표시한다", () => {
      setup({
        editContentStyle: {
          margin: 16,
          padding: 20,
          fontSize: 24,
          borderRadius: 8,
        },
      });

      expect(screen.getByLabelText("Margin")).toHaveValue("16");

      expect(screen.getByLabelText("Padding")).toHaveValue("20");

      expect(screen.getByLabelText("Font Size")).toHaveValue("24");

      expect(screen.getByLabelText("Border Radius")).toHaveValue("8");
    });

    it("0을 빈 문자열로 변경하지 않는다", () => {
      setup({
        editContentStyle: {
          margin: 0,
          padding: 0,
        },
        savedContentStyle: {
          margin: 0,
          padding: 0,
        },
      });

      expect(screen.getByLabelText("Margin")).toHaveValue("0");

      expect(screen.getByLabelText("Padding")).toHaveValue("0");

      expect(screen.getByTestId("saved-Margin")).toHaveTextContent("0");

      expect(screen.getByTestId("saved-Padding")).toHaveTextContent("0");
    });

    it("컨테이너에서도 Margin은 contentStyle에 반영한다", () => {
      const { setEditStyle, setEditContentStyle } = setup({
        isParentComponent: true,
      });

      changeField("Margin", "20px");

      expect(setEditStyle).not.toHaveBeenCalled();

      const updater = setEditContentStyle.mock.calls[0][0];

      expect(resolveUpdate(updater, {})).toEqual({
        margin: "20px",
      });
    });
  });

  // ========================================
  // Text Align
  // ========================================

  describe("Text Align", () => {
    it("현재 Text Align 값을 표시한다", () => {
      setup({
        editContentStyle: {
          textAlign: "center",
        },
      });

      expect(screen.getByLabelText("Text Align")).toHaveValue("center");
    });

    it("모든 Text Align 옵션을 표시한다", () => {
      setup();

      expect(getSelectOptions("Text Align")).toEqual([
        "",
        "left",
        "center",
        "right",
      ]);
    });

    it.each(["left", "center", "right"])(
      "%s 선택 시 상태 변경 및 Apply를 실행한다",
      (value) => {
        const { setEditContentStyle, onApply } = setup();

        changeField("Text Align", value);

        const updater = setEditContentStyle.mock.calls[0][0];

        expect(
          resolveUpdate(updater, {
            color: "#000000",
          }),
        ).toEqual({
          color: "#000000",
          textAlign: value,
        });

        expect(onApply).toHaveBeenCalledWith(
          "contentStyle",
          "textAlign",
          value,
        );
      },
    );

    it("기본 선택 시 undefined를 적용한다", () => {
      const { setEditContentStyle, onApply } = setup({
        editContentStyle: {
          textAlign: "center",
        },
      });

      changeField("Text Align", "");

      const updater = setEditContentStyle.mock.calls[0][0];

      expect(
        resolveUpdate(updater, {
          textAlign: "center",
        }),
      ).toEqual({
        textAlign: undefined,
      });

      expect(onApply).toHaveBeenCalledWith(
        "contentStyle",
        "textAlign",
        undefined,
      );
    });

    it("컨테이너에서도 contentStyle에 적용한다", () => {
      const { setEditStyle, onApply } = setup({
        isParentComponent: true,
      });

      changeField("Text Align", "center");

      expect(setEditStyle).not.toHaveBeenCalled();

      expect(onApply).toHaveBeenCalledWith(
        "contentStyle",
        "textAlign",
        "center",
      );
    });
  });

  // ========================================
  // 배경 이미지
  // ========================================

  describe("배경 이미지", () => {
    const imageUrl = "https://example.com/image.jpg";

    it("일반 컴포넌트는 배경 이미지 라벨을 표시한다", () => {
      setup({
        isParentComponent: false,
      });

      expect(screen.getByLabelText("배경 이미지")).toBeInTheDocument();

      expect(
        screen.queryByLabelText("컨테이너 배경 이미지"),
      ).not.toBeInTheDocument();
    });

    it("컨테이너는 컨테이너 배경 이미지 라벨을 표시한다", () => {
      setup({
        isParentComponent: true,
      });

      expect(screen.getByLabelText("컨테이너 배경 이미지")).toBeInTheDocument();
    });

    it.each([
      `url("${imageUrl}")`,
      `url('${imageUrl}')`,
      `url(${imageUrl})`,
      imageUrl,
    ])("%s에서 이미지 URL을 추출한다", (backgroundImage) => {
      setup({
        editContentStyle: {
          backgroundImage,
        },
      });

      expect(screen.getByLabelText("배경 이미지")).toHaveValue(imageUrl);
    });

    it("일반 컴포넌트의 저장된 이미지 URL을 전달한다", () => {
      setup({
        savedContentStyle: {
          backgroundImage: `url("${imageUrl}")`,
        },
      });

      expect(screen.getByTestId("saved-배경 이미지")).toHaveTextContent(
        imageUrl,
      );
    });

    it("컨테이너의 저장된 이미지 URL을 전달한다", () => {
      setup({
        isParentComponent: true,
        savedStyle: {
          backgroundImage: `url("${imageUrl}")`,
        },
      });

      expect(
        screen.getByTestId("saved-컨테이너 배경 이미지"),
      ).toHaveTextContent(imageUrl);
    });

    it.each([false, true])(
      "isParentComponent=%s에 따라 배경 이미지 변경 대상을 결정한다",
      (isParentComponent) => {
        const { setEditStyle, setEditContentStyle, onApply } = setup({
          isParentComponent,
        });

        const label = isParentComponent
          ? "컨테이너 배경 이미지"
          : "배경 이미지";

        changeField(label, imageUrl);

        const target = isParentComponent ? setEditStyle : setEditContentStyle;

        const otherTarget = isParentComponent
          ? setEditContentStyle
          : setEditStyle;

        expect(target).toHaveBeenCalledTimes(1);

        expect(otherTarget).not.toHaveBeenCalled();

        const updater = target.mock.calls[0][0];

        expect(resolveUpdate(updater, {})).toEqual({
          backgroundImage: `url("${imageUrl}")`,
        });

        expect(onApply).not.toHaveBeenCalled();
      },
    );

    it("이미지 URL의 앞뒤 공백을 제거한다", () => {
      const { setEditContentStyle } = setup();

      changeField("배경 이미지", `  ${imageUrl}  `);

      const updater = setEditContentStyle.mock.calls[0][0];

      expect(resolveUpdate(updater, {})).toEqual({
        backgroundImage: `url("${imageUrl}")`,
      });
    });

    it.each(["", " ", "   "])(
      "빈 이미지 URL은 undefined로 변경한다",
      (value) => {
        const { setEditContentStyle } = setup({
          editContentStyle: {
            backgroundImage: `url("${imageUrl}")`,
          },
        });

        changeField("배경 이미지", value);

        const updater = setEditContentStyle.mock.calls[0][0];

        expect(
          resolveUpdate(updater, {
            backgroundImage: `url("${imageUrl}")`,
          }),
        ).toEqual({
          backgroundImage: undefined,
        });
      },
    );

    it.each([false, true])(
      "isParentComponent=%s에 따라 이미지 Apply 대상을 결정한다",
      (isParentComponent) => {
        const backgroundImage = `url("${imageUrl}")`;

        const { onApply } = setup({
          isParentComponent,
          editStyle: {
            backgroundImage,
          },
          editContentStyle: {
            backgroundImage,
          },
        });

        applyField(isParentComponent ? "컨테이너 배경 이미지" : "배경 이미지");

        expect(onApply).toHaveBeenCalledWith(
          isParentComponent ? "style" : "contentStyle",
          "backgroundImage",
          backgroundImage,
        );
      },
    );

    it("배경 이미지가 없으면 undefined를 적용한다", () => {
      const { onApply } = setup();

      applyField("배경 이미지");

      expect(onApply).toHaveBeenCalledWith(
        "contentStyle",
        "backgroundImage",
        undefined,
      );
    });
  });

  // ========================================
  // 배경 Select Fields
  // ========================================

  describe("배경 Select 스타일", () => {
    const backgroundFields = [
      {
        label: "배경 크기",
        key: "backgroundSize",
        options: ["cover", "contain", "auto", "100% 100%"],
      },
      {
        label: "배경 위치",
        key: "backgroundPosition",
        options: [
          "center",
          "top",
          "bottom",
          "left",
          "right",
          "top left",
          "top right",
          "bottom left",
          "bottom right",
        ],
      },
      {
        label: "배경 반복",
        key: "backgroundRepeat",
        options: ["no-repeat", "repeat", "repeat-x", "repeat-y"],
      },
    ] as const;

    it.each(backgroundFields)(
      "$label의 모든 옵션을 표시한다",
      ({ label, options }) => {
        setup();

        expect(getSelectOptions(label)).toEqual([...options]);
      },
    );

    it.each([
      {
        label: "배경 크기",
        key: "backgroundSize",
        styleValue: "contain",
        contentValue: "cover",
      },
      {
        label: "배경 위치",
        key: "backgroundPosition",
        styleValue: "top",
        contentValue: "bottom",
      },
      {
        label: "배경 반복",
        key: "backgroundRepeat",
        styleValue: "no-repeat",
        contentValue: "repeat",
      },
    ])(
      "일반 컴포넌트의 $label은 contentStyle에서 가져온다",
      ({ label, key, styleValue, contentValue }) => {
        setup({
          isParentComponent: false,
          editStyle: {
            [key]: styleValue,
          },
          editContentStyle: {
            [key]: contentValue,
          },
        });

        expect(screen.getByLabelText(label)).toHaveValue(contentValue);
      },
    );

    it.each([
      {
        label: "배경 크기",
        key: "backgroundSize",
        styleValue: "contain",
        contentValue: "cover",
      },
      {
        label: "배경 위치",
        key: "backgroundPosition",
        styleValue: "top",
        contentValue: "bottom",
      },
      {
        label: "배경 반복",
        key: "backgroundRepeat",
        styleValue: "no-repeat",
        contentValue: "repeat",
      },
    ])(
      "컨테이너의 $label은 style에서 가져온다",
      ({ label, key, styleValue, contentValue }) => {
        setup({
          isParentComponent: true,
          editStyle: {
            [key]: styleValue,
          },
          editContentStyle: {
            [key]: contentValue,
          },
        });

        expect(screen.getByLabelText(label)).toHaveValue(styleValue);
      },
    );

    const backgroundCases = backgroundFields.flatMap(
      ({ label, key, options }) =>
        options.flatMap((value) =>
          [false, true].map((isParentComponent) => ({
            label,
            key,
            value,
            isParentComponent,
          })),
        ),
    );

    it.each(backgroundCases)(
      "$label=$value, isParentComponent=$isParentComponent 적용",
      ({ label, key, value, isParentComponent }) => {
        const { setEditStyle, setEditContentStyle, onApply, onLayoutChange } =
          setup({
            isParentComponent,
          });

        changeField(label, value);

        const target = isParentComponent ? setEditStyle : setEditContentStyle;

        const otherTarget = isParentComponent
          ? setEditContentStyle
          : setEditStyle;

        expect(target).toHaveBeenCalledTimes(1);

        expect(otherTarget).not.toHaveBeenCalled();

        const updater = target.mock.calls[0][0];

        expect(
          resolveUpdate(updater, {
            color: "#000000",
          }),
        ).toEqual({
          color: "#000000",
          [key]: value,
        });

        expect(onApply).toHaveBeenCalledWith(
          isParentComponent ? "style" : "contentStyle",
          key,
          value,
        );

        expect(onApply).toHaveBeenCalledTimes(1);

        expect(onLayoutChange).not.toHaveBeenCalled();
      },
    );
  });

  // ========================================
  // Props 변경
  // ========================================

  describe("외부 Props 변경", () => {
    it("editContentStyle 변경 시 새로운 값을 표시한다", () => {
      const { rerender, props } = setup({
        editContentStyle: {
          margin: "10px",
        },
      });

      rerender(
        <EditStyleTab
          {...props}
          editContentStyle={{
            margin: "20px",
          }}
        />,
      );

      expect(screen.getByLabelText("Margin")).toHaveValue("20px");
    });

    it("savedContentStyle 변경 시 새로운 저장값을 전달한다", () => {
      const { rerender, props } = setup({
        savedContentStyle: {
          margin: "10px",
        },
      });

      rerender(
        <EditStyleTab
          {...props}
          savedContentStyle={{
            margin: "20px",
          }}
        />,
      );

      expect(screen.getByTestId("saved-Margin")).toHaveTextContent("20px");
    });

    it("savedLayout 변경 시 Width와 Height에 새로운 값을 전달한다", () => {
      const { rerender, props } = setup({
        savedLayout: {
          x: 0,
          y: 0,
          width: 300,
          height: 100,
        },
      });

      rerender(
        <EditStyleTab
          {...props}
          savedLayout={{
            x: 0,
            y: 0,
            width: 500,
            height: 200,
          }}
        />,
      );

      expect(screen.getByTestId("saved-width")).toHaveTextContent("500");

      expect(screen.getByTestId("saved-height")).toHaveTextContent("200");
    });

    it("isParentComponent 변경 시 배경 스타일 대상이 변경된다", () => {
      const { rerender, props } = setup({
        isParentComponent: false,
        editStyle: {
          backgroundColor: "#111111",
        },
        editContentStyle: {
          backgroundColor: "#222222",
        },
      });

      expect(screen.getByLabelText("배경색")).toHaveValue("#222222");

      rerender(<EditStyleTab {...props} isParentComponent={true} />);

      expect(screen.getByLabelText("배경색")).toHaveValue("#111111");

      expect(screen.getByLabelText("컨테이너 배경 이미지")).toBeInTheDocument();
    });
  });

  // ========================================
  // 스타일 및 레이아웃 독립성
  // ========================================

  describe("스타일과 레이아웃 독립성", () => {
    it("일반 스타일 변경은 레이아웃을 변경하지 않는다", () => {
      const { setEditLayout, onLayoutChange } = setup();

      changeField("Margin", "20px");
      changeField("Padding", "10px");
      changeField("Font Size", "24px");
      changeField("배경색", "#ff0000");

      expect(setEditLayout).not.toHaveBeenCalled();

      expect(onLayoutChange).not.toHaveBeenCalled();
    });

    it("스타일 Apply는 레이아웃을 변경하지 않는다", () => {
      const { onApply, setEditLayout, onLayoutChange } = setup({
        editContentStyle: {
          margin: "20px",
        },
      });

      applyField("Margin");

      expect(onApply).toHaveBeenCalledWith("contentStyle", "margin", "20px");

      expect(setEditLayout).not.toHaveBeenCalled();

      expect(onLayoutChange).not.toHaveBeenCalled();
    });

    it("Width 및 Height 변경은 스타일 상태를 변경하지 않는다", () => {
      const { setEditStyle, setEditContentStyle, onApply, onLayoutChange } =
        setup();

      applyField("width");
      applyField("height");

      expect(onLayoutChange).toHaveBeenCalledTimes(2);

      expect(setEditStyle).not.toHaveBeenCalled();

      expect(setEditContentStyle).not.toHaveBeenCalled();

      expect(onApply).not.toHaveBeenCalled();
    });

    it("초기 렌더링 시 변경 함수를 호출하지 않는다", () => {
      const {
        setEditStyle,
        setEditContentStyle,
        setEditLayout,
        onLayoutChange,
        onApply,
      } = setup();

      expect(setEditStyle).not.toHaveBeenCalled();

      expect(setEditContentStyle).not.toHaveBeenCalled();

      expect(setEditLayout).not.toHaveBeenCalled();

      expect(onLayoutChange).not.toHaveBeenCalled();

      expect(onApply).not.toHaveBeenCalled();
    });
  });
});
