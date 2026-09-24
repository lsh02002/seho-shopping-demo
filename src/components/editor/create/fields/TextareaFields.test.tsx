import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TextareaFields from "./TextareaFields";

vi.mock("./ComponentNameField", () => ({
  default: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <div>
      <span data-testid="component-name-value">{value}</span>

      <button type="button" onClick={() => onChange("변경된 텍스트")}>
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
  componentName: "본문 텍스트",
  value: "기존 내용",
  placeholder: "기존 placeholder",
  onComponentNameChange: vi.fn(),
  onValueChange: vi.fn(),
  onPlaceholderChange: vi.fn(),
});

describe("TextareaFields", () => {
  it("ComponentNameField에 componentName을 전달한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "본문 텍스트",
    );
  });

  it("ComponentNameField 변경 시 onComponentNameChange를 호출한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 텍스트");
  });

  it("Edit label을 렌더링한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    expect(screen.getByText("Edit")).toBeInTheDocument();
  });

  it("Placeholder label을 렌더링한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    expect(screen.getByText("Placeholder")).toBeInTheDocument();
  });

  it("value와 placeholder 값을 각각 표시한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    expect(screen.getByDisplayValue("기존 내용")).toBeInTheDocument();
    expect(screen.getByDisplayValue("기존 placeholder")).toBeInTheDocument();
  });

  it("두 input 모두 text 타입이다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("내용을 입력하세요.");
    expect(inputs).toHaveLength(2);
    expect(inputs[0]).toHaveAttribute("type", "text");
    expect(inputs[1]).toHaveAttribute("type", "text");
  });

  it("두 input 모두 form-control class를 적용한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("내용을 입력하세요.");
    expect(inputs[0]).toHaveClass("form-control");
    expect(inputs[1]).toHaveClass("form-control");
  });

  it("두 input 모두 placeholder를 렌더링한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    expect(screen.getAllByPlaceholderText("내용을 입력하세요.")).toHaveLength(
      2,
    );
  });

  it("Edit 값을 변경하면 onValueChange를 호출한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("내용을 입력하세요.");
    fireEvent.change(inputs[0], {
      target: {
        value: "변경된 내용",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    expect(props.onValueChange).toHaveBeenCalledWith("변경된 내용");
    expect(props.onPlaceholderChange).not.toHaveBeenCalled();
  });

  it("Placeholder 값을 변경하면 onPlaceholderChange를 호출한다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("내용을 입력하세요.");
    fireEvent.change(inputs[1], {
      target: {
        value: "새 placeholder",
      },
    });
    expect(props.onPlaceholderChange).toHaveBeenCalledTimes(1);
    expect(props.onPlaceholderChange).toHaveBeenCalledWith("새 placeholder");
    expect(props.onValueChange).not.toHaveBeenCalled();
  });

  it("Edit 값을 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("내용을 입력하세요.");
    fireEvent.change(inputs[0], {
      target: {
        value: "",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledWith("");
  });

  it("Placeholder 값을 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<TextareaFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("내용을 입력하세요.");
    fireEvent.change(inputs[1], {
      target: {
        value: "",
      },
    });
    expect(props.onPlaceholderChange).toHaveBeenCalledWith("");
  });

  it("빈 value와 placeholder도 그대로 표시한다", () => {
    const props = {
      ...createProps(),
      value: "",
      placeholder: "",
    };
    render(<TextareaFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("내용을 입력하세요.");
    expect(inputs[0]).toHaveValue("");
    expect(inputs[1]).toHaveValue("");
  });
});
