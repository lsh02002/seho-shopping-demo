import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditQuillFields from "./EditQuillFields";

vi.mock("../../utils/quillEditor", () => ({
  default: ({
    data,
    setData,
    placeholder,
  }: {
    data: string;
    setData: (value: string) => void;
    placeholder?: string;
  }) => (
    <div>
      <div data-testid="quill-data">{data}</div>

      <div data-testid="quill-placeholder">{placeholder}</div>

      <button type="button" onClick={() => setData("<p>변경된 내용</p>")}>
        change-quill
      </button>
    </div>
  ),
}));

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

      <button type="button" onClick={() => onChange("변경된 본문")}>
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
  componentName: "본문 컴포넌트",
  value: "<p>본문 내용</p>",
  placeholder: "내용을 입력해주세요.",
  onComponentNameChange: vi.fn(),
  onValueChange: vi.fn(),
  onPlaceholderChange: vi.fn(),
});

describe("EditQuillFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "본문 컴포넌트",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 본문");
  });

  it("내용 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(screen.getByText("내용")).toBeInTheDocument();
  });

  it("QuillEditor에 value를 전달한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(screen.getByTestId("quill-data")).toHaveTextContent(
      "<p>본문 내용</p>",
    );
  });

  it("QuillEditor에 placeholder를 전달한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(screen.getByTestId("quill-placeholder")).toHaveTextContent(
      "내용을 입력해주세요.",
    );
  });

  it("QuillEditor 변경을 onValueChange로 전달한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-quill",
      }),
    );
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    expect(props.onValueChange).toHaveBeenCalledWith("<p>변경된 내용</p>");
  });

  it("빈 value도 QuillEditor에 전달한다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    render(<EditQuillFields {...props} />);
    expect(screen.getByTestId("quill-data")).toHaveTextContent("");
  });

  it("Placeholder label을 렌더링한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(screen.getByText("Placeholder")).toBeInTheDocument();
  });

  it("placeholder 값을 input에 표시한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(
      screen.getByDisplayValue("내용을 입력해주세요."),
    ).toBeInTheDocument();
  });

  it("placeholder input은 text 타입이다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(screen.getByDisplayValue("내용을 입력해주세요.")).toHaveAttribute(
      "type",
      "text",
    );
  });

  it("placeholder input에 form-control 클래스를 적용한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(screen.getByDisplayValue("내용을 입력해주세요.")).toHaveClass(
      "form-control",
    );
  });

  it("placeholder input의 안내 placeholder를 렌더링한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    expect(
      screen.getByPlaceholderText("본문을 입력하세요."),
    ).toBeInTheDocument();
  });

  it("placeholder를 변경한다", () => {
    const props = createProps();
    render(<EditQuillFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("본문을 입력하세요."), {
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
    render(<EditQuillFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("본문을 입력하세요."), {
      target: {
        value: "",
      },
    });
    expect(props.onPlaceholderChange).toHaveBeenCalledWith("");
  });

  it("빈 placeholder도 QuillEditor에 그대로 전달한다", () => {
    const props = {
      ...createProps(),
      placeholder: "",
    };
    render(<EditQuillFields {...props} />);
    expect(screen.getByTestId("quill-placeholder")).toHaveTextContent("");
    expect(screen.getByPlaceholderText("본문을 입력하세요.")).toHaveValue("");
  });
});
