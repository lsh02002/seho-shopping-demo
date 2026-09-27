import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CSSProperties, Dispatch, SetStateAction } from "react";
import type { ComponentLayout } from "../../../../types/types";
import EditStyleTab from "./EditStyleTab";

vi.mock("../fields/EditWidthFields", () => ({
  default: ({
    widthApplied,
    setWidthApplied,
    hideResizeMessage,
  }: {
    widthApplied: boolean;
    setWidthApplied: Dispatch<SetStateAction<boolean>>;
    hideResizeMessage: () => void;
  }) => (
    <div data-testid="width-fields">
      <span>{String(widthApplied)}</span>

      <button type="button" onClick={() => setWidthApplied(true)}>
        apply-width
      </button>

      <button type="button" onClick={hideResizeMessage}>
        hide-resize-width
      </button>
    </div>
  ),
}));

vi.mock("../fields/EditHeightFields", () => ({
  default: ({
    heightApplied,
    setHeightApplied,
    hideResizeMessage,
  }: {
    heightApplied: boolean;
    setHeightApplied: Dispatch<SetStateAction<boolean>>;
    hideResizeMessage: () => void;
  }) => (
    <div data-testid="height-fields">
      <span>{String(heightApplied)}</span>

      <button type="button" onClick={() => setHeightApplied(true)}>
        apply-height
      </button>

      <button type="button" onClick={hideResizeMessage}>
        hide-resize-height
      </button>
    </div>
  ),
}));

vi.mock("../fields/EditTextStyleFields", () => ({
  default: ({
    label,
    value,
    placeholder,
    colClassName,
    onChange,
    onApply,
  }: {
    label: string;
    value: string;
    placeholder?: string;
    colClassName?: string;
    onChange: (value: string) => void;
    onApply: () => void;
  }) => (
    <div
      data-testid={`text-${label}`}
      data-placeholder={placeholder ?? ""}
      data-col={colClassName ?? ""}
    >
      <span>{value}</span>

      <button
        type="button"
        onClick={() =>
          onChange(
            label === "Margin"
              ? "32px"
              : label === "Padding"
                ? "24px"
                : label === "Border"
                  ? "2px solid red"
                  : label === "Border Radius"
                    ? "12px"
                    : label === "Font Size"
                      ? "20px"
                      : label.includes("배경 이미지")
                        ? "https://test.com/image.png"
                        : "changed",
          )
        }
      >
        change-{label}
      </button>

      <button type="button" onClick={onApply}>
        apply-{label}
      </button>
    </div>
  ),
}));

