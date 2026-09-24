import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import QuillFields from "./QuillFields";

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

      <button type="button" onClick={() => onChange("변경된 본문")}>
        change-name
      </button>
    </div>
  ),
}));

vi.mock("../../utils/quillEditor", () => ({
  default: ({
    data,
    placeholder,
    setData,
  }: {
    data: string;
    placeholder: string;
    setData: React.Dispatch<React.SetStateAction<string>>;
  }) => (
    <div
      data-testid="quill-editor"
      data-value={data}
      data-placeholder={placeholder}
    >
      <button type="button" onClick={() => setData("변경된 에디터 내용")}>
        change-editor
      </button>

      <button
        type="button"
        onClick={() => setData((current) => `${current}-updated`)}
      >
        update-editor
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  componentName: "본문 에디터",
  value: "<p>본문 내용</p>",
  placeholder: "본문 placeholder",
  onComponentNameChange: vi.fn(),
  onValueChange: vi.fn(),
  onPlaceholderChange: vi.fn(),
});

describe("QuillFields", () => {
  it("ComponentNameField에 componentName을 전달한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "본문 에디터",
    );
  });

  it("ComponentNameField 변경 시 onComponentNameChange를 호출한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 본문");
  });

  it("Edit label을 렌더링한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(screen.getByText("Edit")).toBeInTheDocument();
  });

  it("QuillEditor에 value를 data로 전달한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(screen.getByTestId("quill-editor")).toHaveAttribute(
      "data-value",
      "<p>본문 내용</p>",
    );
  });

  it("placeholder가 있으면 QuillEditor에 전달한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(screen.getByTestId("quill-editor")).toHaveAttribute(
      "data-placeholder",
      "본문 placeholder",
    );
  });

  it("placeholder가 빈 문자열이면 기본 Quill placeholder를 사용한다", () => {
    const props = {
      ...createProps(),
      placeholder: "",
    };
    render(<QuillFields {...props} />);
    expect(screen.getByTestId("quill-editor")).toHaveAttribute(
      "data-placeholder",
      "본문을 입력하세요.",
    );
  });

  it("QuillEditor에서 문자열 값을 변경하면 onValueChange를 호출한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-editor",
      }),
    );
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    expect(props.onValueChange).toHaveBeenCalledWith("변경된 에디터 내용");
  });

  it("QuillEditor의 함수형 updater도 onValueChange에 전달한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "update-editor",
      }),
    );
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    const updater = props.onValueChange.mock.calls[0][0];
    expect(typeof updater).toBe("function");
    if (typeof updater === "function") {
      expect(updater("기존 내용")).toBe("기존 내용-updated");
    }
  });

  it("Placeholder label을 렌더링한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(screen.getByText("Placeholder")).toBeInTheDocument();
  });

  it("placeholder 값을 input에 표시한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(screen.getByDisplayValue("본문 placeholder")).toBeInTheDocument();
  });

  it("placeholder input의 placeholder를 렌더링한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(
      screen.getByPlaceholderText("내용을 입력하세요."),
    ).toBeInTheDocument();
  });

  it("placeholder input은 text 타입이다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(screen.getByPlaceholderText("내용을 입력하세요.")).toHaveAttribute(
      "type",
      "text",
    );
  });

  it("placeholder input에 form-control class를 적용한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    expect(screen.getByPlaceholderText("내용을 입력하세요.")).toHaveClass(
      "form-control",
    );
  });

  it("placeholder를 변경하면 onPlaceholderChange를 호출한다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("내용을 입력하세요."), {
      target: {
        value: "새 placeholder",
      },
    });
    expect(props.onPlaceholderChange).toHaveBeenCalledTimes(1);
    expect(props.onPlaceholderChange).toHaveBeenCalledWith("새 placeholder");
  });

  it("placeholder를 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<QuillFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("내용을 입력하세요."), {
      target: {
        value: "",
      },
    });
    expect(props.onPlaceholderChange).toHaveBeenCalledWith("");
  });

  it("value가 빈 문자열이어도 QuillEditor에 그대로 전달한다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    render(<QuillFields {...props} />);
    expect(screen.getByTestId("quill-editor")).toHaveAttribute(
      "data-value",
      "",
    );
  });
});
