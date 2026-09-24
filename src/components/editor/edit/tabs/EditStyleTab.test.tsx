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

      <button
        type="button"
        onClick={() => onChange(label === "배경색" ? "#111111" : "#222222")}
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
    colClassName,
    onChange,
    onApply,
  }: {
    label: string;
    value: string;
    options: {
      value: string;
      label: string;
    }[];
    colClassName?: string;
    onChange: (value: string) => void;
    onApply: () => void;
  }) => (
    <div
      data-testid={`select-${label}`}
      data-options={JSON.stringify(options)}
      data-col={colClassName ?? ""}
    >
      <span>{value}</span>

      <button
        type="button"
        onClick={() =>
          onChange(
            label === "Text Align"
              ? "center"
              : label === "배경 크기"
                ? "contain"
                : label === "배경 위치"
                  ? "top"
                  : "repeat",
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

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (
  overrides: {
    editStyle?: CSSProperties;
    editContentStyle?: CSSProperties;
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
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-글자색",
      }),
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      color: "#222222",
    });
  });

  it("Text Align 변경 시 contentStyle을 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-Text Align",
      }),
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
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-배경색",
      }),
    );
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
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-배경색",
      }),
    );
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
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply-배경색",
      }),
    );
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
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply-배경색",
      }),
    );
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

  it("Text Align 적용 시 현재 값을 전달한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply-Text Align",
      }),
    );
    expect(props.onApply).toHaveBeenCalledWith(
      "contentStyle",
      "textAlign",
      "left",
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

  it("배경 반복 기본값은 no-repeat이다", () => {
    const props = createProps({
      editContentStyle: {},
    });
    render(<EditStyleTab {...props} />);
    expect(screen.getByTestId("select-배경 반복")).toHaveTextContent(
      "no-repeat",
    );
  });

  it("배경 크기를 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-배경 크기",
      }),
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      backgroundSize: "contain",
    });
  });

  it("배경 위치를 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-배경 위치",
      }),
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      backgroundPosition: "top",
    });
  });

  it("배경 반복을 변경한다", () => {
    const props = createProps();
    render(<EditStyleTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-배경 반복",
      }),
    );
    expect(runStyleUpdater(props.setEditContentStyle, {})).toEqual({
      backgroundRepeat: "repeat",
    });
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