vi.mock("../fields/EditSelectStyleFields", () => ({
  default: ({
    label,
    value,
    options,
    onChange,
    onApply,
  }: {
    label: string;
    value: string;
    options: {
      value: string;
      label: string;
    }[];
    onChange: (value: string) => void;
    onApply: (value: string) => void;
  }) => (
    <div data-testid={`select-${label}`}>
      <span>{value}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => {
          const nextValue = event.target.value;
          onChange(nextValue);
          onApply(nextValue);
        }}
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

vi.mock("../fields/EditColorStyleFields", () => ({
  default: ({
    label,
    value,
    onChange,
    onApply,
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    onApply: () => void;
  }) => (
    <div data-testid={`color-${label}`}>
      <span>{value}</span>
      <input
        type="color"
        aria-label={label}
        value={value}
        onChange={(event) => {
          const nextValue = event.target.value;
          onChange(nextValue);
        }}
        onBlur={onApply}
      />
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (
  overrides: {
    editStyle?: CSSProperties;
    editContentStyle?: CSSProperties;
    savedStyle?: CSSProperties;
    savedContentStyle?: CSSProperties;
    isParentComponent?: boolean;
  } = {},
) => ({
  editStyle: overrides.editStyle ?? {
    backgroundColor: "#aaaaaa",
    backgroundImage: 'url("https://parent.com/image.png")',
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  },
  setEditStyle: vi.fn(),
  editContentStyle: overrides.editContentStyle ?? {
    margin: "16px",
    padding: "8px",
    backgroundColor: "#bbbbbb",
    color: "#333333",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "16px",
    textAlign: "left",
    backgroundImage: 'url("https://content.com/image.png")',
    backgroundSize: "contain",
    backgroundPosition: "top",
    backgroundRepeat: "repeat",
  },
  setEditContentStyle: vi.fn(),

  savedStyle: overrides.savedStyle ?? {
    backgroundColor: "#aaaaaa",
    backgroundImage: 'url("https://parent.com/image.png")',
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "repeat",
  },

  savedContentStyle: overrides.savedContentStyle ?? {
    margin: "16px",
    padding: "8px",
    backgroundColor: "#bbbbbb",
    color: "#333333",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "16px",
    textAlign: "left",
    backgroundImage: 'url("https://content.com/image.png")',
    backgroundSize: "contain",
    backgroundPosition: "top",
    backgroundRepeat: "repeat",
  },
  editLayout: {
    widthMode: "auto",
    heightMode: "auto",
  } satisfies ComponentLayout,
  setEditLayout: vi.fn(),
  onLayoutChange: vi.fn(),
  isParentComponent: overrides.isParentComponent ?? false,
  onApply: vi.fn(),
});

const runStyleUpdater = (
  mock: ReturnType<typeof vi.fn>,
  current: CSSProperties,
) => {
  const updater = mock.mock.calls[0][0] as (
    prev: CSSProperties,
  ) => CSSProperties;

  return updater(current);
};

describe("EditStyleTab", () => {
  it("Width와 Height 필드를 렌더링한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("width-fields")).toBeInTheDocument();
    expect(screen.getByTestId("height-fields")).toBeInTheDocument();
  });

  it("contentStyle 값을 각 필드에 표시한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("text-Margin")).toHaveTextContent("16px");
    expect(screen.getByTestId("text-Padding")).toHaveTextContent("8px");
    expect(screen.getByTestId("text-Border")).toHaveTextContent(
      "1px solid #ddd",
    );
    expect(screen.getByTestId("text-Border Radius")).toHaveTextContent("8px");
    expect(screen.getByTestId("text-Font Size")).toHaveTextContent("16px");
  });

  it("Margin 변경 시 contentStyle을 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-Margin",
      }),
    );
    expect(
      runStyleUpdater(props.setEditContentStyle, {
        color: "red",
      }),
    ).toEqual({
      color: "red",
      margin: "32px",
    });
  });

  it("Padding 변경 시 contentStyle을 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-Padding",
      }),
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      padding: "24px",
    });
  });

  it("Border 변경 시 contentStyle을 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-Border",
      }),
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      border: "2px solid red",
    });
  });

  it("글자색 변경 시 contentStyle을 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    const input = screen.getByTestId("color-글자색").querySelector("input");
    expect(input).not.toBeNull();
    fireEvent.change(input!, {
      target: {
        value: "#222222",
      },
    });
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      color: "#222222",
    });
  });

  it("Text Align 변경 시 contentStyle을 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Text Align",
      }),
      {
        target: {
          value: "center",
        },
      },
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      textAlign: "center",
    });
  });

  it("일반 컴포넌트의 배경색은 contentStyle을 사용한다", () => {
    const props = createProps({
      isParentComponent: false,
    });
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("color-배경색")).toHaveTextContent("#bbbbbb");
    const input = screen.getByTestId("color-배경색").querySelector("input");
    expect(input).not.toBeNull();
    fireEvent.change(input!, {
      target: {
        value: "#111111",
      },
    });
    expect(props.setEditStyle).not.toHaveBeenCalled();
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      backgroundColor: "#111111",
    });
  });

  it("부모 컴포넌트의 배경색은 style을 사용한다", () => {
    const props = createProps({
      isParentComponent: true,
    });
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("color-배경색")).toHaveTextContent("#aaaaaa");
    const input = screen.getByTestId("color-배경색").querySelector("input");
    expect(input).not.toBeNull();
    fireEvent.change(input!, {
      target: {
        value: "#111111",
      },
    });
    expect(props.setEditContentStyle).not.toHaveBeenCalled();
    expect(runStyleUpdater(props.setEditStyle, {})).toEqual({
      backgroundColor: "#111111",
    });
  });

  it("배경색이 없으면 기본값을 표시한다", () => {
    const props = createProps({
      editContentStyle: {},
    });
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("color-배경색")).toHaveTextContent("#ffffff");
    expect(screen.getByTestId("color-글자색")).toHaveTextContent("#000000");
  });

  it("일반 컴포넌트 배경 이미지 label을 표시한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("text-배경 이미지")).toBeInTheDocument();
  });

  it("부모 컴포넌트 배경 이미지 label을 표시한다", () => {
    const props = createProps({
      isParentComponent: true,
    });
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("text-컨테이너 배경 이미지")).toBeInTheDocument();
  });

  it("backgroundImage에서 url 문법을 제거하여 표시한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("text-배경 이미지")).toHaveTextContent(
      "https://content.com/image.png",
    );
  });

  it("배경 이미지 변경 시 url 형식으로 저장한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-배경 이미지",
      }),
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      backgroundImage: 'url("https://test.com/image.png")',
    });
  });

  it("부모 컴포넌트 배경 이미지 변경 시 style에 저장한다", () => {
    const props = createProps({
      isParentComponent: true,
    });
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-컨테이너 배경 이미지",
      }),
    );
    expect(runStyleUpdater(props.setEditStyle, {})).toEqual({
      backgroundImage: 'url("https://test.com/image.png")',
    });
  });

  it("일반 컴포넌트 배경색 적용 시 contentStyle target을 사용한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    const input = screen.getByTestId("color-배경색").querySelector("input");
    expect(input).not.toBeNull();
    fireEvent.blur(input!);
    expect(props.onApply).toHaveBeenCalledWith(
      "contentStyle",
      "backgroundColor",
      "#bbbbbb",
    );
  });

  it("부모 컴포넌트 배경색 적용 시 style target을 사용한다", () => {
    const props = createProps({
      isParentComponent: true,
    });
    render(<EditStyleTab {...props} />);
    const input = screen.getByTestId("color-배경색").querySelector("input");
    expect(input).not.toBeNull();
    fireEvent.blur(input!);
    expect(props.onApply).toHaveBeenCalledWith(
      "style",
      "backgroundColor",
      "#aaaaaa",
    );
  });

  it("Margin 적용 시 현재 contentStyle 값을 전달한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply-Margin",
      }),
    );
    expect(props.onApply).toHaveBeenCalledWith(
      "contentStyle",
      "margin",
      "16px",
    );
  });

  it("Text Align 변경 시 선택한 값을 적용한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Text Align",
      }),
      {
        target: {
          value: "center",
        },
      },
    );
    expect(props.onApply).toHaveBeenCalledWith(
      "contentStyle",
      "textAlign",
      "center",
    );
  });

  it("배경 크기 기본값은 cover이다", () => {
    const props = createProps({
      editContentStyle: {},
    });
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("select-배경 크기")).toHaveTextContent("cover");
  });

  it("배경 위치 기본값은 center이다", () => {
    const props = createProps({
      editContentStyle: {},
    });
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("select-배경 위치")).toHaveTextContent("center");
  });

  it("배경 반복 기본값은 repeat이다", () => {
    const props = createProps({
      editContentStyle: {},
    });
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("select-배경 반복")).toHaveTextContent("repeat");
  });

  it("배경 크기를 변경하고 적용한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.change(
      screen.getByRole("combobox", {
        name: "배경 크기",
      }),
      {
        target: {
          value: "auto",
        },
      },
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      backgroundSize: "auto",
    });
    expect(props.onApply).toHaveBeenCalledWith(
      "contentStyle",
      "backgroundSize",
      "auto",
    );
  });

  it("배경 위치를 변경하고 적용한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.change(
      screen.getByRole("combobox", {
        name: "배경 위치",
      }),
      {
        target: {
          value: "bottom",
        },
      },
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      backgroundPosition: "bottom",
    });
    expect(props.onApply).toHaveBeenCalledWith(
      "contentStyle",
      "backgroundPosition",
      "bottom",
    );
  });

  it("배경 반복을 변경하고 적용한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.change(
      screen.getByRole("combobox", {
        name: "배경 반복",
      }),
      {
        target: {
          value: "repeat-x",
        },
      },
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      backgroundRepeat: "repeat-x",
    });
    expect(props.onApply).toHaveBeenCalledWith(
      "contentStyle",
      "backgroundRepeat",
      "repeat-x",
    );
  });

  it("스타일 변경 시 resize 메시지를 숨긴다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply-width",
      }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply-height",
      }),
    );
    expect(screen.getByTestId("width-fields")).toHaveTextContent("true");
    expect(screen.getByTestId("height-fields")).toHaveTextContent("true");
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-Margin",
      }),
    );
    expect(screen.getByTestId("width-fields")).toHaveTextContent("false");
    expect(screen.getByTestId("height-fields")).toHaveTextContent("false");
  });
});
