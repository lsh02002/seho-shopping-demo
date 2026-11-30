import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditCssTab from "./EditCssTab";

vi.mock("../../utils/codeEditor", () => ({
  default: ({
    data,
    language,
    setData,
    placeholder,
  }: {
    data: string;
    language: string;
    setData: (value: string) => void;
    placeholder?: string;
  }) => (
    <div data-testid="code-editor">
      <span data-testid="code-data">{data}</span>

      <span data-testid="code-language">{language}</span>

      <pre data-testid="code-placeholder">{placeholder}</pre>

      <button type="button" onClick={() => setData("& { color: red; }")}>
        change-code
      </button>
    </div>
  ),
}));

vi.mock("../fields/ApplyButton", () => ({
  default: ({ onClick }: { onClick: () => void }) => (
    <button type="button" onClick={onClick}>
      apply
    </button>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  value: "& { color: blue; }",
  onValueChange: vi.fn(),
  onApply: vi.fn(),
});

describe("EditCssTab", () => {
  it("label을 렌더링한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    expect(screen.getByText("컴포넌트 Custom CSS")).toBeInTheDocument();
  });

  it("CodeEditor를 렌더링한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    expect(screen.getByTestId("code-editor")).toBeInTheDocument();
  });

  it("CodeEditor에 value를 전달한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    expect(screen.getByTestId("code-data")).toHaveTextContent(
      "& { color: blue; }",
    );
  });

  it("CodeEditor language를 css로 설정한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    expect(screen.getByTestId("code-language")).toHaveTextContent("css");
  });

  it("CodeEditor 변경을 onValueChange로 전달한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-code",
      }),
    );
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    expect(props.onValueChange).toHaveBeenCalledWith("& { color: red; }");
  });

  it("빈 value도 CodeEditor에 전달한다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    render(<EditCssTab {...props} />);
    expect(screen.getByTestId("code-data")).toHaveTextContent("");
  });

  it("CSS placeholder를 CodeEditor에 전달한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    const placeholder = screen.getByTestId("code-placeholder");
    expect(placeholder).toHaveTextContent("background: #111;");
    expect(placeholder).toHaveTextContent("color: white;");
    expect(placeholder).toHaveTextContent("& button:hover");
    expect(placeholder).toHaveTextContent("opacity: 0.9;");
    expect(placeholder).toHaveTextContent("& button");
    expect(placeholder).toHaveTextContent("border-radius: 20px;");
  });

  it("현재 컴포넌트 CSS 안내 문구를 렌더링한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    expect(
      screen.getByText(/는 현재 컴포넌트를 의미합니다/),
    ).toBeInTheDocument();
    expect(screen.getByText(/CSS는 적용 버튼을 눌러야/)).toBeInTheDocument();
  });

  it("안내 문구에 & 문자를 표시한다", () => {
    const props = createProps();
    const { container } = render(<EditCssTab {...props} />);
    const text = container.querySelector(".form-text");
    expect(text).toHaveTextContent("& 는 현재 컴포넌트를 의미합니다.");
  });

  it("안내 문구에 form-text와 mb-3 클래스를 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditCssTab {...props} />);
    expect(container.querySelector(".form-text")).toHaveClass(
      "form-text",
      "mb-3",
    );
  });

  it("ApplyButton을 렌더링한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    expect(
      screen.getByRole("button", {
        name: "apply",
      }),
    ).toBeInTheDocument();
  });

  it("ApplyButton을 클릭하면 onApply를 호출한다", () => {
    const props = createProps();
    render(<EditCssTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply",
      }),
    );
    expect(props.onApply).toHaveBeenCalledTimes(1);
  });

  it("ApplyButton 영역을 오른쪽 정렬한다", () => {
    const props = createProps();
    const { container } = render(<EditCssTab {...props} />);
    expect(
      container.querySelector(".d-flex.justify-content-end"),
    ).toBeInTheDocument();
  });
});
