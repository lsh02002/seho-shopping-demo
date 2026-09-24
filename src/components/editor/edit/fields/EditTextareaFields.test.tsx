import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CSSProperties } from "react";
import EditTextareaFields from "./EditTextareaFields";

vi.mock("./EditComponentNameField", () => ({
  default: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <div>
      <span data-testid="component-name-value">{value}</span>

      <button type="button" onClick={() => onChange("변경된 텍스트영역")}>
        change-name
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  componentName: "본문 입력",
  value: "기존 내용",
  placeholder: "내용을 작성해주세요.",
  contentStyle: {
    color: "red",
    fontSize: 18,
    backgroundColor: "white",
  } satisfies CSSProperties,
  onComponentNameChange: vi.fn(),
  onValueChange: vi.fn(),
  onPlaceholderChange: vi.fn(),
});

describe("EditTextareaFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "본문 입력",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledWith(
      "변경된 텍스트영역",
    );
  });

  it("내용 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    expect(screen.getByText("내용")).toBeInTheDocument();
  });

  it("textarea에 현재 value를 표시한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    const textboxes = screen.getAllByRole("textbox");
    expect(textboxes[0]).toHaveValue("기존 내용");
  });

  it("textarea의 rows를 5로 설정한다", () => {
    const props = createProps();
    const { container } = render(<EditTextareaFields {...props} />);
    const textarea = container.querySelector("textarea");
    expect(textarea).toHaveAttribute("rows", "5");
  });

  it("textarea에 form-control 클래스를 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditTextareaFields {...props} />);
    expect(container.querySelector("textarea")).toHaveClass("form-control");
  });

  it("textarea에 placeholder를 전달한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    expect(
      screen.getByPlaceholderText("내용을 작성해주세요."),
    ).toBeInTheDocument();
  });

  it("textarea에 contentStyle을 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditTextareaFields {...props} />);
    const textarea = container.querySelector("textarea");
    expect(textarea).toHaveStyle({
      color: "rgb(255, 0, 0)",
      "font-size": "18px",
      "background-color": "rgb(255, 255, 255)",
    });
  });

  it("textarea 내용을 변경한다", () => {
    const props = createProps();
    const { container } = render(<EditTextareaFields {...props} />);
    fireEvent.change(
      container.querySelector("textarea") as HTMLTextAreaElement,
      {
        target: {
          value: "변경된 내용",
        },
      },
    );
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    expect(props.onValueChange).toHaveBeenCalledWith("변경된 내용");
  });

  it("textarea 내용을 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    const { container } = render(<EditTextareaFields {...props} />);
    fireEvent.change(
      container.querySelector("textarea") as HTMLTextAreaElement,
      {
        target: {
          value: "",
        },
      },
    );
    expect(props.onValueChange).toHaveBeenCalledWith("");
  });

  it("빈 value를 표시한다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    const { container } = render(<EditTextareaFields {...props} />);
    expect(container.querySelector("textarea")).toHaveValue("");
  });

  it("Placeholder label을 렌더링한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    expect(screen.getByText("Placeholder")).toBeInTheDocument();
  });

  it("placeholder input에 현재 값을 표시한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    expect(
      screen.getByDisplayValue("내용을 작성해주세요."),
    ).toBeInTheDocument();
  });

  it("placeholder input은 text 타입이다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    expect(screen.getByPlaceholderText("내용을 입력하세요.")).toHaveAttribute(
      "type",
      "text",
    );
  });

  it("placeholder input에 form-control 클래스를 적용한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    expect(screen.getByPlaceholderText("내용을 입력하세요.")).toHaveClass(
      "form-control",
    );
  });

  it("placeholder input의 안내 문구를 렌더링한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    expect(
      screen.getByPlaceholderText("내용을 입력하세요."),
    ).toBeInTheDocument();
  });

  it("placeholder를 변경한다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("내용을 입력하세요."), {
      target: {
        value: "새로운 Placeholder",
      },
    });
    expect(props.onPlaceholderChange).toHaveBeenCalledTimes(1);
    expect(props.onPlaceholderChange).toHaveBeenCalledWith(
      "새로운 Placeholder",
    );
  });

  it("placeholder를 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<EditTextareaFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("내용을 입력하세요."), {
      target: {
        value: "",
      },
    });
    expect(props.onPlaceholderChange).toHaveBeenCalledWith("");
  });

  it("빈 placeholder를 textarea와 input에 반영한다", () => {
    const props = {
      ...createProps(),
      placeholder: "",
    };
    const { container } = render(<EditTextareaFields {...props} />);
    expect(container.querySelector("textarea")).toHaveAttribute(
      "placeholder",
      "",
    );
    expect(screen.getByPlaceholderText("내용을 입력하세요.")).toHaveValue("");
  });
});
